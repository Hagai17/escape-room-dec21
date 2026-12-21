// Close-up views for The Tide Vault: the keypad lock with its four-digit display,
// the three symbol dials under their stained-glass clue, the torn note, the tide
// chart, and the dawn escape panel with your time, hints and keeper's grade.
import { DIAL_SOLUTION, FIELD, FONT, FONT_UI, HUD_H, PALETTE as P, TRAY_Y } from './config.js';
import { escapeGrade, formatClock } from './state.js';
import { drawItemIcon, drawSymbol, rr } from './room-art.js';

export const CLOSE_BUTTON = { x: 1058, y: 84, w: 132, h: 40 };
export const PLAY_AGAIN_BUTTON = { x: 866, y: 500, w: 220, h: 52 };
export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
export const keypadKeyRect = (i) => ({ x: 548 + (i % 3) * 92, y: 318 + Math.floor(i / 3) * 69, w: 80, h: 59 });
export const dialButtonRect = (dial, dir) => ({ x: 430 + dial * 170, y: dir < 0 ? 252 : 452, w: 120, h: 44 });

function label(ctx, s, x, y, size, color, align = 'center', font = FONT, weight = 'bold') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function dim(ctx) {
  ctx.fillStyle = 'rgba(6,12,16,0.68)';
  ctx.fillRect(0, HUD_H, FIELD.width, TRAY_Y - HUD_H);
}
function panel(ctx, x, y, w, h) {
  rr(ctx, x + 8, y + 10, w, h, 20); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2c454f'); g.addColorStop(1, '#1a2c35');
  rr(ctx, x, y, w, h, 20); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
}
function closeButton(ctx, state, text2 = '✕ Back to room') {
  const r = CLOSE_BUTTON;
  rr(ctx, r.x, r.y, r.w + 34, r.h, 10);
  ctx.fillStyle = state.hoverId === 'close' ? '#3a5f6d' : '#243945'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, text2, r.x + (r.w + 34) / 2, r.y + r.h / 2 + 1, 16, P.cream, 'center', FONT_UI);
}

export function drawKeypadCloseup(ctx, state) {
  dim(ctx);
  // The torn note pinned beside the panel, if you carry it: the clue travels with you
  if (state.inventory.includes('tornNote')) {
    ctx.save(); ctx.translate(268, 330); ctx.rotate(-0.045);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-122, -152, 252, 316);
    ctx.fillStyle = P.paper; ctx.fillRect(-128, -160, 252, 316);
    label(ctx, 'TORN NOTE', 0, -126, 17, '#6b5a35');
    label(ctx, '"…the clock stopped', 0, -78, 21, '#3a2c1c', 'center', FONT, 'italic');
    label(ctx, 'when the tide turned.', 0, -44, 21, '#3a2c1c', 'center', FONT, 'italic');
    label(ctx, 'Four digits keep', 0, 6, 21, '#3a2c1c', 'center', FONT, 'italic');
    label(ctx, 'the door honest:', 0, 40, 21, '#3a2c1c', 'center', FONT, 'italic');
    label(ctx, 'the hour it stopped,', 0, 90, 21, '#3a2c1c', 'center', FONT, 'italic');
    label(ctx, 'then the minute."', 0, 124, 21, '#3a2c1c', 'center', FONT, 'italic');
    ctx.restore();
  }
  panel(ctx, 500, 92, 360, 512);
  label(ctx, '🔢 KEYPAD LOCK', 680, 128, 27, P.brassBright);
  label(ctx, 'Lock 1 of 3 · the fuse hums softly', 680, 156, 15, P.muted, 'center', FONT, 'italic');
  // Display with shake on a wrong code
  const shake = state.keypadShake > 0 ? Math.sin(state.keypadShake * 40) * 7 * state.keypadShake : 0;
  rr(ctx, 548 + shake, 186, 264, 76, 12);
  ctx.fillStyle = state.locks.keypad ? '#bfe8c8' : '#cfe8d2'; ctx.fill();
  ctx.strokeStyle = '#0f1c23'; ctx.lineWidth = 4; ctx.stroke();
  const shown = state.locks.keypad ? 'OPEN' : (state.keypadEntry.padEnd(4, '·').split('').join(' '));
  label(ctx, shown, 680 + shake, 226, 44, '#1d4a2a', 'center', FONT_UI);
  label(ctx, state.locks.keypad ? 'the bolt is back' : 'enter four digits', 680, 286, 15, P.muted, 'center', FONT, 'italic');
  KEYPAD_KEYS.forEach((key, i) => {
    const r = keypadKeyRect(i);
    rr(ctx, r.x, r.y + 8, r.w, r.h, 12); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = key === 'E' ? '#406e48' : key === 'C' ? '#7a4038' : state.hoverId === 'key:' + key ? '#f4ead2' : '#e8dfc8';
    ctx.fill();
    ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 2.5; ctx.stroke();
    label(ctx, key === 'E' ? 'ENTER' : key === 'C' ? 'CLEAR' : key,
      r.x + r.w / 2, r.y + r.h / 2 + 1, key.length === 1 && key !== 'C' && key !== 'E' ? 30 : 17,
      key === 'E' || key === 'C' ? P.cream : '#2c2416', 'center', FONT_UI);
  });
  // Mini clock reminder on the right: the clue in plain sight, echoed
  ctx.save(); ctx.translate(1010, 330);
  ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.fillStyle = P.woodDark; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fillStyle = P.paper; ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    label(ctx, ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'][i],
      Math.sin(a) * 64, -Math.cos(a) * 64, 17, '#3a2c1c');
  }
  const hourA = (7.7 / 12) * Math.PI * 2, minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#22303a'; ctx.lineCap = 'round';
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hourA) * 40, -Math.cos(hourA) * 40); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(minA) * 62, -Math.cos(minA) * 62); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fillStyle = P.brass; ctx.fill();
  label(ctx, 'the stopped clock', 0, 122, 16, P.cream, 'center', FONT, 'italic');
  ctx.restore();
  closeButton(ctx, state);
}

