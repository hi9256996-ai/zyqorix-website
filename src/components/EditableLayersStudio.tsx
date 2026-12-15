import { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Palette,
  Save,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import { SVG_STARTER_TEMPLATES } from '../data/svgTemplates';

interface SvgLayerItem {
  id: string;
  name: string;
  visible: boolean;
  primaryColor: string;
}

interface SvgTextItem {
  index: number;
  text: string;
  layerName: string;
}

interface SavedEmblemRecord {
  id: string;
  title: string;
  category: 'squad-crest' | 'tournament-banner' | 'player-badge' | 'custom';
  svgContent: string;
  layerCount: number;
}

const LOCAL_STORAGE_KEY = 'zyqorix_studio_emblems_v1';
const PALETTE_SWATCHES = ['#22D3EE', '#7C3AED', '#A78BFA', '#FFFFFF', '#0E1222', '#F43F5E'];

function sanitizeSvgMarkup(raw: string): string {
  return DOMPurify.sanitize(raw, {
    USE_PROFILES: { svg: true },
    ADD_ATTR: ['data-name', 'letter-spacing', 'text-anchor', 'font-family', 'font-weight'],
  });
}

function normalizeColor(val: string | null | undefined): string {
  if (!val) return '#22D3EE';
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  return '#22D3EE';
}

function parseSvgStructure(sanitizedSvg: string): {
  normalizedSvg: string;
  layers: SvgLayerItem[];
  texts: SvgTextItem[];
} {
  const parser = new DOMParser();
  const docXml = parser.parseFromString(sanitizedSvg, 'image/svg+xml');
  const svgEl = docXml.querySelector('svg');
  if (!svgEl) {
    return { normalizedSvg: sanitizedSvg, layers: [], texts: [] };
  }

  if (!svgEl.getAttribute('viewBox')) {
    const w = svgEl.getAttribute('width') || '600';
    const h = svgEl.getAttribute('height') || '600';
    svgEl.setAttribute('viewBox', `0 0 ${parseInt(w, 10) || 600} ${parseInt(h, 10) || 600}`);
  }
  svgEl.setAttribute('width', '100%');
  svgEl.setAttribute('height', '100%');

  const directGroups = Array.from(svgEl.children).filter(
    (el) => el.tagName.toLowerCase() === 'g'
  );

  if (directGroups.length === 0) {
    const wrapper = docXml.createElementNS('http://www.w3.org/2000/svg', 'g');
    wrapper.setAttribute('id', 'layer-root-1');
    wrapper.setAttribute('data-name', 'Artwork Layer');
    const movable = Array.from(svgEl.children).filter(
      (el) => el.tagName.toLowerCase() !== 'defs' && el.tagName.toLowerCase() !== 'style'
    );
    movable.forEach((el) => wrapper.appendChild(el));
    svgEl.appendChild(wrapper);
    directGroups.push(wrapper);
  }

  const layers: SvgLayerItem[] = directGroups.map((group, idx) => {
    const id = group.getAttribute('id') || `layer-${idx + 1}`;
    group.setAttribute('id', id);
    const name = group.getAttribute('data-name') || id.replace(/^layer[-_]?/i, 'Layer ');
    group.setAttribute('data-name', name);

    const hidden =
      group.getAttribute('display') === 'none' || group.getAttribute('visibility') === 'hidden';
    const firstColored = group.querySelector(
      '[fill]:not([fill="none"]), [stroke]:not([stroke="none"])'
    );
    const colorAttr =
      firstColored?.getAttribute('fill') && firstColored.getAttribute('fill') !== 'none'
        ? firstColored.getAttribute('fill')
        : firstColored?.getAttribute('stroke');

    return {
      id,
      name,
      visible: !hidden,
      primaryColor: normalizeColor(colorAttr),
    };
  });

  const textEls = Array.from(svgEl.querySelectorAll('text'));
  const texts: SvgTextItem[] = textEls.map((tEl, idx) => {
    const parentGroup = tEl.closest('g');
    return {
      index: idx,
      text: tEl.textContent ?? '',
      layerName: parentGroup?.getAttribute('data-name') || 'Typography',
    };
  });

  const serializer = new XMLSerializer();
  return {
    normalizedSvg: serializer.serializeToString(svgEl),
    layers,
    texts,
  };
}

function readLocalEmblems(): SavedEmblemRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 12);
  } catch {
    return [];
  }
}

