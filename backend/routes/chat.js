const express = require('express');
const path = require('path');
const fs = require('fs-extra');

const dataPath = path.join(__dirname, '../data');
fs.ensureDirSync(dataPath);
const ADMIN_EMAIL = 'sohityadav0211@gmail.com';

const readChats = async () => {
  const p = path.join(dataPath, 'chats.json');
  return (await fs.pathExists(p)) ? fs.readJson(p) : {};
};
const writeChats = async (data) => fs.writeJson(path.join(dataPath, 'chats.json'), data, { spaces: 2 });

module.exports = (io) => {
  const router = express.Router();

  router.get('/messages/:userId', async (req, res) => {
    try {
      const chats = await readChats();
      res.json(chats[req.params.userId] || []);
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  router.get('/all-messages', async (req, res) => {
    if (req.headers['x-user-email'] !== ADMIN_EMAIL) return res.status(403).json({ error: 'Unauthorized' });
    try { res.json(await readChats()); }
    catch (err) { res.status(500).json({ error: err.message }); }
  });

  router.post('/send', async (req, res) => {
    try {
      const { userId, message, userName, fromAdmin } = req.body;
      if (!userId || !message) return res.status(400).json({ error: 'userId and message required' });
      const chats = await readChats();
      if (!chats[userId]) chats[userId] = [];
      const msg = { id: Date.now(), userId, userName: userName || 'User', message, fromAdmin: !!fromAdmin, timestamp: new Date().toISOString() };
      chats[userId].push(msg);
      await writeChats(chats);
      if (fromAdmin) io.to(`user_${userId}`).emit('admin_message', msg);
      else io.to('admin_room').emit('new_message', msg);
      res.json({ success: true, message: msg });
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  return router;
};
