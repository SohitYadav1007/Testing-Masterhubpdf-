import '../styles/globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../lib/authContext';
import { useEffect } from 'react';
import Router from 'next/router';

// Simple NProgress-like page loading indicator
let loadingTimer;
function showLoader() {
  clearTimeout(loadingTimer);
  const bar = document.getElementById('page-loader');
  if (bar) { bar.style.width = '0%'; bar.style.opacity = '1'; bar.style.transition = 'none'; requestAnimationFrame(() => { bar.style.transition = 'width 8s ease'; bar.style.width = '85%'; }); }
}
function hideLoader() {
  const bar = document.getElementById('page-loader');
  if (bar) { bar.style.width = '100%'; loadingTimer = setTimeout(() => { bar.style.opacity = '0'; setTimeout(() => { bar.style.width = '0%'; }, 300); }, 200); }
}

export default function App({ Component, pageProps }) {
  useEffect(() => {
    Router.events.on('routeChangeStart', showLoader);
    Router.events.on('routeChangeComplete', hideLoader);
    Router.events.on('routeChangeError', hideLoader);
    return () => {
      Router.events.off('routeChangeStart', showLoader);
      Router.events.off('routeChangeComplete', hideLoader);
      Router.events.off('routeChangeError', hideLoader);
    };
  }, []);

  return (
    <AuthProvider>
      {/* Page load progress bar */}
      <div id="page-loader" style={{ position: 'fixed', top: 0, left: 0, height: '3px', width: '0%', background: 'linear-gradient(90deg, #4f46e5, #7c3aed)', zIndex: 99999, opacity: 0, borderRadius: '0 2px 2px 0', transition: 'width 0.3s ease, opacity 0.3s ease' }} />
      <Component {...pageProps} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontFamily: 'Poppins, sans-serif', borderRadius: '12px', padding: '12px 16px', fontSize: '14px' },
          success: { style: { background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }, iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          error: { style: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }, iconTheme: { primary: '#dc2626', secondary: '#fff' } },
          loading: { style: { background: '#f0f4ff', color: '#3730a3', border: '1px solid #c7d2fe' } },
        }}
      />
    </AuthProvider>
  );
}
