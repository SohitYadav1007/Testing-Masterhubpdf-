import Link from 'next/link';

const TOOLS = {
  'PDF Tools': [
    ['Merge PDF', '/tools/merge-pdf'], ['Split PDF', '/tools/split-pdf'],
    ['Compress PDF', '/tools/compress-pdf'], ['Lock PDF', '/tools/lock-pdf'],
    ['Unlock PDF', '/tools/unlock-pdf'], ['PDF to JPG', '/tools/pdf-to-jpg'],
    ['JPG to PDF', '/tools/jpg-to-pdf'], ['PDF to Word', '/tools/pdf-to-word'],
  ],
  'Image Tools': [
    ['Compress Image', '/tools/compress-image'], ['Resize Image', '/tools/resize-image'],
    ['Crop Image', '/tools/crop-image'], ['JPG to PNG', '/tools/jpg-to-png'],
    ['PNG to JPG', '/tools/png-to-jpg'], ['To WEBP', '/tools/to-webp'],
  ],
  'More Tools': [
    ['Word Counter', '/tools/word-counter'], ['JSON Formatter', '/tools/json-formatter'],
    ['Base64 Tool', '/tools/base64'], ['TXT to PDF', '/tools/txt-to-pdf'],
    ['Word to PDF', '/tools/word-to-pdf'],
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-3 group">
              <img src="/logo.svg" alt="MasterhubPDF" className="w-8 h-8 rounded-xl" />
              <span className="font-bold text-white text-lg">Masterhub<span className="text-primary-400">PDF</span></span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-500">Free online PDF & image tools. Fast, secure, no signup needed.</p>
            <div className="mt-4 flex gap-2 flex-wrap">
              {['100% Free', 'No Signup', 'Secure'].map(t => (
                <span key={t} className="text-xs bg-gray-800 text-gray-400 px-2.5 py-1 rounded-full">{t}</span>
              ))}
            </div>
          </div>
          {Object.entries(TOOLS).map(([group, links]) => (
            <div key={group}>
              <h4 className="font-semibold text-white mb-3 text-sm">{group}</h4>
              <ul className="space-y-2">
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-gray-500 hover:text-white transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <p className="text-gray-600">© {new Date().getFullYear()} MasterhubPDF. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/404" className="text-gray-600 hover:text-white transition-colors">Privacy</Link>
            <Link href="/404" className="text-gray-600 hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
