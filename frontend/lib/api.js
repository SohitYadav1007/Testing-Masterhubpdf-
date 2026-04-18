import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 360000,
});

// Response interceptor for better error messages
api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.error || err.message || 'Request failed';
    return Promise.reject(new Error(msg));
  }
);

export const formatBytes = (bytes, decimals = 2) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024, sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(Math.max(0, decimals))) + ' ' + sizes[i];
};

export const getDownloadUrl = (urlPath) => {
  if (!urlPath) return '';
  if (urlPath.startsWith('http')) return urlPath;
  return `${API_URL}${urlPath}`;
};

export const downloadFile = async (urlPath, filename) => {
  try {
    const fullUrl = getDownloadUrl(urlPath);
    const response = await fetch(fullUrl);
    if (!response.ok) throw new Error('Download failed');
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch {
    window.open(getDownloadUrl(urlPath), '_blank');
  }
};

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

// PDF
export const mergePDF = (fd) => api.post('/api/pdf/merge', fd, multipart);
export const splitPDF = (fd) => api.post('/api/pdf/split', fd, multipart);
export const compressPDF = (fd) => api.post('/api/pdf/compress', fd, multipart);
export const pdfToJpg = (fd) => api.post('/api/pdf/to-jpg', fd, multipart);
export const jpgToPdf = (fd) => api.post('/api/pdf/from-jpg', fd, multipart);
export const pdfToWord = (fd) => api.post('/api/pdf/to-word', fd, multipart);
export const wordToPdf = (fd) => api.post('/api/pdf/from-word', fd, multipart);
export const lockPDF = (fd) => api.post('/api/pdf/lock', fd, multipart);
export const unlockPDF = (fd) => api.post('/api/pdf/unlock', fd, multipart);

// Image
export const compressImage = (fd) => api.post('/api/image/compress', fd, multipart);
export const resizeImage = (fd) => api.post('/api/image/resize', fd, multipart);
export const cropImage = (fd) => api.post('/api/image/crop', fd, multipart);
export const jpgToPng = (fd) => api.post('/api/image/jpg-to-png', fd, multipart);
export const pngToJpg = (fd) => api.post('/api/image/png-to-jpg', fd, multipart);
export const toWebp = (fd) => api.post('/api/image/to-webp', fd, multipart);

// Document
export const txtToPdf = (fd) => api.post('/api/document/txt-to-pdf', fd, multipart);

// Tools
export const wordCount = (text) => api.post('/api/tools/word-count', { text });
export const jsonFormat = (json, indent) => api.post('/api/tools/json-format', { json, indent });
export const base64Encode = (text) => api.post('/api/tools/base64-encode', { text });
export const base64Decode = (text) => api.post('/api/tools/base64-decode', { text });

// Admin
export const getAdminConfig = () => api.get('/api/admin/config');
export const updateAdminConfig = (data, email) => api.post('/api/admin/config', data, { headers: { 'x-user-email': email } });
export const getToolsContent = () => api.get('/api/admin/tools-content');
export const updateToolContent = (data, email) => api.post('/api/admin/tools-content', data, { headers: { 'x-user-email': email } });
export const logUser = (data) => api.post('/api/admin/log-user', data);
export const getUsers = (email) => api.get('/api/admin/users', { headers: { 'x-user-email': email } });
export const logActivity = (data) => api.post('/api/admin/log-activity', data);
export const getActivity = (email) => api.get('/api/admin/activity', { headers: { 'x-user-email': email } });

// Chat
export const getChatMessages = (userId) => api.get(`/api/chat/messages/${userId}`);
export const sendChatMessage = (data) => api.post('/api/chat/send', data);
export const getAllChats = (email) => api.get('/api/chat/all-messages', { headers: { 'x-user-email': email } });

export default api;
