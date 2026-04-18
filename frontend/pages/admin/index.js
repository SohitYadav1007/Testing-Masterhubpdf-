import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Chat from '../../components/Chat';
import { useAuth } from '../../lib/authContext';
import { getAdminConfig, updateAdminConfig, getUsers, getActivity, getAllChats, sendChatMessage } from '../../lib/api';
import { io } from 'socket.io-client';

const TABS = [
  { id: 'dashboard', label: '📊 Dashboard' },
  { id: 'seo', label: '🔍 SEO & Config' },
  { id: 'announcement', label: '📢 Announcement' },
  { id: 'chat', label: '💬 Chat' },
  { id: 'users', label: '👥 Users' },
  { id: 'activity', label: '📈 Activity' },
];

export default function AdminPanel() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('dashboard');
  const [config, setConfig] = useState(null);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [chats, setChats] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const socketRef = useRef(null);
  const chatBottomRef = useRef(null);

  // Redirect non-admins
  useEffect(() => {
    if (!loading && !isAdmin) router.replace('/');
  }, [loading, isAdmin]);

  const loadConfig = useCallback(async () => {
    try {
      const res = await getAdminConfig();
      const data = res.data;
      setConfig(data);
      setAnnouncement(data?.announcement || '');
      setConfigLoaded(true);
    } catch (e) {
      toast.error('Failed to load config');
      setConfigLoaded(true);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    if (!user?.email) return;
    try { const res = await getUsers(user.email); setUsers(res.data || []); } catch {}
  }, [user?.email]);

  const loadActivity = useCallback(async () => {
    if (!user?.email) return;
    try { const res = await getActivity(user.email); setActivity(res.data || []); } catch {}
  }, [user?.email]);

  const loadChats = useCallback(async () => {
    if (!user?.email) return;
    try { const res = await getAllChats(user.email); setChats(res.data || {}); } catch {}
  }, [user?.email]);

  useEffect(() => {
    if (!isAdmin || !user) return;
    loadConfig();
    loadUsers();
    loadActivity();
    loadChats();

    // Socket for real-time chat
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const sock = io(apiUrl, { transports: ['websocket', 'polling'] });
    sock.emit('admin_join');
    sock.on('new_message', (msg) => {
      setChats(prev => ({ ...prev, [msg.userId]: [...(prev[msg.userId] || []), msg] }));
      toast(`💬 ${msg.userName || 'User'}: ${msg.message.substring(0, 40)}`, { duration: 4000 });
    });
    socketRef.current = sock;
    return () => { sock.disconnect(); };
  }, [isAdmin, user]);

  useEffect(() => {
    setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [chats, selectedUser]);

  const saveConfig = async () => {
    setSaving(true);
    try {
      await updateAdminConfig(config, user?.email);
      toast.success('Configuration saved!');
    } catch (e) { toast.error('Save failed: ' + e.message); }
    setSaving(false);
  };

  const saveAnnouncement = async () => {
    setSaving(true);
    try {
      await updateAdminConfig({ ...config, announcement, announcementActive: !!announcement.trim() }, user?.email);
      setConfig(c => ({ ...c, announcement, announcementActive: !!announcement.trim() }));
      toast.success(announcement.trim() ? 'Announcement activated!' : 'Announcement cleared!');
    } catch (e) { toast.error('Failed to save: ' + e.message); }
    setSaving(false);
  };

  const sendReply = async () => {
    if (!replyText.trim() || !selectedUser) return;
    const msg = replyText.trim();
    setReplyText('');
    try {
      await sendChatMessage({ userId: selectedUser, message: msg, userName: 'Admin Support', fromAdmin: true });
      const newMsg = { id: Date.now(), userId: selectedUser, message: msg, fromAdmin: true, timestamp: new Date().toISOString() };
      setChats(prev => ({ ...prev, [selectedUser]: [...(prev[selectedUser] || []), newMsg] }));
    } catch (e) { toast.error('Failed to send reply'); setReplyText(msg); }
  };

  if (loading || !isAdmin) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="spinner mb-4" />
      <p className="text-gray-500 text-sm">{loading ? 'Checking access...' : 'Redirecting...'}</p>
    </div>
  );

  const totalMsgs = Object.values(chats).reduce((a, msgs) => a + msgs.length, 0);
  const todayActivity = activity.filter(a => new Date(a.timestamp).toDateString() === new Date().toDateString()).length;

  return (
    <>
      <Head>
        <title>Admin Panel - MasterhubPDF</title>
      </Head>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">Admin Panel</h1>
              <p className="text-gray-500 text-sm mt-1">
                Logged in as <span className="text-primary-600 font-semibold">{user?.email}</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-bold">
              ⚡ Admin Access
            </span>
          </div>

          {/* Tab bar */}
          <div className="flex gap-1 mb-6 bg-white border border-gray-100 p-1 rounded-2xl overflow-x-auto shadow-sm">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${tab === t.id ? 'bg-primary-600 text-white shadow' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* ── DASHBOARD ── */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: users.length, icon: '👥', color: 'bg-blue-50 text-blue-700 border-blue-100' },
                  { label: 'Chat Sessions', value: Object.keys(chats).length, icon: '💬', color: 'bg-green-50 text-green-700 border-green-100' },
                  { label: 'Total Messages', value: totalMsgs, icon: '📨', color: 'bg-purple-50 text-purple-700 border-purple-100' },
                  { label: "Today's Actions", value: todayActivity, icon: '📊', color: 'bg-orange-50 text-orange-700 border-orange-100' },
                ].map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                    className={`rounded-2xl p-5 border ${s.color}`}>
                    <div className="text-2xl mb-2">{s.icon}</div>
                    <p className="text-2xl font-extrabold">{s.value}</p>
                    <p className="text-sm font-medium opacity-75 mt-0.5">{s.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="card">
                <h3 className="font-bold text-gray-800 mb-1">Quick System Info</h3>
                <p className="text-sm text-gray-500 mb-4">Install these for full functionality:</p>
                {[
                  ['Ghostscript', 'gs', 'Real PDF compression', 'sudo apt-get install ghostscript'],
                  ['Poppler Utils', 'pdftoppm', 'PDF→JPG + OCR', 'sudo apt-get install poppler-utils'],
                  ['LibreOffice', 'libreoffice', 'Word→PDF', 'sudo apt-get install libreoffice'],
                  ['QPDF', 'qpdf', 'Lock/Unlock PDF', 'sudo apt-get install qpdf'],
                ].map(([name, cmd, desc, install]) => (
                  <div key={name} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="font-medium text-sm text-gray-700">{name} <span className="text-xs text-gray-400">({cmd})</span></p>
                      <p className="text-xs text-gray-400">{desc}</p>
                    </div>
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded-lg font-mono text-gray-600 hidden sm:block">{install}</code>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SEO & CONFIG ── */}
          {tab === 'seo' && (
            <div className="card space-y-5 max-w-2xl">
              <h3 className="font-bold text-gray-800 text-lg">SEO Settings</h3>
              {!configLoaded ? (
                <div className="py-8 text-center"><div className="spinner mx-auto" /></div>
              ) : (
                <>
                  {[
                    { label: 'SEO Title', key: 'seoTitle', placeholder: 'MasterhubPDF - Free PDF Tools Online', tip: 'Shown in browser tab and search results' },
                    { label: 'Site Name', key: 'siteName', placeholder: 'MasterhubPDF', tip: 'Your website name' },
                  ].map(({ label, key, placeholder, tip }) => (
                    <div key={key}>
                      <label className="label">{label}</label>
                      <input value={config?.[key] || ''} onChange={e => setConfig(c => ({ ...c, [key]: e.target.value }))}
                        placeholder={placeholder} className="input" />
                      <p className="text-xs text-gray-400 mt-1">{tip}</p>
                    </div>
                  ))}
                  {[
                    { label: 'Meta Description', key: 'seoDescription', placeholder: 'Free online PDF tools: merge, split, compress and convert instantly.', tip: 'Shown in search results under the title' },
                    { label: 'Keywords (hidden in meta, not shown to users)', key: 'seoKeywords', placeholder: 'pdf tools, merge pdf, split pdf, compress pdf, image converter', tip: 'Comma-separated keywords for SEO (invisible to users)' },
                  ].map(({ label, key, placeholder, tip }) => (
                    <div key={key}>
                      <label className="label">{label}</label>
                      <textarea value={config?.[key] || ''} onChange={e => setConfig(c => ({ ...c, [key]: e.target.value }))}
                        placeholder={placeholder} className="input h-20 resize-none" />
                      <p className="text-xs text-gray-400 mt-1">{tip}</p>
                    </div>
                  ))}
                  <button onClick={saveConfig} disabled={saving} className="btn-primary py-3 px-8">
                    {saving ? '⏳ Saving...' : '💾 Save SEO Settings'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* ── ANNOUNCEMENT ── */}
          {tab === 'announcement' && (
            <div className="card max-w-2xl space-y-4">
              <h3 className="font-bold text-gray-800 text-lg">Site Announcement Banner</h3>
              <p className="text-sm text-gray-500">This message appears at the top of every page when active.</p>
              <div>
                <label className="label">Announcement Text</label>
                <textarea value={announcement} onChange={e => setAnnouncement(e.target.value)}
                  placeholder="e.g. 🎉 New tools added! Try our PDF Lock feature now."
                  className="input h-24 resize-none" />
                <p className="text-xs text-gray-400 mt-1">Leave blank to disable the announcement</p>
              </div>
              {announcement && (
                <div className="announcement-bar rounded-xl text-sm px-4 py-2.5">
                  Preview: 📢 {announcement}
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={saveAnnouncement} disabled={saving} className="btn-primary py-2.5 px-6">
                  {saving ? '⏳ Saving...' : (announcement.trim() ? '📢 Activate Announcement' : '🗑️ Clear Announcement')}
                </button>
                {announcement && <button onClick={() => { setAnnouncement(''); }} className="btn-secondary py-2.5">Clear</button>}
              </div>
            </div>
          )}

          {/* ── CHAT ── */}
          {tab === 'chat' && (
            <div className="grid md:grid-cols-5 gap-4" style={{ height: '520px' }}>
              {/* Sidebar */}
              <div className="md:col-span-2 card overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-800 text-sm">Conversations ({Object.keys(chats).length})</h3>
                  <button onClick={loadChats} className="text-xs text-primary-600 hover:text-primary-800">🔄</button>
                </div>
                {Object.keys(chats).length === 0 ? (
                  <div className="text-center text-gray-400 py-12">
                    <p className="text-3xl mb-2">💬</p>
                    <p className="text-sm">No chats yet</p>
                  </div>
                ) : (
                  Object.entries(chats).map(([userId, msgs]) => {
                    const last = msgs[msgs.length - 1];
                    const unread = msgs.filter(m => !m.fromAdmin).length;
                    return (
                      <button key={userId} onClick={() => setSelectedUser(userId)}
                        className={`w-full text-left p-3 rounded-xl mb-1.5 transition-all ${selectedUser === userId ? 'bg-primary-50 border border-primary-200' : 'hover:bg-gray-50 border border-transparent'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold text-sm text-gray-800 truncate">{last?.userName || 'User ' + userId.substring(0, 6)}</p>
                          {unread > 0 && <span className="text-xs bg-primary-600 text-white px-1.5 py-0.5 rounded-full font-bold">{unread}</span>}
                        </div>
                        <p className="text-xs text-gray-400 truncate">{last?.message}</p>
                        <p className="text-[10px] text-gray-300 mt-0.5">{last ? new Date(last.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</p>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Chat window */}
              <div className="md:col-span-3 card flex flex-col overflow-hidden">
                {selectedUser ? (
                  <>
                    <div className="pb-3 mb-3 border-b border-gray-100 flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-sm font-bold text-primary-700">
                        {(chats[selectedUser]?.[0]?.userName || 'U')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{chats[selectedUser]?.[0]?.userName || selectedUser.substring(0, 10)}</p>
                        <p className="text-xs text-gray-400">{chats[selectedUser]?.length || 0} messages</p>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-2 mb-3 pr-1">
                      {(chats[selectedUser] || []).map((msg, i) => (
                        <div key={msg.id || i} className={`flex ${msg.fromAdmin ? 'justify-end' : 'justify-start'}`}>
                          <div className={msg.fromAdmin ? 'chat-bubble-user text-sm max-w-[80%]' : 'chat-bubble-admin text-sm max-w-[80%]'}>
                            {!msg.fromAdmin && <p className="text-[10px] font-semibold text-gray-400 mb-1">{msg.userName || 'User'}</p>}
                            <p>{msg.message}</p>
                            <p className={`text-[10px] mt-1 ${msg.fromAdmin ? 'text-primary-200' : 'text-gray-300'}`}>
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))}
                      <div ref={chatBottomRef} />
                    </div>
                    <div className="flex gap-2">
                      <input value={replyText} onChange={e => setReplyText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                        placeholder="Type reply... (Enter to send)"
                        className="input py-2.5 text-sm" />
                      <button onClick={sendReply} disabled={!replyText.trim()}
                        className="btn-primary py-2.5 px-4 text-sm disabled:opacity-50">
                        Send ➤
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-gray-300">
                    <div className="text-center">
                      <p className="text-5xl mb-3">💬</p>
                      <p className="font-medium">Select a conversation</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── USERS ── */}
          {tab === 'users' && (
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800">All Users ({users.length})</h3>
                <button onClick={loadUsers} className="text-sm text-primary-600 hover:text-primary-800 font-medium">🔄 Refresh</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      {['#','Name','Email','First Seen','Last Seen'].map(h => (
                        <th key={h} className="text-left py-3 px-4 text-gray-500 font-semibold text-xs uppercase tracking-wide first:rounded-l-lg last:rounded-r-lg">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.length === 0 ? (
                      <tr><td colSpan={5} className="text-center py-10 text-gray-400">No users logged yet</td></tr>
                    ) : users.map((u, i) => (
                      <tr key={u.uid} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 text-gray-400 text-xs">{i + 1}</td>
                        <td className="py-3 px-4 font-medium text-gray-800">{u.displayName || '—'}</td>
                        <td className="py-3 px-4 text-gray-500">{u.email}</td>
                        <td className="py-3 px-4 text-gray-400 text-xs">{u.firstSeen ? new Date(u.firstSeen).toLocaleDateString() : '—'}</td>
                        <td className="py-3 px-4 text-gray-400 text-xs">{u.lastSeen ? new Date(u.lastSeen).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── ACTIVITY ── */}
          {tab === 'activity' && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800">Recent Activity (last 100)</h3>
                <button onClick={loadActivity} className="text-sm text-primary-600 hover:text-primary-800 font-medium">🔄 Refresh</button>
              </div>
              <div className="space-y-1 max-h-[500px] overflow-y-auto pr-1">
                {activity.length === 0 ? (
                  <p className="text-center text-gray-400 py-12">No activity logged yet</p>
                ) : activity.map((log, i) => (
                  <div key={i} className="flex items-center gap-3 py-2.5 px-3 hover:bg-gray-50 rounded-xl transition-colors">
                    <span className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center text-sm flex-shrink-0">📊</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 capitalize">{(log.action || 'unknown').replace(/-/g, ' ')}</p>
                      {log.fileCount && <p className="text-xs text-gray-400">{log.fileCount} file(s)</p>}
                    </div>
                    <p className="text-xs text-gray-400 flex-shrink-0">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
        <Footer />
        <Chat />
      </div>
    </>
  );
}