function writeLocalEmblems(items: SavedEmblemRecord[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items.slice(0, 12)));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function EditableLayersStudio() {
  const previewRef = useRef<HTMLDivElement | null>(null);

  const [svgMarkup, setSvgMarkup] = useState<string>(() =>
    parseSvgStructure(sanitizeSvgMarkup(SVG_STARTER_TEMPLATES[0].svg)).normalizedSvg
  );
  const [designTitle, setDesignTitle] = useState<string>(SVG_STARTER_TEMPLATES[0].title);
  const [designCategory, setDesignCategory] = useState<
    'squad-crest' | 'tournament-banner' | 'player-badge' | 'custom'
  >(SVG_STARTER_TEMPLATES[0].category);
  const [layers, setLayers] = useState<SvgLayerItem[]>(
    () => parseSvgStructure(sanitizeSvgMarkup(SVG_STARTER_TEMPLATES[0].svg)).layers
  );
  const [texts, setTexts] = useState<SvgTextItem[]>(
    () => parseSvgStructure(sanitizeSvgMarkup(SVG_STARTER_TEMPLATES[0].svg)).texts
  );
  const [activeTab, setActiveTab] = useState<'layers' | 'text' | 'saved'>('layers');

  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9'>('1:1');
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedDesigns, setSavedDesigns] = useState<SavedEmblemRecord[]>(() => readLocalEmblems());

  useEffect(() => {
    const container = previewRef.current;
    if (!container) return;
    const clean = sanitizeSvgMarkup(svgMarkup);
    const parsed = new DOMParser().parseFromString(clean, 'image/svg+xml');
    const svgNode = parsed.querySelector('svg');
    if (svgNode) {
      svgNode.style.width = '100%';
      svgNode.style.height = '100%';
      svgNode.style.maxHeight = '420px';
      container.replaceChildren(document.importNode(svgNode, true));
    }
  }, [svgMarkup]);

  const applySvg = (rawSvg: string, title: string, category: SavedEmblemRecord['category']) => {
    const clean = sanitizeSvgMarkup(rawSvg);
    const parsed = parseSvgStructure(clean);
    setSvgMarkup(parsed.normalizedSvg);
    setLayers(parsed.layers);
    setTexts(parsed.texts);
    setDesignTitle(title.slice(0, 80));
    setDesignCategory(category);
    setErrorMessage(null);
  };

  const mutateSvgDom = (mutator: (svgEl: SVGSVGElement) => void) => {
    const clean = sanitizeSvgMarkup(svgMarkup);
    const docXml = new DOMParser().parseFromString(clean, 'image/svg+xml');
    const svgEl = docXml.querySelector('svg');
    if (!svgEl) return;
    mutator(svgEl);
    const serialized = new XMLSerializer().serializeToString(svgEl);
    const parsed = parseSvgStructure(sanitizeSvgMarkup(serialized));
    setSvgMarkup(parsed.normalizedSvg);
    setLayers(parsed.layers);
    setTexts(parsed.texts);
  };

  const handleToggleLayer = (layerId: string) => {
    mutateSvgDom((svgEl) => {
      const g = svgEl.querySelector(`g[id="${CSS.escape(layerId)}"]`);
      if (!g) return;
      const isHidden = g.getAttribute('display') === 'none';
      if (isHidden) {
        g.removeAttribute('display');
        g.removeAttribute('visibility');
      } else {
        g.setAttribute('display', 'none');
      }
    });
  };

  const handleMoveLayer = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= layers.length) return;
    mutateSvgDom((svgEl) => {
      const directGroups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const current = directGroups[index];
      const sibling = directGroups[targetIdx];
      if (!current || !sibling) return;
      if (direction === -1) {
        svgEl.insertBefore(current, sibling);
      } else {
        svgEl.insertBefore(sibling, current);
      }
    });
  };

  const handleLayerColorChange = (layerId: string, color: string) => {
    mutateSvgDom((svgEl) => {
      const g = svgEl.querySelector(`g[id="${CSS.escape(layerId)}"]`);
      if (!g) return;
      const shapes = g.querySelectorAll('path, polygon, rect, circle, ellipse, line, polyline');
      shapes.forEach((el) => {
        const fill = el.getAttribute('fill');
        const stroke = el.getAttribute('stroke');
        if (
          fill &&
          fill !== 'none' &&
          fill !== '#070911' &&
          fill !== '#080A12' &&
          fill !== '#090B14'
        ) {
          el.setAttribute('fill', color);
        } else if (stroke && stroke !== 'none') {
          el.setAttribute('stroke', color);
        }
      });
    });
  };

  const handleTextChange = (textIndex: number, nextValue: string) => {
    mutateSvgDom((svgEl) => {
      const textNodes = svgEl.querySelectorAll('text');
      const target = textNodes[textIndex];
      if (target) {
        target.textContent = nextValue;
      }
    });
  };

  const handleGenerateLayeredSvg = async () => {
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      setErrorMessage(
        'Describe the esports crest or banner you want to generate (at least 3 characters).'
      );
      return;
    }

    setGenerating(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/generate-svg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, aspectRatio }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data?.error || 'Unable to generate layered SVG right now.');
        return;
      }
      if (typeof data?.svg === 'string' && data.svg.includes('<svg')) {
        applySvg(data.svg, trimmed.slice(0, 60), 'custom');
        setStatusMessage(
          'Layered SVG generated and sanitized. Edit layers, text, and colors below.'
        );
      } else {
        setErrorMessage('Received an invalid SVG response from the generator.');
      }
    } catch {
      setErrorMessage('Network error while contacting the SVG generator endpoint.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExportSvg = () => {
    const clean = sanitizeSvgMarkup(svgMarkup);
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (designTitle || 'zyqorix-emblem')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${safeName || 'zyqorix-emblem'}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage('Exported clean layered .svg file.');
  };

  const handleSaveDraftLocally = () => {
    const cleanTitle = designTitle.trim().slice(0, 80) || 'ZYQORIX Emblem';
    const cleanSvg = sanitizeSvgMarkup(svgMarkup);
    const newItem: SavedEmblemRecord = {
      id: `emb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      category: designCategory,
      svgContent: cleanSvg,
      layerCount: Math.max(1, layers.length),
    };
    const next = [newItem, ...savedDesigns].slice(0, 12);
    setSavedDesigns(next);
    writeLocalEmblems(next);
    setErrorMessage(null);
    setStatusMessage(`Saved "${cleanTitle}" in this browser — no login required.`);
  };

  const handleDeleteSaved = (emblemId: string) => {
    const next = savedDesigns.filter((item) => item.id !== emblemId);
    setSavedDesigns(next);
    writeLocalEmblems(next);
    setStatusMessage('Removed saved draft.');
  };

  return (
    <section id="studio" className="reveal-section border-t border-white/10 py-24 px-6">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-wider text-[#22D3EE]">
              05. SQUAD IDENTITY STUDIO
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Editable Layered Esports Graphics
            </h2>
            <p className="mt-3 text-base text-[#A8B1C7] leading-relaxed">
              Customize multi-layer squad crests and match banners directly in the browser without
              signing in. Toggle and reorder SVG layers, edit team typography live, restyle colors,
              and export clean layered vector files.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSaveDraftLocally}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#121628] px-4 py-2.5 text-sm font-medium text-white hover:border-[#22D3EE]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="h-4 w-4 text-[#22D3EE]" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export SVG</span>
            </button>
          </div>
        </div>

        {/* Starter Templates & AI Generator Row */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0D101B] p-5">
            <p className="text-xs font-medium text-[#8F9BB6]">Starter Layered Templates</p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              {SVG_STARTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applySvg(tpl.svg, tpl.title, tpl.category)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                    designCategory === tpl.category && designTitle === tpl.title
                      ? 'border-[#22D3EE]/60 bg-[#14192E] text-white'
                      : 'border-white/8 bg-[#0A0D16] text-[#CBD5E1] hover:border-white/20'
                  }`}
                >
                  <p className="text-sm font-semibold text-white">{tpl.title}</p>
                  <p className="mt-0.5 text-xs text-[#8F9BB6] line-clamp-1">{tpl.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D101B] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-medium text-[#8F9BB6]">
                  Generate New Layered SVG (Nano Banana 3)
                </p>
                <div className="flex items-center gap-1 rounded-lg bg-[#080A12] p-1 border border-white/8">
                  {(['1:1', '16:9'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                        aspectRatio === ratio
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-[#8F9BB6] hover:text-white'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={400}
                  placeholder="e.g., Cybernetic falcon esports squad shield with violet blades"
                  className="flex-1 rounded-lg border border-white/12 bg-[#080A12] px-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#22D3EE]"
                />
                <button
                  type="button"
                  onClick={handleGenerateLayeredSvg}
                  disabled={generating}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#06B6D4] px-5 py-2.5 text-sm font-semibold text-[#061017] hover:bg-[#22D3EE] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>{generating ? 'Generating...' : 'Generate Layers'}</span>
                </button>
              </div>
            </div>

            {(statusMessage || errorMessage) && (
              <div
                role="status"
                className={`mt-4 rounded-lg border px-4 py-2.5 text-xs ${
                  errorMessage
                    ? 'border-[#F87171]/35 bg-[#F87171]/10 text-[#FECACA]'
                    : 'border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#CFFAFE]'
                }`}
              >
                {errorMessage || statusMessage}
              </div>
            )}
          </div>
        </div>

        {/* Main Workspace: Live SVG Canvas + Layer/Text/Drafts Inspector */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0A0C15] p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="design-title-input" className="sr-only">
                  Design title
                </label>
                <input
                  id="design-title-input"
                  type="text"
                  value={designTitle}
                  onChange={(e) => setDesignTitle(e.target.value)}
                  maxLength={80}
                  className="w-full bg-transparent font-display text-lg font-bold text-white focus:outline-none border-b border-transparent focus:border-[#22D3EE] pb-0.5"
                />
              </div>
              <span className="font-mono text-xs text-[#8F9BB6] tabular-nums">
                {layers.length} {layers.length === 1 ? 'layer' : 'layers'} · {texts.length} text{' '}
                {texts.length === 1 ? 'node' : 'nodes'}
              </span>
            </div>

            <div className="my-6 flex min-h-[360px] items-center justify-center rounded-xl border border-white/8 bg-[#06070C] p-4">
              <div
                ref={previewRef}
                className="flex w-full max-w-[560px] items-center justify-center"
                aria-label="Live editable layered SVG preview"
              />
            </div>

            <p className="text-xs text-[#7E8AA6]">
              All SVG markup is sanitized via DOMPurify before rendering. Exported files retain
              individual named layer groups for Figma or Illustrator.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0D101B] p-6 flex flex-col">
            <div className="flex items-center gap-1 rounded-lg bg-[#080A12] p-1 border border-white/8">
              <button
                type="button"
                onClick={() => setActiveTab('layers')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'layers'
                    ? 'bg-[#161B30] text-white'
                    : 'text-[#8F9BB6] hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Layers ({layers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('text')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'text'
                    ? 'bg-[#161B30] text-white'
                    : 'text-[#8F9BB6] hover:text-white'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                <span>Copy ({texts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'saved'
                    ? 'bg-[#161B30] text-white'
                    : 'text-[#8F9BB6] hover:text-white'
                }`}
              >
                <Save className="h-3.5 w-3.5" />
                <span>Drafts ({savedDesigns.length})</span>
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-3 overflow-y-auto max-h-[430px] pr-1">
              {activeTab === 'layers' &&
                layers.map((layer, index) => (
                  <div
                    key={layer.id}
                    className="rounded-xl border border-white/10 bg-[#090B14] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{layer.name}</p>
                        <p className="font-mono text-[11px] text-[#7E8AA6]">#{layer.id}</p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveLayer(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${layer.name} backward`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#CBD5E1] hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveLayer(index, 1)}
                          disabled={index === layers.length - 1}
                          aria-label={`Move ${layer.name} forward`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#CBD5E1] hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleLayer(layer.id)}
                          aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                            layer.visible
                              ? 'border-[#22D3EE]/35 text-[#22D3EE] bg-[#22D3EE]/10'
                              : 'border-white/10 text-[#64748B]'
                          }`}
                        >
                          {layer.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/6">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#8F9BB6]">
                        <Palette className="h-3.5 w-3.5" />
                        <span>Accent</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        {PALETTE_SWATCHES.map((swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() => handleLayerColorChange(layer.id, swatch)}
                            aria-label={`Set ${layer.name} color to ${swatch}`}
                            className="h-5 w-5 rounded border border-white/20 transition-transform hover:scale-110"
                            style={{ backgroundColor: swatch }}
                          />
                        ))}
                        <input
                          type="color"
                          value={layer.primaryColor}
                          onChange={(e) => handleLayerColorChange(layer.id, e.target.value)}
                          aria-label={`Custom color for ${layer.name}`}
                          className="h-6 w-6 cursor-pointer rounded border border-white/20 bg-transparent"
                        />
                      </div>
                    </div>
                  </div>
                ))}

              {activeTab === 'text' &&
                (texts.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#090B14] p-6 text-center text-sm text-[#8F9BB6]">
                    No editable text elements found in this graphic.
                  </div>
                ) : (
                  texts.map((item) => (
                    <div
                      key={item.index}
                      className="rounded-xl border border-white/10 bg-[#090B14] p-4 space-y-2"
                    >
                      <label
                        htmlFor={`svg-text-${item.index}`}
                        className="block text-xs font-medium text-[#8F9BB6]"
                      >
                        Text {item.index + 1} · {item.layerName}
                      </label>
                      <input
                        id={`svg-text-${item.index}`}
                        type="text"
                        value={item.text}
                        onChange={(e) => handleTextChange(item.index, e.target.value)}
                        className="w-full rounded-lg border border-white/12 bg-[#0D101B] px-3 py-2 text-sm text-white focus:border-[#22D3EE]"
                      />
                    </div>
                  ))
                ))}

              {activeTab === 'saved' &&
                (savedDesigns.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#090B14] p-6 text-center text-sm text-[#8F9BB6]">
                    No local drafts yet. Click “Save Draft” to keep a copy in this browser.
                  </div>
                ) : (
                  savedDesigns.map((saved) => (
                    <div
                      key={saved.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#090B14] p-4"
                    >
                      <button
                        type="button"
                        onClick={() => applySvg(saved.svgContent, saved.title, saved.category)}
                        className="flex-1 text-left min-w-0"
                      >
                        <p className="text-sm font-semibold text-white truncate">{saved.title}</p>
                        <p className="mt-0.5 font-mono text-xs text-[#8F9BB6] tabular-nums">
                          {saved.layerCount} layers · Load into editor
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(saved.id)}
                        aria-label={`Delete ${saved.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#94A3B8] hover:border-[#F87171]/40 hover:text-[#F87171]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
