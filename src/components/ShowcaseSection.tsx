import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { BRAND_IMAGES } from '../config/siteConfig';
import { Hero3DScene, type CameraAnglePreset } from './Hero3DScene';
import type { PhoneScreenMode } from '../three/phoneScreenTexture';

const SCREEN_TABS: {
  id: PhoneScreenMode;
  label: string;
  headline: string;
  summary: string;
  points: string[];
}[] = [
  {
    id: 'lobby',
    label: 'Tournament Lobby',
    headline: 'Instant Tournament Discovery',
    summary:
      'Browse upcoming free-entry competitions sorted cleanly by Solo, Duo, and Squad formats without cluttered menus.',
    points: [
      'Direct format filters for Solo, Duo, and 4-player Squad ladders.',
      'Clear match time slots and open registration status at a glance.',
      'Single-tap entry workflow engineered for low-friction mobile navigation.',
    ],
  },
  {
    id: 'room',
    label: 'Room Information',
    headline: 'Verified Match Room Delivery',
    summary:
      'Eliminate scattered chat threads. Registered players receive exact Room IDs, passcodes, server regions, and check-in timing in one dedicated screen.',
    points: [
      'One-tap copy actions for Room ID and Passcode credentials.',
      'Automated pre-match check-in window and server region details.',
      'Structured map pool and format verification before launch.',
    ],
  },
  {
    id: 'schedule',
    label: 'Match Schedules',
    headline: 'Synchronized Round Calendars',
    summary:
      'Follow every tournament phase from roster check-in through qualifier drops and grand finals with structured timestamps.',
    points: [
      'Clear progression timeline across qualifiers, semifinals, and finals.',
      'Consistent UTC-synced scheduling to reduce late lobby entries.',
      'Focused notice feed for official match updates and adjustments.',
    ],
  },
  {
    id: 'leaderboard',
    label: 'Leaderboards',
    headline: 'Transparent Competitive Standings',
    summary:
      'Review verified match placements and cumulative points across rounds in a clean, tabular scoreboard built for mobile clarity.',
    points: [
      'Aligned tabular scoring for rapid rank comparison.',
      'Post-round standings updates published directly to registered rosters.',
      'Historical bracket placements archived per tournament series.',
    ],
  },
];

const GALLERY_ITEMS = [
  {
    id: 'lobby-monolith',
    title: 'Tactical Command Architecture',
    caption: 'Conceptual multi-screen competition hub visual language.',
    src: BRAND_IMAGES.showcaseLobby,
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'bracket-prism',
    title: 'Championship Progression Identity',
    caption: 'Precision visual system engineered for structured tournament ladders.',
    src: BRAND_IMAGES.showcaseBracket,
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'stage-arena',
    title: 'Competitive Stage Perspective',
    caption: 'High-contrast obsidian environment designed for distraction-free focus.',
    src: BRAND_IMAGES.showcaseStage,
    aspect: 'aspect-[4/3]',
  },
];

const REEL_CHAPTERS = [
  { label: '01. Discover', title: 'Browse Free Solo, Duo & Squad Brackets', accent: '#22D3EE' },
  { label: '02. Register', title: 'Confirm Your Roster In Seconds', accent: '#8B5CF6' },
  { label: '03. Sync Room', title: 'Receive Verified Room ID & Passcode', accent: '#22D3EE' },
  { label: '04. Compete', title: 'Track Official Schedules & Leaderboards', accent: '#A78BFA' },
];

