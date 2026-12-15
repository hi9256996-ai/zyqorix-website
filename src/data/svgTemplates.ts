export interface SvgStarterTemplate {
  id: string;
  title: string;
  category: 'squad-crest' | 'tournament-banner' | 'player-badge';
  description: string;
  svg: string;
}

export const SVG_STARTER_TEMPLATES: SvgStarterTemplate[] = [
  {
    id: 'squad-crest',
    title: 'ZYQORIX Squad Crest',
    category: 'squad-crest',
    description: 'Layered hexagonal competitive team shield with editable squad title and core accents.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <g id="layer-backdrop" data-name="Obsidian Backdrop">
    <rect x="0" y="0" width="600" height="600" fill="#070911" />
    <circle cx="300" cy="290" r="240" fill="#13172B" opacity="0.85" />
    <path d="M60 110 L540 110 M60 490 L540 490" stroke="#22D3EE" stroke-width="1.5" opacity="0.22" />
  </g>
  <g id="layer-outer-shield" data-name="Outer Shield Frame">
    <polygon points="300,58 492,138 468,386 300,532 132,386 108,138" fill="#0E1222" stroke="#7C3AED" stroke-width="8" />
    <polygon points="300,82 468,152 446,374 300,502 154,374 132,152" fill="#12172C" stroke="#22D3EE" stroke-width="2.5" />
  </g>
  <g id="layer-wings" data-name="Tactical Side Blades">
    <polygon points="94,180 142,216 142,324 84,274" fill="#7C3AED" />
    <polygon points="506,180 458,216 458,324 516,274" fill="#7C3AED" />
    <polygon points="104,312 146,348 158,396 112,366" fill="#22D3EE" />
    <polygon points="496,312 454,348 442,396 488,366" fill="#22D3EE" />
  </g>
  <g id="layer-emblem" data-name="Z-Core Insignia">
    <polygon points="212,174 392,174 358,224 276,224 388,354 208,354 242,304 324,304" fill="#22D3EE" />
    <polygon points="392,174 358,224 392,224" fill="#A78BFA" />
    <polygon points="208,354 242,304 208,304" fill="#A78BFA" />
  </g>
  <g id="layer-typography" data-name="Squad Typography">
    <rect x="148" y="388" width="304" height="58" rx="8" fill="#090B14" stroke="#7C3AED" stroke-width="2" />
    <text x="300" y="427" text-anchor="middle" fill="#FFFFFF" font-family="Chakra Petch, sans-serif" font-size="30" font-weight="700" letter-spacing="5">VANGUARD</text>
    <text x="300" y="476" text-anchor="middle" fill="#22D3EE" font-family="JetBrains Mono, monospace" font-size="15" font-weight="600" letter-spacing="4">ZYQORIX SQUAD</text>
  </g>
</svg>`,
  },
  {
    id: 'tournament-banner',
    title: 'Championship Match Banner',
    category: 'tournament-banner',
    description: 'Widescreen match day graphic with structured geometric rails and editable tournament copy.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <g id="layer-bg" data-name="Arena Dark Surface">
    <rect x="0" y="0" width="800" height="450" fill="#080A12" />
    <polygon points="0,0 320,0 190,450 0,450" fill="#101425" />
    <polygon points="560,0 800,0 800,450 450,450" fill="#121029" />
  </g>
  <g id="layer-grid" data-name="Architectural Rails">
    <line x1="48" y1="64" x2="752" y2="64" stroke="#22D3EE" stroke-width="2" opacity="0.45" />
    <line x1="48" y1="386" x2="752" y2="386" stroke="#7C3AED" stroke-width="2" opacity="0.55" />
    <polygon points="580,94 740,94 700,356 540,356" fill="#171C33" stroke="#22D3EE" stroke-width="2" />
  </g>
  <g id="layer-z-monogram" data-name="Z Monogram Mark">
    <polygon points="592,150 698,150 676,184 628,184 694,284 588,284 610,250 658,250" fill="#7C3AED" />
    <polygon points="698,150 676,184 698,184" fill="#22D3EE" />
  </g>
  <g id="layer-headline" data-name="Tournament Headline">
    <text x="64" y="142" fill="#22D3EE" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" letter-spacing="4">FREE OPEN TOURNAMENT</text>
    <text x="64" y="218" fill="#FFFFFF" font-family="Chakra Petch, sans-serif" font-size="54" font-weight="700" letter-spacing="2">ZYQORIX CUP</text>
    <text x="64" y="274" fill="#C4B5FD" font-family="Chakra Petch, sans-serif" font-size="28" font-weight="600" letter-spacing="3">SOLO · DUO · SQUAD</text>
    <text x="64" y="338" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="15" font-weight="500" letter-spacing="2">MATCH ROOM SYNCED · OFFICIAL STANDINGS</text>
  </g>
</svg>`,
  },
  {
    id: 'player-badge',
    title: 'Competitor Tag Emblem',
    category: 'player-badge',
    description: 'Compact player card emblem built for roster profiles and squad callouts.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <g id="layer-frame" data-name="Octagon Base">
    <rect x="0" y="0" width="600" height="600" fill="#07080E" />
    <polygon points="180,70 420,70 530,180 530,420 420,530 180,530 70,420 70,180" fill="#101424" stroke="#22D3EE" stroke-width="5" />
  </g>
  <g id="layer-inner-ring" data-name="Violet Core Ring">
    <polygon points="200,104 400,104 496,200 496,400 400,496 200,496 104,400 104,200" fill="#14112B" stroke="#7C3AED" stroke-width="3" />
    <rect x="130" y="248" width="340" height="104" rx="12" fill="#0A0C16" stroke="#22D3EE" stroke-width="2" />
  </g>
  <g id="layer-crest-mark" data-name="Apex Chevron">
    <polygon points="300,132 346,198 300,178 254,198" fill="#22D3EE" />
    <polygon points="300,468 346,402 300,422 254,402" fill="#7C3AED" />
  </g>
  <g id="layer-player-copy" data-name="Player Handle Copy">
    <text x="300" y="298" text-anchor="middle" fill="#FFFFFF" font-family="Chakra Petch, sans-serif" font-size="38" font-weight="700" letter-spacing="4">KESTREL</text>
    <text x="300" y="334" text-anchor="middle" fill="#22D3EE" font-family="JetBrains Mono, monospace" font-size="14" font-weight="600" letter-spacing="3">CAPTAIN · ZYQORIX</text>
  </g>
</svg>`,
  },
];
