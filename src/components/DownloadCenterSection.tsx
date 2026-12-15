import { useState } from 'react';
import { Clock, Download, ShieldCheck, Smartphone } from 'lucide-react';
import {
  APK_CONFIG,
  APK_DOWNLOAD_URL,
  BRAND_IMAGES,
  isApkDownloadReady,
} from '../config/siteConfig';
import { BrandMark } from './BrandMark';

interface DownloadCenterSectionProps {
  onDownloadClick?: () => void;
}

export function DownloadCenterSection({ onDownloadClick }: DownloadCenterSectionProps) {
  const [showComingSoonBanner, setShowComingSoonBanner] = useState(false);
  const apkReady = isApkDownloadReady();

  const handleDownloadAction = () => {
    if (apkReady) {
      const link = document.createElement('a');
      link.href = APK_DOWNLOAD_URL;
      link.download = `${APK_CONFIG.packageId}.apk`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    setShowComingSoonBanner(true);
    onDownloadClick?.();
  };

  return (
    <section id="download" className="reveal-section border-t border-white/10 py-24 px-6">
      <div className="mx-auto max-w-[1280px]">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-wider text-[#22D3EE]">06. DOWNLOAD CENTER</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Official Android APK Distribution Hub
          </h2>
          <p className="mt-3 text-base text-[#A8B1C7] leading-relaxed">
            Built for direct, verified Android APK installation once the production build is
            signed and published. No third-party mirrors or unverified repackaged files.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Primary APK Release Card */}
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D101B] p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/12 bg-[#07080D] shrink-0">
                    <BrandMark size={44} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">{APK_CONFIG.appName}</h3>
                    <p className="mt-1 font-mono text-xs text-[#8F9BB6]">
                      {APK_CONFIG.packageId} · {APK_CONFIG.tagline}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                  {apkReady ? 'RELEASE LIVE' : 'COMING SOON'}
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#B4BDD3]">{APK_CONFIG.summary}</p>

              {/* Technical Specifications Grid */}
              <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-white/10 py-6 sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-xs text-[#7E8AA6]">LATEST VERSION</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {APK_CONFIG.latestVersion}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[#7E8AA6]">ANDROID COMPATIBILITY</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white">
                    {APK_CONFIG.androidCompatibility}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[#7E8AA6]">APK FILE SIZE</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {APK_CONFIG.fileSize}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[#7E8AA6]">TARGET ARCHITECTURE</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white">
                    {APK_CONFIG.architecture}
                  </dd>
                </div>
              </dl>

              {/* Prominent Download CTA + Coming Soon State */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleDownloadAction}
                  className="zyqorix-download-btn inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 font-display text-sm font-bold tracking-wider text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>{apkReady ? 'DOWNLOAD APK' : 'DOWNLOAD APK · COMING SOON'}</span>
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#121628] px-5 py-3.5 text-sm font-semibold text-white hover:border-[#22D3EE]/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Clock className="h-4 w-4 text-[#22D3EE]" />
                  <span>Ask About Release</span>
                </a>
              </div>

              {!apkReady && (
                <div
                  role="status"
                  className={`mt-5 rounded-xl border p-4 text-xs leading-relaxed transition-colors ${
                    showComingSoonBanner
                      ? 'border-[#22D3EE]/55 bg-[#0A1622] text-[#CFFAFE]'
                      : 'border-white/10 bg-[#090B14] text-[#A8B1C7]'
                  }`}
                >
                  <p className="font-semibold text-white">
                    Official Android APK — Coming Soon
                  </p>
                  <p className="mt-1">
                    No fake or unofficial binary is hosted here. Once the signed ZYQORIX Android
                    APK is published, setting <code className="font-mono text-[#22D3EE]">APK_DOWNLOAD_URL</code> activates
                    direct downloads across every button on this site automatically.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-xs text-[#8F9BB6]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#22D3EE]" />
                <span>Direct Official Distribution</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-[#A78BFA]" />
                <span>Optimized for Android Devices</span>
              </span>
            </div>
          </div>

          {/* Right Column: Screenshots + Version History */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-2xl border border-white/10 bg-[#0D101B] p-6">
              <h3 className="text-base font-bold text-white">Interface Visual Previews</h3>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#07080D] aspect-[4/3]">
                  <img
                    src={BRAND_IMAGES.showcaseLobby}
                    alt="ZYQORIX mobile lobby visual concept"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#07080D] aspect-[4/3]">
                  <img
                    src={BRAND_IMAGES.showcaseBracket}
                    alt="ZYQORIX competitive bracket visual concept"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 rounded-2xl border border-white/10 bg-[#0D101B] p-6">
              <h3 className="text-base font-bold text-white">Version History</h3>
              <div className="mt-4 space-y-5">
                {APK_CONFIG.versionHistory.map((release) => (
                  <div
                    key={release.version}
                    className="border-t border-white/10 pt-4 first:border-t-0 first:pt-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-white">
                        {release.version}
                      </span>
                      <span className="font-mono text-xs text-[#22D3EE]">
                        {release.stage} · {release.dateLabel}
                      </span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[#A8B1C7] leading-relaxed">
                      {release.highlights.map((note) => (
                        <li key={note} className="flex items-start gap-2">
                          <span className="text-[#7C3AED]" aria-hidden="true">
                            —
                          </span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