function ConceptualMotionShowcase() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [chapterIdx, setChapterIdx] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTs = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (playing && !prefersReduced) {
        progressRef.current += dt * 0.22;
        if (progressRef.current >= 1) {
          progressRef.current = 0;
          setChapterIdx((prev) => (prev + 1) % REEL_CHAPTERS.length);
        }
      }

      const w = canvas.width;
      const h = canvas.height;
      const t = now * 0.001;
      const chapter = REEL_CHAPTERS[chapterIdx];

      // Deep obsidian studio backdrop
      ctx.fillStyle = '#070911';
      ctx.fillRect(0, 0, w, h);

      // Architectural perspective grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.14)';
      ctx.lineWidth = 1;
      const horizonY = h * 0.62;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 38, horizonY);
        ctx.lineTo(w / 2 + i * 165, h);
        ctx.stroke();
      }
      for (let j = 0; j < 7; j++) {
        const offset = ((j / 7 + (playing && !prefersReduced ? (t * 0.14) % (1 / 7) : 0)) ** 1.6);
        const y = horizonY + offset * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Soft volumetric radial highlight
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 10, w * 0.5, h * 0.44, 340);
      glow.addColorStop(0, chapter.accent === '#22D3EE' ? 'rgba(34,211,238,0.22)' : 'rgba(124,58,237,0.28)');
      glow.addColorStop(1, 'rgba(7,9,17,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Animated geometric Z-ring visualizer
      ctx.save();
      ctx.translate(w * 0.76, h * 0.46);
      ctx.rotate(prefersReduced ? 0.4 : t * 0.35);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = 92;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.rotate(prefersReduced ? -0.8 : -t * 0.65);
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.65)';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = 64;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Chapter Copy Overlay
      ctx.fillStyle = chapter.accent;
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText(`ZYQORIX CONCEPT REEL  ·  ${chapter.label.toUpperCase()}`, 56, 118);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 38px "Chakra Petch", sans-serif';
      ctx.fillText(chapter.title, 56, 174);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Engineered for mobile competitive clarity — zero clutter, synchronized match flow.',
        56,
        214
      );

      // Chapter progress bar inside canvas
      const barX = 56;
      const barY = h - 46;
      const barW = w - 112;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(barX, barY, barW, 4);
      ctx.fillStyle = chapter.accent;
      const totalProg = (chapterIdx + progressRef.current) / REEL_CHAPTERS.length;
      ctx.fillRect(barX, barY, barW * totalProg, 4);

      if (playing && !prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [playing, chapterIdx]);

  return (
    <div className="mt-12 rounded-2xl border border-white/10 bg-[#0D101B] p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[#22D3EE]">INTERACTIVE MOTION SHOWCASE</p>
          <h3 className="mt-1 text-xl font-bold text-white">Platform Workflow Reel</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#121628] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#22D3EE]/50 whitespace-nowrap shrink-0"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause Reel' : 'Play Reel'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              progressRef.current = 0;
              setChapterIdx(0);
              setPlaying(true);
            }}
            aria-label="Restart showcase reel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#121628] text-[#CBD5E1] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#070911]">
        <canvas
          ref={canvasRef}
          width={960}
          height={360}
          className="w-full h-auto block"
          aria-label="Animated ZYQORIX tournament workflow showcase reel"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {REEL_CHAPTERS.map((chap, idx) => (
          <button
            key={chap.label}
            type="button"
            onClick={() => {
              progressRef.current = 0;
              setChapterIdx(idx);
            }}
            className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
              chapterIdx === idx
                ? 'border-[#22D3EE]/55 bg-[#141A2E] text-white'
                : 'border-white/8 bg-[#090B14] text-[#8F9BB6] hover:text-white'
            }`}
          >
            {chap.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ShowcaseSection() {
  const [screenMode, setScreenMode] = useState<PhoneScreenMode>('lobby');
  const [anglePreset, setAnglePreset] = useState<CameraAnglePreset>('hero');
  const [lightboxItem, setLightboxItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const activeScreen = SCREEN_TABS.find((s) => s.id === screenMode) ?? SCREEN_TABS[0];

  return (
    <section id="showcase" className="reveal-section border-t border-white/10 py-24 px-6">
      <div className="mx-auto max-w-[1280px]">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-wider text-[#22D3EE]">04. APP SHOWCASE</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Inspect the Conceptual ZYQORIX Mobile Experience
          </h2>
          <p className="mt-3 text-base text-[#A8B1C7] leading-relaxed">
            Drag to rotate the 3D hardware model or switch interface modules below to preview how
            ZYQORIX organizes tournaments, match rooms, schedules, and leaderboards on Android.
          </p>
        </div>

        {/* Interactive 3D Phone Inspector + Feature Breakdown */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0A0C16] p-5 flex flex-col justify-between min-h-[520px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs text-[#8F9BB6]">
                INTERACTIVE 3D VIEWPORT · DRAG TO ORBIT
              </p>
              <div className="flex items-center gap-1 rounded-lg bg-[#07080D] p-1 border border-white/8">
                {(
                  [
                    ['hero', 'Hero'],
                    ['front', 'Front'],
                    ['angled', 'Angled'],
                    ['rear', 'Rear'],
                  ] as [CameraAnglePreset, string][]
                ).map(([preset, label]) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAnglePreset(preset)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      anglePreset === preset
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[#8F9BB6] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-2 h-[420px] w-full">
              <Hero3DScene
                screenMode={screenMode}
                anglePreset={anglePreset}
                interactiveDrag
              />
            </div>

            {/* Unified Bottom Screen Switcher Dock */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#07080D] p-1.5">
              {SCREEN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScreenMode(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    screenMode === tab.id
                      ? 'bg-[#171C32] text-[#22D3EE] border border-[#22D3EE]/40'
                      : 'text-[#94A3B8] hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Screen Feature Breakdown */}
          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0D101B] p-8 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs text-[#A78BFA]">
                MODULE PREVIEW · {activeScreen.label.toUpperCase()}
              </p>
              <h3 className="mt-3 text-2xl font-bold text-white">{activeScreen.headline}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[#A8B1C7]">{activeScreen.summary}</p>

              <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                {activeScreen.points.map((pt, i) => (
                  <li key={pt} className="flex items-start gap-3 text-sm text-[#D6DDF0]">
                    <span className="font-mono text-xs text-[#22D3EE] pt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-xs text-[#8F9BB6]">
                Interface previews illustrate planned ZYQORIX Android application screens prior to
                initial APK publication.
              </p>
              <a
                href="#download"
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
              >
                Go to Download Center
              </a>
            </div>
          </div>
        </div>

        {/* Interactive Visual Gallery */}
        <div className="mt-12">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Visual Concept Gallery</h3>
            <span className="text-xs text-[#8F9BB6]">Select any frame to expand</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            {GALLERY_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0D101B] text-left transition-colors hover:border-[#22D3EE]/45"
              >
                <div className={`relative ${item.aspect} w-full overflow-hidden bg-[#080A12]`}>
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080D]/80 via-transparent to-transparent" />
                </div>
                <div className="p-5">
                  <p className="font-display text-base font-bold text-white">{item.title}</p>
                  <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Motion / Video Showcase */}
        <ConceptualMotionShowcase />
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-4xl w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0D101B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <p className="font-display text-lg font-bold text-white">{lightboxItem.title}</p>
                <p className="text-xs text-[#94A3B8]">{lightboxItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close expanded preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#141828] text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-[#07080D] p-4">
              <img
                src={lightboxItem.src}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[70vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
