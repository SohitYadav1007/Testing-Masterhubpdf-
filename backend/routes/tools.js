const express = require('express');
const router = express.Router();

router.post('/word-count', (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.json({ words:0, chars:0, charsNoSpace:0, sentences:0, paragraphs:0, readTime:0 });
    const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    res.json({
      words, chars: text.length,
      charsNoSpace: text.replace(/\s/g,'').length,
      sentences: text.split(/[.!?]+/).filter(s=>s.trim()).length,
      paragraphs: text.split(/\n\n+/).filter(p=>p.trim()).length || 1,
      readTime: Math.max(1, Math.ceil(words/200))
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/json-format', (req, res) => {
  try {
    const { json, indent=2 } = req.body;
    const parsed = JSON.parse(json);
    res.json({ success: true, formatted: JSON.stringify(parsed, null, parseInt(indent)), isValid: true });
  } catch (err) {
    res.json({ success: false, error: err.message, isValid: false });
  }
});

router.post('/base64-encode', (req, res) => {
  try {
    const { text } = req.body;
    res.json({ success: true, result: Buffer.from(text, 'utf8').toString('base64') });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/base64-decode', (req, res) => {
  try {
    const { text } = req.body;
    res.json({ success: true, result: Buffer.from(text, 'base64').toString('utf8') });
  } catch (err) { res.status(500).json({ error: 'Invalid Base64 input' }); }
});

module.exports = router;
