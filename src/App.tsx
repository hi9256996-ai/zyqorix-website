import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Download,
  KeyRound,
  Trophy,
  Users,
  Award,
} from 'lucide-react';
import {
  APK_CONFIG,
  APK_DOWNLOAD_URL,
  BRAND_IMAGES,
  isApkDownloadReady,
  SUPPORT_INFO,
} from './config/siteConfig';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BrandMark } from './components/BrandMark';
import { Navbar } from './components/Navbar';
import { Hero3DScene } from './components/Hero3DScene';
import { DownloadCenterSection } from './components/DownloadCenterSection';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { ApkReleaseModal } from './components/ApkReleaseModal';
import type { PhoneScreenMode } from './three/phoneScreenTexture';

gsap.registerPlugin(ScrollTrigger);

const ShowcaseSection = lazy(() =>
  import('./components/ShowcaseSection').then((m) => ({ default: m.ShowcaseSection }))
);
const EditableLayersStudio = lazy(() =>
  import('./components/EditableLayersStudio').then((m) => ({ default: m.EditableLayersStudio }))
);

interface PlatformFeature {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  detail: string;
  span: string;
  screenTarget: PhoneScreenMode;
  icon: typeof Trophy;
}

const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    id: 'free-tournaments',
    title: 'Free Tournament Participation',
    kicker: 'Open Competitive Access',
    summary:
      'Enter structured online esports tournaments with zero entry fees, built to let skill and teamwork decide every bracket.',
    detail:
      'Every open bracket clearly lists format rules, round structure, and registration deadlines before you commit your roster.',
    span: 'lg:col-span-7',
    screenTarget: 'lobby',
    icon: Trophy,
  },
  {
    id: 'formats',
    title: 'Solo, Duo and Squad',
    kicker: 'Flexible Roster Formats',
    summary:
      'Compete individually in Solo ladders, pair up for tactical Duo drops, or lead a 4-player Squad across multi-round cups.',
    detail:
      'Captains can confirm active players cleanly without juggling external spreadsheets or messy messaging groups.',
    span: 'lg:col-span-5',
    screenTarget: 'lobby',
    icon: Users,
  },
  {
    id: 'schedules',
    title: 'Match Schedules',
    kicker: 'Synchronized Timelines',
    summary:
      'Stay aligned on check-in windows, qualifier rounds, and finals with a clear chronological tournament calendar.',
    detail:
      'Every event displays structured time blocks so squads know exactly when lobbies open and when each match launches.',
    span: 'lg:col-span-5',
    screenTarget: 'schedule',
    icon: CalendarClock,
  },
  {
    id: 'room-info',
    title: 'Room Information',
    kicker: 'Verified Credential Delivery',
    summary:
      'Access official Room IDs, passcodes, server regions, and map details inside a dedicated pre-match screen.',
    detail:
      'Designed with copy-ready credential blocks so registered competitors can enter custom match lobbies smoothly before countdown.',
    span: 'lg:col-span-7',
    screenTarget: 'room',
    icon: KeyRound,
  },
  {
    id: 'updates',
    title: 'Tournament Updates',
    kicker: 'Direct Official Notices',
    summary:
      'Receive timely announcements on bracket progressions, schedule shifts, and ruleset clarifications from organizers.',
    detail:
      'Critical match updates stay pinned to each tournament page rather than getting buried in off-platform social threads.',
    span: 'lg:col-span-6',
    screenTarget: 'schedule',
    icon: BellRing,
  },
  {
    id: 'leaderboards',
    title: 'Results and Leaderboards',
    kicker: 'Tabular Standings',
    summary:
      'Review verified match outcomes, round points, and overall tournament rankings in a crisp mobile-first table.',
    detail:
      'Post-match tallies keep points and placements transparent across qualifiers and championship finals.',
    span: 'lg:col-span-6',
    screenTarget: 'leaderboard',
    icon: Award,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    num: '01',
    title: 'Easy Tournament Discovery',
    description:
      'Find active Solo, Duo, and Squad competitions immediately through clean format categorization and clear schedule cards.',
  },
  {
    num: '02',
    title: 'Simple Registration',
    description:
      'Register yourself or lock in your squad roster through a concise flow designed to minimize pre-match friction.',
  },
  {
    num: '03',
    title: 'Organized Match Information',
    description:
      'Keep round schedules, check-in timing, room credentials, and official updates together in one structured place.',
  },
  {
    num: '04',
    title: 'Player-Friendly Experience',
    description:
      'High-contrast dark interface engineered for fast legibility on Android devices without intrusive clutter.',
  },
];

