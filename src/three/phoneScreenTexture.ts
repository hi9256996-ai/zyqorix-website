import * as THREE from 'three';

export type PhoneScreenMode = 'lobby' | 'room' | 'schedule' | 'leaderboard';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderPhoneScreenCanvas(
  canvas: HTMLCanvasElement,
  mode: PhoneScreenMode
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep obsidian OLED base
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#090B14');
  bgGrad.addColorStop(0.55, '#0D1020');
  bgGrad.addColorStop(1, '#07080F');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient violet/cyan architectural glow at top
  const topGlow = ctx.createRadialGradient(w * 0.78, 80, 10, w * 0.78, 80, 280);
  topGlow.addColorStop(0, 'rgba(124, 58, 237, 0.28)');
  topGlow.addColorStop(1, 'rgba(124, 58, 237, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, w, 360);

  const cyanGlow = ctx.createRadialGradient(w * 0.18, 220, 10, w * 0.18, 220, 220);
  cyanGlow.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
  cyanGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, w, 460);

  // Status bar
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('20:45', 34, 46);
  ctx.textAlign = 'right';
  ctx.fillText('5G  100%', w - 34, 46);
  ctx.textAlign = 'left';

  // App top bar
  // Custom Z emblem mini
  drawRoundedRect(ctx, 32, 76, 40, 40, 10);
  ctx.fillStyle = '#13172B';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#22D3EE';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.fillText('Z', 45, 104);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.fillText('ZYQORIX', 86, 98);
  ctx.fillStyle = '#8B95B0';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CONCEPT INTERFACE', 86, 117);

  // Hairline divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(32, 138);
  ctx.lineTo(w - 32, 138);
  ctx.stroke();

  if (mode === 'lobby') {
    // Featured Tournament Hero Card
    drawRoundedRect(ctx, 32, 160, w - 64, 224, 20);
    const cardGrad = ctx.createLinearGradient(32, 160, w - 32, 384);
    cardGrad.addColorStop(0, '#1B1536');
    cardGrad.addColorStop(1, '#101829');
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#22D3EE';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('FREE ENTRY  ·  SQUAD FORMAT', 56, 198);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 30px "Chakra Petch", sans-serif';
    ctx.fillText('VANGUARD OPEN', 56, 240);
    ctx.fillText('SERIES CUP', 56, 274);

    ctx.fillStyle = '#A3AECB';
    ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('4-Player Squads  ·  3 Rounds  ·  Verified Room', 56, 308);

    // Primary button
    drawRoundedRect(ctx, 56, 328, 194, 40, 10);
    ctx.fillStyle = '#7C3AED';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Register Squad', 94, 354);

    // Section title
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 20px "Chakra Petch", sans-serif';
    ctx.fillText('UPCOMING BRACKETS', 32, 434);

    const events = [
      { title: 'Apex Midnight Solo', meta: 'Solo · Free Entry · 21:00 UTC', accent: '#22D3EE' },
      { title: 'Kinetic Duo Clash', meta: 'Duo · Free Entry · 22:30 UTC', accent: '#A78BFA' },
      { title: 'Obsidian Squad Cup', meta: 'Squad · Free Entry · Tomorrow', accent: '#22D3EE' },
      { title: 'Weekend Open Ladder', meta: 'Solo / Duo · Free Entry · Sat', accent: '#8B5CF6' },
    ];

    events.forEach((ev, idx) => {
      const y = 456 + idx * 112;
      drawRoundedRect(ctx, 32, y, w - 64, 96, 16);
      ctx.fillStyle = '#111423';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 20px "Chakra Petch", sans-serif';
      ctx.fillText(ev.title, 54, y + 40);

      ctx.fillStyle = '#8F9BB6';
      ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(ev.meta, 54, y + 68);

      ctx.fillStyle = ev.accent;
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('OPEN', w - 54, y + 54);
      ctx.textAlign = 'left';
    });
  } else if (mode === 'room') {
    ctx.fillStyle = '#22D3EE';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('MATCH ROOM ACCESS', 32, 174);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "Chakra Petch", sans-serif';
    ctx.fillText('Vanguard Cup — Lobby A', 32, 212);

    // Room ID Card
    drawRoundedRect(ctx, 32, 238, w - 64, 240, 20);
    ctx.fillStyle = '#121526';
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#8F9BB6';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ROOM ID', 56, 282);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText('849 201 77', 56, 324);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(56, 352);
    ctx.lineTo(w - 56, 352);
    ctx.stroke();

    ctx.fillStyle = '#8F9BB6';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ROOM PASSCODE', 56, 392);
    ctx.fillStyle = '#22D3EE';
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText('ZYQ-409', 56, 434);

    // Match details grid
    const specs = [
      ['FORMAT', 'Squad (4v4)'],
      ['SERVER', 'Asia-South'],
      ['CHECK-IN', '15m Before Start'],
      ['MAP POOL', 'Competitive Standard'],
    ];

    specs.forEach(([label, val], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 32 + col * ((w - 80) / 2 + 16);
      const y = 508 + row * 108;
      drawRoundedRect(ctx, x, y, (w - 80) / 2, 92, 14);
      ctx.fillStyle = '#101320';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#8F9BB6';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(label, x + 20, y + 34);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 18px "Chakra Petch", sans-serif';
      ctx.fillText(val, x + 20, y + 66);
    });

    // Copy CTA
    drawRoundedRect(ctx, 32, 744, w - 64, 58, 14);
    ctx.fillStyle = '#7C3AED';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Copy Room Credentials', w / 2, 780);
    ctx.textAlign = 'left';
  } else if (mode === 'schedule') {
    ctx.fillStyle = '#A78BFA';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('TOURNAMENT TIMELINE', 32, 174);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "Chakra Petch", sans-serif';
    ctx.fillText('Match Schedule', 32, 212);

    const rounds = [
      { time: '18:00 UTC', round: 'Check-In Opens', detail: 'Squad captains confirm active roster' },
      { time: '18:30 UTC', round: 'Room Credentials Issued', detail: 'ID and passcode unlocked in app' },
      { time: '19:00 UTC', round: 'Qualifier Match 1', detail: 'Group A & B simultaneous drop' },
      { time: '19:45 UTC', round: 'Qualifier Match 2', detail: 'Point tally updated post-round' },
      { time: '20:30 UTC', round: 'Grand Finals Lobby', detail: 'Top 16 squads advance to finals' },
    ];

    rounds.forEach((item, idx) => {
      const y = 248 + idx * 124;
      drawRoundedRect(ctx, 32, y, w - 64, 106, 16);
      ctx.fillStyle = idx === 1 ? '#181430' : '#101320';
      ctx.fill();
      ctx.strokeStyle = idx === 1 ? 'rgba(139, 92, 246, 0.55)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = idx === 1 ? '#22D3EE' : '#94A3B8';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(item.time, 54, y + 34);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 20px "Chakra Petch", sans-serif';
      ctx.fillText(item.round, 54, y + 64);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.detail, 54, y + 89);
    });
  } else {
    // Leaderboard mode
    ctx.fillStyle = '#22D3EE';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('VERIFIED STANDINGS PREVIEW', 32, 174);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "Chakra Petch", sans-serif';
    ctx.fillText('Squad Leaderboard', 32, 212);

    // Table Header
    ctx.fillStyle = '#7E8AA6';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText('RANK', 46, 260);
    ctx.fillText('SQUAD', 118, 260);
    ctx.textAlign = 'right';
    ctx.fillText('PTS', w - 46, 260);
    ctx.textAlign = 'left';

    const standings = [
      { rank: '01', team: 'Kestrel Prime', pts: '86' },
      { rank: '02', team: 'Valkyrie Unit', pts: '79' },
      { rank: '03', team: 'Obsidian Five', pts: '74' },
      { rank: '04', team: 'Northstar Ops', pts: '68' },
      { rank: '05', team: 'Helios Squad', pts: '61' },
      { rank: '06', team: 'Cipher Division', pts: '57' },
    ];

    standings.forEach((row, idx) => {
      const y = 278 + idx * 92;
      drawRoundedRect(ctx, 32, y, w - 64, 76, 14);
      ctx.fillStyle = idx === 0 ? '#181432' : '#101320';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? 'rgba(34, 211, 238, 0.45)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = idx === 0 ? '#22D3EE' : '#A78BFA';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(row.rank, 50, y + 46);

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 20px "Chakra Petch", sans-serif';
      ctx.fillText(row.team, 118, y + 46);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(row.pts, w - 50, y + 46);
      ctx.textAlign = 'left';
    });
  }

  // Bottom Navigation Bar
  drawRoundedRect(ctx, 24, h - 98, w - 48, 70, 20);
  ctx.fillStyle = '#0F1221';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const navItems: { key: PhoneScreenMode; label: string }[] = [
    { key: 'lobby', label: 'LOBBY' },
    { key: 'room', label: 'ROOM' },
    { key: 'schedule', label: 'MATCHES' },
    { key: 'leaderboard', label: 'RANKS' },
  ];

  navItems.forEach((item, idx) => {
    const cx = 24 + ((w - 48) / 4) * (idx + 0.5);
    const active = item.key === mode;
    ctx.fillStyle = active ? '#22D3EE' : '#64748B';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, cx, h - 58);

    if (active) {
      drawRoundedRect(ctx, cx - 22, h - 46, 44, 3, 2);
      ctx.fillStyle = '#7C3AED';
      ctx.fill();
    }
  });
  ctx.textAlign = 'left';
}

export function createPhoneScreenTexture(
  mode: PhoneScreenMode,
  maxAnisotropy: number
): { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  renderPhoneScreenCanvas(canvas, mode);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;

  return { canvas, texture };
}
