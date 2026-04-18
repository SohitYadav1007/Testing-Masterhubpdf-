# MasterhubPDF v2.0 — Full Stack PDF & Image Platform

## 🚀 Quick Start (2 steps)

### Step 1 — Backend
```bash
cd backend
cp .env.example .env        # or use the .env already provided
npm install
npm start
# → Runs at http://localhost:5000
```

### Step 2 — Frontend
```bash
cd frontend
npm install
npm run dev
# → Opens at http://localhost:3000
```

---

## ⚙️ Optional System Tools (recommended for full features)

```bash
# Ubuntu/Debian
sudo apt-get install -y ghostscript poppler-utils libreoffice qpdf tesseract-ocr

# macOS
brew install ghostscript poppler libreoffice qpdf tesseract
```

| Tool | Feature |
|------|---------|
| `ghostscript` | Real PDF compression |
| `poppler-utils` | PDF→JPG, OCR quality |
| `libreoffice` | Word→PDF |
| `qpdf` | Lock/Unlock PDF |
| `tesseract-ocr` | PDF→Word OCR |

---

## 🔐 Admin Access
- Email: `sohityadav0211@gmail.com`
- Sign in with Google → Admin Panel button appears automatically

## 📦 All Tools
**PDF:** Merge, Split, Compress, Lock, Unlock, PDF↔JPG, PDF↔Word  
**Image:** Compress (binary search), Resize, Crop, JPG↔PNG, to WEBP  
**Other:** Word Counter, JSON Formatter, Base64, TXT→PDF

## 🌐 Production Deployment

**Backend (Railway/Render/VPS):**
```bash
cd backend && npm install --production
PORT=5000 FRONTEND_URL=https://yourdomain.com node index.js
```

**Frontend (Vercel):**
- Set env: `NEXT_PUBLIC_API_URL=https://your-backend-url.com`
- `npm run build && npm start`