export function drawDialCloseup(ctx, state) {
  dim(ctx);
  panel(ctx, 330, 92, 620, 512);
  label(ctx, '🧭 SYMBOL DIALS', 640, 128, 27, P.brassBright);
  label(ctx, 'Lock 2 of 3 · click ▲ ▼ (or the dial) to turn each ring', 640, 156, 15, P.muted, 'center', FONT, 'italic');
  // The stained-glass clue, repeated as a strip so the chain of reasoning is visible
  label(ctx, 'stained glass, left to right:', 640, 196, 15, P.muted, 'center', FONT, 'italic');
  DIAL_SOLUTION.forEach((sym, i) => {
    const x = 556 + i * 84;
    rr(ctx, x - 30, 212, 60, 34, 7);
    ctx.fillStyle = ['#33526e', '#2e6b6b', '#6b5a2e'][i]; ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; ctx.stroke();
    drawSymbol(ctx, sym, x, 229, 12, P.brassBright);
  });
  state.dials.forEach((sym, i) => {
    const cx = 490 + i * 170, cy = 396;
    const right = sym === DIAL_SOLUTION[i];
    for (const dir of [-1, 1]) {
      const r = dialButtonRect(i, dir);
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fillStyle = state.hoverId === `dial:${i}:${dir}` ? '#3a5f6d' : '#243945'; ctx.fill();
      ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
      label(ctx, dir < 0 ? '▲' : '▼', r.x + r.w / 2, r.y + r.h / 2 + 1, 20, P.brassBright, 'center', FONT_UI);
    }
    ctx.beginPath(); ctx.arc(cx, cy, 72, 0, Math.PI * 2); ctx.fillStyle = '#0f1c23'; ctx.fill();
    ctx.strokeStyle = state.locks.dials ? P.good : right ? '#9fc98f' : P.brass; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(201,164,92,0.45)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.stroke();
    for (let t = 0; t < 6; t++) {
      const a = (t * Math.PI) / 3 - Math.PI / 2 + state.dialSpin[i] * 0.6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(236,210,138,0.8)'; ctx.fill();
    }
    // Pointer notch at the top
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 84); ctx.lineTo(cx + 10, cy - 84); ctx.lineTo(cx, cy - 68);
    ctx.closePath(); ctx.fillStyle = P.brassBright; ctx.fill();
    drawSymbol(ctx, sym, cx, cy, 38, state.locks.dials || right ? P.good : P.brassBright);
    label(ctx, sym.toUpperCase(), cx, cy + 52, 14, right ? P.good : P.muted, 'center', FONT_UI);
  });
  label(ctx, state.locks.dials ? 'Moon, wave, star — the bolt slides home.' : 'The ring checks itself after every turn.',
    640, 578, 16, state.locks.dials ? P.good : P.muted, 'center', FONT, 'italic');
  closeButton(ctx, state);
}

