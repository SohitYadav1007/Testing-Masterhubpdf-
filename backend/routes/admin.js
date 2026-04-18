const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs-extra');

const dataPath = path.join(__dirname, '../data');
fs.ensureDirSync(dataPath);
const ADMIN_EMAIL = 'sohityadav0211@gmail.com';
const isAdmin = (req) => req.headers['x-user-email'] === ADMIN_EMAIL;

const readJson = async (file, def) => {
  const p = path.join(dataPath, file);
  return (await fs.pathExists(p)) ? fs.readJson(p) : def;
};
const writeJson = async (file, data) => fs.writeJson(path.join(dataPath, file), data, { spaces: 2 });

router.get('/config', async (req, res) => {
  try {
    const config = await readJson('config.json', {
      announcement: '', announcementActive: false,
      siteName: 'MasterhubPDF',
      seoTitle: 'MasterhubPDF - Free PDF & Image Tools Online',
      seoDescription: 'Free online PDF tools: merge, split, compress, lock PDF and convert images. Fast, secure, no signup.',
      seoKeywords: 'pdf tools, merge pdf, split pdf, compress pdf, lock pdf, image converter',
    });
    res.json(config);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/config', async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ error: 'Unauthorized' });
  try {
    const existing = await readJson('config.json', {});
    const updated = { ...existing, ...req.body, updatedAt: new Date().toISOString() };
    await writeJson('config.json', updated);
    res.json({ success: true, config: updated });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/tools-content', async (req, res) => {
  try { res.json(await readJson('tools-content.json', {})); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/tools-content', async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ error: 'Unauthorized' });
  try {
    const existing = await readJson('tools-content.json', {});
    const { toolId, ...data } = req.body;
    existing[toolId] = { ...existing[toolId], ...data, updatedAt: new Date().toISOString() };
    await writeJson('tools-content.json', existing);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/log-user', async (req, res) => {
  try {
    const users = await readJson('users.json', {});
    const { uid, email, displayName } = req.body;
    if (!uid) return res.status(400).json({ error: 'uid required' });
    users[uid] = { uid, email, displayName, lastSeen: new Date().toISOString(), firstSeen: users[uid]?.firstSeen || new Date().toISOString() };
    await writeJson('users.json', users);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/users', async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ error: 'Unauthorized' });
  try { res.json(Object.values(await readJson('users.json', {}))); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/log-activity', async (req, res) => {
  try {
    const logs = await readJson('activity.json', []);
    logs.unshift({ ...req.body, timestamp: new Date().toISOString() });
    await writeJson('activity.json', logs.slice(0, 1000));
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/activity', async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ error: 'Unauthorized' });
  try { res.json((await readJson('activity.json', [])).slice(0, 100)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
