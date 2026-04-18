import { motion } from 'framer-motion';
import Link from 'next/link';
import ToolLayout from '../components/ToolLayout';

const PDF_TOOLS = [
  { icon: '🔗', label: 'Merge PDF', desc: 'Combine multiple PDFs into one', href: '/tools/merge-pdf', color: 'from-blue-500 to-blue-600' },
  { icon: '✂️', label: 'Split PDF', desc: 'Extract pages from PDF', href: '/tools/split-pdf', color: 'from-purple-500 to-purple-600' },
  { icon: '🗜️', label: 'Compress PDF', desc: 'Reduce PDF file size', href: '/tools/compress-pdf', color: 'from-green-500 to-green-600' },
  { icon: '🔒', label: 'Lock PDF', desc: 'Password protect PDF', href: '/tools/lock-pdf', color: 'from-yellow-500 to-orange-500' },
  { icon: '🔓', label: 'Unlock PDF', desc: 'Remove PDF password', href: '/tools/unlock-pdf', color: 'from-teal-500 to-cyan-500' },
  { icon: '🖼️', label: 'PDF to JPG', desc: 'Convert pages to images', href: '/tools/pdf-to-jpg', color: 'from-orange-500 to-orange-600' },
  { icon: '📄', label: 'JPG to PDF', desc: 'Images to PDF document', href: '/tools/jpg-to-pdf', color: 'from-pink-500 to-pink-600' },
  { icon: '📝', label: 'PDF to Word', desc: 'PDF to editable DOCX', href: '/tools/pdf-to-word', color: 'from-indigo-500 to-indigo-600' },
  { icon: '📑', label: 'Word to PDF', desc: 'Word document to PDF', href: '/tools/word-to-pdf', color: 'from-violet-500 to-violet-600' },
];

const IMAGE_TOOLS = [
  { icon: '📷', label: 'Compress Image', desc: 'Reduce image size accurately', href: '/tools/compress-image', color: 'from-yellow-500 to-orange-500' },
  { icon: '📐', label: 'Resize Image', desc: 'Change image dimensions', href: '/tools/resize-image', color: 'from-red-500 to-pink-500' },
  { icon: '✂️', label: 'Crop Image', desc: 'Crop to custom area', href: '/tools/crop-image', color: 'from-violet-500 to-purple-600' },
  { icon: '🔄', label: 'JPG to PNG', desc: 'Convert JPG to PNG', href: '/tools/jpg-to-png', color: 'from-cyan-500 to-blue-500' },
  { icon: '🔄', label: 'PNG to JPG', desc: 'Convert PNG to JPG', href: '/tools/png-to-jpg', color: 'from-emerald-500 to-teal-500' },
  { icon: '🌐', label: 'To WEBP', desc: 'Convert any image to WEBP', href: '/tools/to-webp', color: 'from-rose-500 to-red-600' },
];

const MORE_TOOLS = [
  { icon: '🔢', label: 'Word Counter', desc: 'Count words & characters', href: '/tools/word-counter', color: 'from-amber-500 to-yellow-500' },
  { icon: '{}', label: 'JSON Formatter', desc: 'Format & validate JSON', href: '/tools/json-formatter', color: 'from-lime-500 to-green-500' },
  { icon: '🔐', label: 'Base64 Tool', desc: 'Encode and decode Base64', href: '/tools/base64', color: 'from-sky-500 to-cyan-500' },
  { icon: '📃', label: 'TXT to PDF', desc: 'Convert text files to PDF', href: '/tools/txt-to-pdf', color: 'from-fuchsia-500 to-pink-600' },
];

const FEATURES = [
  { icon: '⚡', title: 'Lightning Fast', desc: 'Process files in seconds' },
  { icon: '🔒', title: '100% Secure', desc: 'Files deleted after processing' },
  { icon: '📱', title: 'Any Device', desc: 'Works on mobile & desktop' },
  { icon: '🆓', title: 'Always Free', desc: 'No hidden charges ever' },
];

function ToolCard({ tool, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
    >
      <Link href={tool.href}>
        <div className="group bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:border-primary-200 hover:-translate-y-1 transition-all duration-200 cursor-pointer h-full">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform duration-200`}>
            {tool.icon}
          </div>
          <h3 className="font-semibold text-gray-800 mb-1 group-hover:text-primary-600 transition-colors text-sm">{tool.label}</h3>
          <p className="text-xs text-gray-400 leading-relaxed">{tool.desc}</p>
        </div>
      </Link>
    </motion.div>
  );
}

function Section({ id, title, icon, bg, tools }) {
  return (
    <section id={id} className={`py-14 px-4 ${bg}`}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm border border-gray-100">{icon}</div>
          <h2 className="text-2xl font-extrabold text-gray-900">{title}</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {tools.map((tool, i) => <ToolCard key={tool.href} tool={tool} index={i} />)}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <ToolLayout
      title="Free PDF & Image Tools Online"
      description="Free online PDF tools: merge, split, compress, lock, unlock PDF and convert images. Fast, secure, no signup required."
      keywords="pdf tools, merge pdf, split pdf, compress pdf, lock pdf, unlock pdf, image converter, jpg to pdf, pdf to word"
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-purple-50 py-20 px-4">
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-40 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block bg-primary-100 text-primary-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-5">
              🎉 Free Forever · No signup · No watermark
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 mb-5 leading-tight">
              All-in-One PDF &<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600">
                Image Toolkit
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-500 mb-8 max-w-2xl mx-auto leading-relaxed">
              Merge, split, compress, lock, convert — everything you need for PDFs and images. Fast, secure, and completely free.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/tools/merge-pdf" className="btn-primary px-8 py-3 text-base shadow-lg shadow-primary-500/25">
                Get Started Free
              </Link>
              <Link href="#tools" className="btn-secondary px-8 py-3 text-base">
                Browse All Tools
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features strip */}
      <section className="py-10 px-4 bg-white border-y border-gray-100">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="text-center">
              <div className="text-3xl mb-2">{f.icon}</div>
              <h3 className="font-bold text-gray-800 text-sm mb-0.5">{f.title}</h3>
              <p className="text-xs text-gray-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <div id="tools">
        <Section id="pdf" title="PDF Tools" icon="📄" bg="" tools={PDF_TOOLS} />
        <Section id="image" title="Image Tools" icon="🖼️" bg="bg-gray-50" tools={IMAGE_TOOLS} />
        <Section id="more" title="More Tools" icon="🛠️" bg="" tools={MORE_TOOLS} />
      </div>

      {/* FAQ */}
      <section className="py-14 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-10">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {[
              ['Is MasterhubPDF free?', 'Yes, all tools are completely free with no subscription or signup required.'],
              ['Are my files secure?', 'Files are processed on our server and automatically deleted after processing. We never store your files.'],
              ['What file size is supported?', 'We support up to 100MB for PDFs and 50MB for images.'],
              ['Does it work on mobile?', 'Yes! MasterhubPDF is fully responsive on phones, tablets, and desktops.'],
              ['How does PDF compression work?', 'We use Ghostscript (when installed) for real PDF compression with selectable quality levels.'],
              ['Can I lock a PDF with a password?', 'Yes! Use the Lock PDF tool. Install qpdf on the server for strongest 128-bit AES encryption.'],
            ].map(([q, a]) => (
              <div key={q} className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-primary-100 transition-colors">
                <h3 className="font-semibold text-gray-800 mb-1.5 text-sm">{q}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ToolLayout>
  );
}
