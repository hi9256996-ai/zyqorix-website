import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { isApkDownloadReady } from '../config/siteConfig';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#features', label: 'Features' },
  { href: '#showcase', label: 'Showcase' },
  { href: '#studio', label: 'Studio' },
  { href: '#download', label: 'Download' },
];

interface NavbarProps {
  onDownloadClick: () => void;
}

export function Navbar({ onDownloadClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const apkReady = isApkDownloadReady();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080D]/95">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-white hover:opacity-90 transition-opacity"
        >
          <BrandMark size={30} />
          <span className="font-display text-xl font-bold tracking-[0.14em] text-white">
            ZYQORIX
          </span>
        </a>

        {/* Zone 2: 5 Clean Single-line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A8B1C7]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-white border-b border-transparent hover:border-[#22D3EE] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Prominent Animated DOWNLOAD APP CTA (+ Mobile Menu Toggle) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onDownloadClick}
            className="zyqorix-download-btn inline-flex items-center gap-2 rounded-lg px-3.5 sm:px-5 py-2.5 font-display text-xs sm:text-sm font-bold tracking-wider text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>{apkReady ? 'DOWNLOAD APP' : 'DOWNLOAD APP'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#101320] text-white"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/10 bg-[#0A0C15] px-6 py-5 flex flex-col gap-3"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-[#CBD5E1] hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#faq"
            onClick={() => setMobileOpen(false)}
            className="py-2 text-sm font-medium text-[#CBD5E1] hover:text-white"
          >
            FAQ
          </a>
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="py-2 text-sm font-medium text-[#CBD5E1] hover:text-white"
          >
            Contact
          </a>
          <div className="pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onDownloadClick();
              }}
              className="zyqorix-download-btn w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-display text-sm font-bold tracking-wider text-white cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{apkReady ? 'DOWNLOAD APK' : 'DOWNLOAD APK · COMING SOON'}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
