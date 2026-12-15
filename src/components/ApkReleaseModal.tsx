import { ArrowDownRight, ShieldCheck, Smartphone, X } from 'lucide-react';
import { APK_CONFIG } from '../config/siteConfig';
import { BrandMark } from './BrandMark';

interface ApkReleaseModalProps {
  open: boolean;
  onClose: () => void;
}

export function ApkReleaseModal({ open, onClose }: ApkReleaseModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-release-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#22D3EE]/30 bg-[#0C0F1A] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-[#07080D] shrink-0">
              <BrandMark size={32} />
            </div>
            <div>
              <p className="font-mono text-xs tracking-wider text-[#22D3EE]">
                OFFICIAL ANDROID APK · COMING SOON
              </p>
              <h2 id="apk-release-modal-title" className="mt-0.5 text-xl font-bold text-white">
                ZYQORIX App Release Pending
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download status dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#141828] text-[#CBD5E1] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#B4BDD3]">
          The official signed Android APK package is currently being prepared for public release.
          ZYQORIX does not publish placeholder or unofficial files—this button will automatically
          serve the verified APK as soon as the release link is published.
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-[#080A12] p-4 text-xs">
          <div>
            <dt className="font-mono text-[#7E8AA6]">PACKAGE</dt>
            <dd className="mt-1 font-mono text-white">{APK_CONFIG.packageId}</dd>
          </div>
          <div>
            <dt className="font-mono text-[#7E8AA6]">COMPATIBILITY</dt>
            <dd className="mt-1 font-mono text-white">{APK_CONFIG.androidCompatibility}</dd>
          </div>
          <div>
            <dt className="font-mono text-[#7E8AA6]">TARGET VERSION</dt>
            <dd className="mt-1 font-mono text-white">{APK_CONFIG.latestVersion}</dd>
          </div>
          <div>
            <dt className="font-mono text-[#7E8AA6]">DISTRIBUTION</dt>
            <dd className="mt-1 font-mono text-[#22D3EE]">Direct Official APK</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#8F9BB6]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#22D3EE]" />
            <span>Verified Release Only</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Smartphone className="h-4 w-4 text-[#A78BFA]" />
            <span>Android 8.0+ Ready</span>
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
          <a
            href="#download"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121628] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#22D3EE]/50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Download Center</span>
            <ArrowDownRight className="h-3.5 w-3.5 text-[#22D3EE]" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
