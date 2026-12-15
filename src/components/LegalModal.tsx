import { X } from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

export function LegalModal({ docType, onClose }: LegalModalProps) {
  if (!docType) return null;

  const isPrivacy = docType === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0D101B] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-xs text-[#22D3EE]">ZYQORIX LEGAL DOCUMENTATION</p>
            <h2 id="legal-modal-title" className="mt-1 text-2xl font-bold text-white">
              {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#141828] text-[#CBD5E1] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#B4BDD3]">
          {isPrivacy ? (
            <>
              <section className="space-y-2">
                <h3 className="text-base font-semibold text-white">1. Public Browsing Without Accounts</h3>
                <p>
                  The official ZYQORIX website is a public informational and app download portal.
                  You do not need to create an account or sign in to explore the platform, inspect
                  the 3D app showcase, customize layered squad graphics, or access the Download
                  Center.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="text-base font-semibold text-white">2. Local Studio Drafts & Contact Inquiries</h3>
                <p>
                  Graphics saved inside the Squad Identity Studio are stored locally in your
                  browser so you can revisit or export them without logging in. If you voluntarily
                  submit the Contact form, your name, email, and message are used solely to respond
                  to your inquiry.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="text-base font-semibold text-white">3. Data Restraint</h3>
                <p>
                  ZYQORIX does not sell visitor information to third parties or display invasive
                  tracking walls. You can clear locally saved studio drafts at any time directly in
                  the Studio panel or your browser settings.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-2">
                <h3 className="text-base font-semibold text-white">1. Platform Usage</h3>
                <p>
                  ZYQORIX provides an official informational web portal, conceptual Android app
                  preview, and squad graphic tools for competitive esports communities. By
                  accessing this platform, you agree to comply with fair-play standards and
                  applicable local laws.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="text-base font-semibold text-white">2. Tournament Participation</h3>
                <p>
                  Official ZYQORIX tournaments hosted on the upcoming Android application follow
                  published rulesets, scheduled check-in windows, and room credential guidelines.
                  Unsportsmanlike conduct or unauthorized modifications will result in
                  disqualification.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="text-base font-semibold text-white">3. Android APK Distribution</h3>
                <p>
                  Only install ZYQORIX Android APK packages downloaded directly from the official
                  ZYQORIX Download Center once published. ZYQORIX is not affiliated with or
                  endorsed by third-party game publishers unless explicitly stated.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="mt-8 flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