export function drawNoteCloseup(ctx, state) {
  dim(ctx);
  ctx.save(); ctx.translate(640, 350); ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-212, -222, 440, 470);
  ctx.fillStyle = P.paper; ctx.fillRect(-220, -230, 440, 470);
  ctx.strokeStyle = '#c9b078'; ctx.lineWidth = 3; ctx.strokeRect(-204, -214, 408, 438);
  label(ctx, '— torn from the keeper\u2019s log —', 0, -176, 16, '#8a7a55', 'center', FONT, 'italic');
  const lines = [
    '"…the clock stopped', 'when the tide turned.', '',
    'Four digits keep', 'the door honest:', 'the hour it stopped,',
    'then the minute.', '',
    'The glass above the sea', 'remembers the order', 'of the three rings.', '',
    'Oil the brass before', 'you ask it to turn."',
  ];
  lines.forEach((s, i) => label(ctx, s, 0, -128 + i * 29, 22, '#3a2c1c', 'center', FONT, 'italic'));
  ctx.restore();
  closeButton(ctx, state);
}

export function drawChartCloseup(ctx, state) {
  dim(ctx);
  panel(ctx, 360, 92, 560, 512);
  label(ctx, '🌊 TIDE TABLE — HARBOUR LIGHT', 640, 132, 24, P.brassBright);
  const x = 420, y = 190, w = 440, h = 300;
  ctx.fillStyle = P.paper; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = P.wood; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  for (let i = 0; i <= 6; i++) {
    ctx.strokeStyle = 'rgba(90,70,40,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y + (i * h) / 6); ctx.lineTo(x + w, y + (i * h) / 6); ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const px = x + (i * w) / 60;
    const py = y + h * 0.52 - Math.sin((i / 60) * Math.PI * 2.2) * h * 0.34;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.strokeStyle = P.sea; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w * 0.575, y + h * 0.2, 9, 0, Math.PI * 2); ctx.fillStyle = '#a33b32'; ctx.fill();
  label(ctx, '7:42 — high water, clock stopped', x + w * 0.575, y + h * 0.2 - 34, 19, '#a33b32');
  ['00', '04', '08', '12', '16', '20', '24'].forEach((s, i) =>
    label(ctx, s, x + (i * w) / 6, y + h + 24, 15, P.muted, 'center', FONT_UI));
  label(ctx, 'The keeper marked one minute in red and never explained it. He did not need to.',
    640, 560, 16.5, P.cream, 'center', FONT, 'italic');
  closeButton(ctx, state);
}

export function drawEscapePanel(ctx, state) {
  // Dawn wash over the room, door already swung wide behind the panel
  const g = ctx.createLinearGradient(0, HUD_H, FIELD.width, TRAY_Y);
  g.addColorStop(0, 'rgba(255,214,138,0.10)'); g.addColorStop(1, 'rgba(242,166,94,0.22)');
  ctx.fillStyle = g; ctx.fillRect(0, HUD_H, FIELD.width, TRAY_Y - HUD_H);
  panel(ctx, 806, 120, 400, 452);
  label(ctx, '🌅 YOU ESCAPED', 1006, 168, 34, P.brassBright);
  label(ctx, 'The Tide Vault sighs open onto the dawn.', 1006, 202, 16, P.cream, 'center', FONT, 'italic');
  label(ctx, 'All three locks: keypad · dials · padlock', 1006, 228, 14.5, P.muted, 'center', FONT_UI);
  const rows = [
    ['Escape time', formatClock(state.elapsed)],
    ['Hints used', String(state.hintsUsed)],
    ['Clicks', String(state.clicks)],
    ['Grade', escapeGrade(state)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 278 + i * 46;
    label(ctx, k, 852, y, 17, P.muted, 'left', FONT_UI);
    label(ctx, v, 1160, y, i === 3 ? 18 : 21, i === 3 ? P.good : P.cream, 'right', FONT_UI);
    ctx.strokeStyle = 'rgba(201,164,92,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(852, y + 22); ctx.lineTo(1160, y + 22); ctx.stroke();
  });
  // What you carried out
  label(ctx, 'carried out:', 852, 470, 14, P.muted, 'left', FONT, 'italic');
  state.inventory.slice(0, 4).forEach((id, i) => drawItemIcon(ctx, id, 980 + i * 52, 470, 24));
  const r = PLAY_AGAIN_BUTTON;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = state.hoverId === 'again' ? '#4c8a58' : '#406e48'; ctx.fill();
  ctx.strokeStyle = P.good; ctx.lineWidth = 2.5; ctx.stroke();
  label(ctx, '↺ Play again', r.x + r.w / 2, r.y + r.h / 2 + 1, 20, '#eaf6ea', 'center', FONT_UI);
  void FIELD;
}
