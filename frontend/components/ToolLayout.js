import Head from 'next/head';
import { memo, useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Chat from './Chat';
import { getAdminConfig } from '../lib/api';

const ToolLayout = memo(function ToolLayout({ title, description, keywords, children }) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    getAdminConfig()
      .then(res => {
        if (res.data?.announcementActive && res.data?.announcement) {
          setAnnouncement(res.data.announcement);
        }
      })
      .catch(() => {});
  }, []);

  const pageTitle = title ? `${title} - MasterhubPDF` : 'MasterhubPDF - Free PDF & Image Tools';
  const pageDesc = description || 'Free online PDF and image tools — merge, split, compress, convert files instantly. No signup required.';

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        {keywords && <meta name="keywords" content={keywords} />}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:type" content="website" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="index, follow" />
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
      </Head>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar announcement={announcement} />
        <main className="flex-1">{children}</main>
        <Footer />
        <Chat />
      </div>
    </>
  );
});

export default ToolLayout;