function SectionFallback() {
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-20">
      <div className="h-64 rounded-2xl border border-white/10 bg-[#0D101B] flex items-center justify-center text-sm text-[#8F9BB6]">
        Loading interactive module...
      </div>
    </div>
  );
}

function ZyqorixExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [heroScreenMode, setHeroScreenMode] = useState<PhoneScreenMode>('lobby');
  const [selectedFeatureId, setSelectedFeatureId] = useState<string>(PLATFORM_FEATURES[0].id);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [apkModalOpen, setApkModalOpen] = useState(false);

  const apkReady = isApkDownloadReady();

  const handleDownloadApk = () => {
    if (apkReady) {
      const link = document.createElement('a');
      link.href = APK_DOWNLOAD_URL;
      link.download = `${APK_CONFIG.packageId}.apk`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    setApkModalOpen(true);
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((sec) => {
        gsap.from(sec, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sec,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Update canonical URL dynamically to match active origin
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical && typeof window !== 'undefined') {
      canonical.href = `${window.location.origin}${window.location.pathname}`;
    }
  }, []);

  const selectedFeature =
    PLATFORM_FEATURES.find((f) => f.id === selectedFeatureId) ?? PLATFORM_FEATURES[0];

  return (
    <div id="top" ref={rootRef} className="min-h-screen bg-[#07080D] text-[#F4F6FB]">
      <Navbar onDownloadClick={handleDownloadApk} />

      <main>
        {/* 01. CINEMATIC 3D HERO SECTION */}
        <section className="relative overflow-hidden border-b border-white/10">
          {/* Subtle architectural arena backdrop */}
          <div className="pointer-events-none absolute inset-0">
            <img
              src={BRAND_IMAGES.arenaBackdrop}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-22"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#07080D]/80 via-[#07080D]/75 to-[#07080D]" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 72% 38%, rgba(124, 58, 237, 0.18), transparent 48%), radial-gradient(circle at 22% 72%, rgba(34, 211, 238, 0.11), transparent 45%)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:py-24">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="hero-stagger flex items-center gap-3">
                <BrandMark size={38} />
                <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#22D3EE]">
                  ZYQORIX · THE FUTURE OF ESPORTS
                </span>
              </div>

              <h1
                className="hero-stagger font-display font-bold tracking-tight text-white leading-[1.06]"
                style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.1rem)' }}
              >
                Competitive Mobile Esports, Engineered for Precision.
              </h1>

              <p className="hero-stagger max-w-xl text-base leading-relaxed text-[#B4BDD3] sm:text-lg">
                ZYQORIX unifies free tournament discovery, Solo, Duo, and Squad rosters,
                synchronized match schedules, room credential delivery, and live leaderboards in one
                dedicated gaming technology ecosystem.
              </p>

              <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadApk}
                  className="zyqorix-download-btn inline-flex items-center gap-2.5 rounded-xl px-7 py-4 font-display text-sm sm:text-base font-bold tracking-wider text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-5 w-5 shrink-0" />
                  <span>{apkReady ? 'DOWNLOAD APK' : 'DOWNLOAD APK'}</span>
                </button>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/18 bg-[#0E111E] px-5 py-4 text-sm font-semibold text-white hover:border-[#22D3EE]/55 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Platform</span>
                  <ArrowRight className="h-4 w-4 text-[#22D3EE]" />
                </a>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-transparent px-5 py-4 text-sm font-semibold text-[#CBD5E1] hover:text-white hover:border-white/25 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Discover More</span>
                </a>
              </div>

              {/* Clean Unboxed Status & Metadata Strip (Zero Pills) */}
              <div className="hero-stagger flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs font-mono text-[#8F9BB6]">
                <span className="text-[#22D3EE]">
                  {apkReady ? 'Android APK Available Now' : 'Android APK · Coming Soon'}
                </span>
                <span aria-hidden="true">·</span>
                <span>Free Tournament Entry</span>
                <span aria-hidden="true">·</span>
                <span>Solo, Duo & Squad</span>
              </div>
            </div>

            {/* Right Interactive 3D Smartphone Stage */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative h-[430px] w-full sm:h-[520px]">
                <Hero3DScene screenMode={heroScreenMode} anglePreset="hero" />
              </div>

              {/* Clean bottom screen preview switcher for hero 3D smartphone */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#0B0E18] p-1">
                {(
                  [
                    ['lobby', 'Lobby'],
                    ['room', 'Room Info'],
                    ['schedule', 'Schedule'],
                    ['leaderboard', 'Standings'],
                  ] as [PhoneScreenMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setHeroScreenMode(mode)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      heroScreenMode === mode
                        ? 'bg-[#171C32] text-[#22D3EE]'
                        : 'text-[#8F9BB6] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 02. ABOUT ZYQORIX */}
        <section id="about" className="reveal-section py-24 px-6">
          <div className="mx-auto max-w-[1280px]">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                <div>
                  <p className="font-mono text-xs tracking-wider text-[#22D3EE]">
                    02. ABOUT ZYQORIX
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Built for Players Who Take Every Match Seriously
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#A8B1C7]">
                    Mobile esports thrives on community energy, yet grassroots tournaments often
                    suffer from fragmented chat links, unclear schedules, and missed room passwords.
                    ZYQORIX was created to bring international-grade clarity, structure, and modern
                    software design to competitive mobile gaming.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
                  <div className="rounded-2xl border border-white/10 bg-[#0D101B] p-6">
                    <h3 className="font-display text-lg font-bold text-white">Our Vision</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9DA7C0]">
                      To establish an accessible global standard for mobile esports tournament
                      organization where every player experiences professional match coordination.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#0D101B] p-6">
                    <h3 className="font-display text-lg font-bold text-white">Our Mission</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9DA7C0]">
                      Deliver a fast, transparent, player-first tournament platform connecting
                      Solo, Duo, and Squad competitors from open registration to final standings.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D101B] overflow-hidden">
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#080A12]">
                  <img
                    src={BRAND_IMAGES.showcaseStage}
                    alt="ZYQORIX futuristic esports stage design"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D101B] via-[#0D101B]/25 to-transparent" />
                </div>
                <div className="p-8">
                  <h3 className="font-display text-xl font-bold text-white">Why ZYQORIX</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A8B1C7]">
                    Rather than overloading players with social noise, ZYQORIX focuses on the
                    essentials that matter on match day: reliable tournament schedules, verified
                    room credentials, structured squad brackets, and clean standings built for
                    Android performance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03. PLATFORM FEATURES (Asymmetric Bento Grid) */}
        <section id="features" className="reveal-section border-t border-white/10 py-24 px-6">
          <div className="mx-auto max-w-[1280px]">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs tracking-wider text-[#22D3EE]">
                  03. PLATFORM FEATURES
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Core Systems Designed for Competitive Play
                </h2>
                <p className="mt-3 text-base text-[#A8B1C7] leading-relaxed">
                  Select any platform capability below to inspect how ZYQORIX streamlines every
                  stage of a mobile tournament.
                </p>
              </div>
              <a
                href="#showcase"
                className="text-sm font-semibold text-[#22D3EE] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Preview in 3D Showcase →
              </a>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {PLATFORM_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                const active = selectedFeature.id === feat.id;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setSelectedFeatureId(feat.id)}
                    className={`${feat.span} group rounded-2xl border p-7 text-left transition-colors ${
                      active
                        ? 'border-[#22D3EE]/55 bg-[#12162A]'
                        : 'border-white/10 bg-[#0D101B] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-[#8F9BB6] tabular-nums">
                        0{idx + 1} · {feat.kicker}
                      </span>
                      <Icon
                        className={`h-5 w-5 transition-colors ${
                          active ? 'text-[#22D3EE]' : 'text-[#A78BFA] group-hover:text-[#22D3EE]'
                        }`}
                      />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A8B1C7]">{feat.summary}</p>
                    {active && (
                      <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#CFFAFE]">
                        {feat.detail}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 04. APP SHOWCASE (Lazy-loaded) */}
        <Suspense fallback={<SectionFallback />}>
          <ShowcaseSection />
        </Suspense>

        {/* WHY CHOOSE ZYQORIX */}
        <section className="reveal-section border-t border-white/10 py-24 px-6 bg-[#090B14]">
          <div className="mx-auto max-w-[1280px]">
            <div className="max-w-2xl">
              <p className="font-mono text-xs tracking-wider text-[#A78BFA]">
                PLAYER ADVANTAGE
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Why Players Choose ZYQORIX
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.num}
                  className="rounded-2xl border border-white/10 bg-[#0D101B] p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-sm font-semibold text-[#22D3EE] tabular-nums">
                      {item.num}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-white">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A8B1C7]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 05. EDITABLE LAYERS STUDIO */}
        <Suspense fallback={<SectionFallback />}>
          <EditableLayersStudio />
        </Suspense>

        {/* 06. DOWNLOAD CENTER */}
        <DownloadCenterSection onDownloadClick={handleDownloadApk} />

        {/* 07. FAQ & 08. CONTACT */}
        <FaqAndContactSection />
      </main>

      {/* 09. FOOTER */}
      <footer className="border-t border-white/10 bg-[#06070B] py-16 px-6">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-4">
              <a href="#top" className="inline-flex items-center gap-2.5">
                <BrandMark size={30} />
                <span className="font-display text-xl font-bold tracking-[0.14em] text-white">
                  ZYQORIX
                </span>
              </a>
              <p className="font-mono text-xs tracking-widest text-[#22D3EE]">
                THE FUTURE OF ESPORTS
              </p>
              <p className="max-w-sm text-sm leading-relaxed text-[#8F9BB6]">
                Official web portal for ZYQORIX competitive gaming technology, mobile tournament
                organization, and upcoming Android APK distribution.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-mono text-xs font-semibold text-white">NAVIGATION</h3>
              <ul className="space-y-2 text-sm text-[#94A3B8]">
                <li>
                  <a href="#about" className="hover:text-white transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#showcase" className="hover:text-white transition-colors">
                    App Showcase
                  </a>
                </li>
                <li>
                  <a href="#studio" className="hover:text-white transition-colors">
                    Emblem Studio
                  </a>
                </li>
                <li>
                  <a href="#download" className="hover:text-white transition-colors">
                    Download Center
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-mono text-xs font-semibold text-white">LEGAL</h3>
              <ul className="space-y-2 text-sm text-[#94A3B8]">
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('privacy')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('terms')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Terms & Conditions
                  </button>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-mono text-xs font-semibold text-white">CONTACT</h3>
              <ul className="space-y-2 text-sm text-[#94A3B8]">
                <li>
                  <a
                    href={`mailto:${SUPPORT_INFO.email}`}
                    className="hover:text-[#22D3EE] transition-colors"
                  >
                    {SUPPORT_INFO.email}
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Support Inquiry Form
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} ZYQORIX. All rights reserved.</p>
            <p className="font-mono">Official Platform · Ready for Android APK Release</p>
          </div>
        </div>
      </footer>

      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
      <ApkReleaseModal open={apkModalOpen} onClose={() => setApkModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ZyqorixExperience />
    </ErrorBoundary>
  );
}
