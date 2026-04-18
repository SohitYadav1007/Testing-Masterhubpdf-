import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../lib/authContext';
import { sendChatMessage, getChatMessages } from '../lib/api';

let socketInstance = null;

export default function Chat() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [unread, setUnread] = useState(0);
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
  }, []);

  useEffect(() => {
    if (!user) return;

    // Load chat history
    getChatMessages(user.uid).then(res => {
      setMessages(res.data || []);
    }).catch(() => {});

    // Connect socket lazily
    const connect = async () => {
      try {
        const { io } = await import('socket.io-client');
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        if (socketInstance?.connected) { socketInstance.emit('join_chat', user.uid); return; }
        socketInstance = io(apiUrl, { transports: ['websocket', 'polling'], reconnectionDelay: 1000 });
        socketInstance.on('connect', () => { setConnected(true); socketInstance.emit('join_chat', user.uid); });
        socketInstance.on('disconnect', () => setConnected(false));
        socketInstance.on('admin_message', (msg) => {
          setMessages(prev => [...prev, msg]);
          if (!open) setUnread(u => u + 1);
        });
      } catch {}
    };
    connect();

    return () => {
      if (socketInstance) { socketInstance.off('admin_message'); }
    };
  }, [user]);

  useEffect(() => {
    if (open) { setUnread(0); scrollToBottom(); inputRef.current?.focus(); }
  }, [open]);

  useEffect(() => { if (open) scrollToBottom(); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !user || sending) return;
    const text = input.trim();
    setInput('');
    setSending(true);
    try {
      const res = await sendChatMessage({ userId: user.uid, message: text, userName: user.displayName || user.email?.split('@')[0] || 'User', fromAdmin: false });
      setMessages(prev => [...prev, res.data.message]);
    } catch {
      setInput(text);
    } finally { setSending(false); }
  };

  if (!user) return null;

  return (
    <>
      {/* Floating button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-primary-600 text-white rounded-full shadow-2xl shadow-primary-500/40 flex items-center justify-center text-2xl focus:outline-none"
        aria-label="Chat support"
      >
        <AnimatePresence mode="wait">
          <motion.span key={open ? 'close' : 'open'} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.15 }}>
            {open ? '✕' : '💬'}
          </motion.span>
        </AnimatePresence>
        {unread > 0 && !open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
            style={{ height: '440px' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-4 py-3.5 flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-lg">🤖</div>
              <div className="flex-1">
                <p className="font-bold text-sm">MasterhubPDF Support</p>
                <p className="text-xs text-primary-200 flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-400' : 'bg-gray-400'}`} />
                  {connected ? 'Online · Replies in minutes' : 'Connecting...'}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 pt-10">
                  <p className="text-4xl mb-3">👋</p>
                  <p className="font-medium text-gray-600">Hi {user.displayName?.split(' ')[0] || 'there'}!</p>
                  <p className="text-sm mt-1">How can we help you today?</p>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={msg.id || i} className={`flex ${msg.fromAdmin ? 'justify-start' : 'justify-end'}`}>
                  <div className={msg.fromAdmin ? 'chat-bubble-admin text-sm' : 'chat-bubble-user text-sm'}>
                    <p>{msg.message}</p>
                    <p className={`text-[10px] mt-1.5 ${msg.fromAdmin ? 'text-gray-300' : 'text-primary-200'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-100 bg-white flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2.5 text-sm bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="w-10 h-10 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-40 flex-shrink-0"
              >
                {sending ? <span className="spinner sm border-white border-t-transparent" style={{width:18,height:18,borderWidth:2}} /> : '➤'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
