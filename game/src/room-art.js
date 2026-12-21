// Painting The Tide Vault: one room in a single frame, drawn entirely with canvas
// shapes — storm window with stained glass, stopped clock, bookshelf, desk and oil
// lamp, wall vent, plant pot, rug, sleeping cat, and the iron vault door carrying
// all three locks (symbol dials, chained brass padlock, keypad panel beside it).
import { CLOCK_TIME, FIELD, FONT, FONT_UI, HUD_H, PALETTE as P, ROOM, TRAY_Y } from './config.js';

/** Clickable regions, shared by input (hit-testing) and the hover highlight. */
export const HOTSPOTS = [
  { id: 'plant',   label: 'Plant pot',        x: 92,  y: 356, w: 118, h: 196 },
  { id: 'vent',    label: 'Wall vent',        x: 58,  y: 236, w: 116, h: 92 },
  { id: 'books',   label: 'Bookshelf',        x: 238, y: 150, w: 158, h: 352 },
  { id: 'clock',   label: 'Stopped clock',    x: 412, y: 104, w: 120, h: 150 },
  { id: 'chart',   label: 'Tide chart',       x: 406, y: 268, w: 108, h: 136 },
  { id: 'dials',   label: 'Symbol dials',     x: 556, y: 182, w: 168, h: 72 },
  { id: 'wheel',   label: 'Door wheel',       x: 586, y: 276, w: 108, h: 108 },
  { id: 'padlock', label: 'Brass padlock',    x: 596, y: 386, w: 92,  h: 76 },
  { id: 'door',    label: 'Vault door',       x: 548, y: 118, w: 184, h: 404 },
  { id: 'keypadPanel', label: 'Keypad lock',  x: 744, y: 288, w: 62,  h: 104 },
  { id: 'painting', label: 'Crooked painting', x: 766, y: 124, w: 124, h: 158 },
  { id: 'window',  label: 'Storm window',     x: 910, y: 100, w: 142, h: 252 },
  { id: 'globe',   label: 'Globe',            x: 806, y: 318, w: 88,  h: 96 },
  { id: 'teapot',  label: 'Cold teapot',      x: 916, y: 368, w: 74,  h: 52 },
  { id: 'lamp',    label: 'Oil lamp',         x: 992, y: 286, w: 76,  h: 128 },
  { id: 'drawer',  label: 'Desk drawer',      x: 812, y: 446, w: 168, h: 66 },
  { id: 'cat',     label: "Keeper's cat",     x: 238, y: 552, w: 114, h: 66 },
  { id: 'rug',     label: 'Rug',              x: 428, y: 542, w: 400, h: 96 },
];
export const hotspotById = (id) => HOTSPOTS.find((h) => h.id === id);

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function text(ctx, s, x, y, size, color, align = 'center', font = FONT, weight = 'bold') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
/** Deterministic pseudo-random from an index, so rain and book colours never flicker. */
const det = (i, salt = 0) => { const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); };

/** The six dial symbols, also used on the stained glass and the gilded book spines. */
export function drawSymbol(ctx, symbol, x, y, r, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, r * 0.14); ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.82, Math.PI * 0.32, Math.PI * 1.68); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.42, y, r * 0.66, Math.PI * 1.55, Math.PI * 0.45, true); ctx.stroke();
  } else if (symbol === 'wave') {
    for (const dy of [-0.34, 0.3]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (2 * r * i) / 24;
        const py = y + dy * r + Math.sin((i / 24) * Math.PI * 2) * r * 0.22;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r * 0.92;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'anchor') {
    line(ctx, x, y - r * 0.8, x, y + r * 0.75, color, r * 0.16);
    line(ctx, x - r * 0.55, y - r * 0.35, x + r * 0.55, y - r * 0.35, color, r * 0.16);
    ctx.beginPath(); ctx.arc(x, y + r * 0.05, r * 0.72, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    circle(ctx, x, y - r * 0.88, r * 0.16, color);
  } else if (symbol === 'key') {
    ctx.beginPath(); ctx.arc(x - r * 0.45, y, r * 0.42, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x - r * 0.05, y, x + r * 0.9, y, color, r * 0.16);
    line(ctx, x + r * 0.6, y, x + r * 0.6, y + r * 0.42, color, r * 0.16);
    line(ctx, x + r * 0.9, y, x + r * 0.9, y + r * 0.55, color, r * 0.16);
  } else { // shell
    ctx.beginPath(); ctx.arc(x, y + r * 0.55, r * 0.85, Math.PI, 0); ctx.closePath(); ctx.stroke();
    for (let i = -2; i <= 2; i++) line(ctx, x, y + r * 0.55, x + i * r * 0.38, y - r * 0.28 + Math.abs(i) * r * 0.1, color, r * 0.11);
  }
  ctx.restore();
}

/** Small inventory icons, drawn in the tray and on the escape screen. */
export function drawItemIcon(ctx, id, x, y, s = 30) {
  ctx.save(); ctx.translate(x, y);
  if (id === 'tinyKey' || id === 'brassKey') {
    const c = id === 'brassKey' ? P.brassBright : '#cfd8dc';
    drawSymbol(ctx, 'key', 0, 0, s * 0.62, c);
  } else if (id === 'screwdriver') {
    line(ctx, -s * 0.55, s * 0.55, s * 0.15, -s * 0.15, '#cfd8dc', 5);
    line(ctx, s * 0.1, -s * 0.1, s * 0.55, -s * 0.55, '#a33b32', 11);
  } else if (id === 'tornNote') {
    poly(ctx, [[-s * 0.45, -s * 0.6], [s * 0.45, -s * 0.6], [s * 0.45, s * 0.35], [s * 0.15, s * 0.6], [-s * 0.15, s * 0.35], [-s * 0.45, s * 0.6]], P.paper);
    for (let i = 0; i < 3; i++) line(ctx, -s * 0.3, -s * 0.32 + i * s * 0.28, s * 0.3, -s * 0.32 + i * s * 0.28, '#8a7a55', 2.5);
  } else if (id === 'fuse') {
    rr(ctx, -s * 0.55, -s * 0.22, s * 1.1, s * 0.44, 6); ctx.fillStyle = 'rgba(190,225,235,0.85)'; ctx.fill();
    line(ctx, -s * 0.4, 0, s * 0.4, 0, '#e08a3c', 3);
    ctx.fillStyle = P.brass; ctx.fillRect(-s * 0.62, -s * 0.22, s * 0.14, s * 0.44); ctx.fillRect(s * 0.48, -s * 0.22, s * 0.14, s * 0.44);
  } else if (id === 'oilCan') {
    poly(ctx, [[-s * 0.42, s * 0.6], [-s * 0.42, -s * 0.05], [s * 0.05, -s * 0.5], [s * 0.42, -s * 0.05], [s * 0.42, s * 0.6]], '#7d8b96');
    line(ctx, s * 0.05, -s * 0.5, s * 0.62, -s * 0.78, P.brassBright, 4);
    circle(ctx, 0, s * 0.28, s * 0.17, P.brassBright);
  }
  ctx.restore();
}

function drawShell(ctx, state) {
  // Back wall with vertical panelling, side walls in perspective, plank floor.
  const g = ctx.createLinearGradient(0, HUD_H, 0, ROOM.floorY);
  g.addColorStop(0, P.wallLight); g.addColorStop(0.55, P.wall); g.addColorStop(1, P.wallDark);
  ctx.fillStyle = g; ctx.fillRect(ROOM.backL, HUD_H, ROOM.backR - ROOM.backL, ROOM.floorY - HUD_H);
  for (let x = ROOM.backL + 42; x < ROOM.backR; x += 84) line(ctx, x, HUD_H, x, ROOM.floorY, 'rgba(0,0,0,0.13)', 2);
  poly(ctx, [[0, HUD_H], [ROOM.backL, HUD_H], [ROOM.backL, ROOM.floorY], [0, TRAY_Y]], '#24414d');
  poly(ctx, [[ROOM.backR, HUD_H], [FIELD.width, HUD_H], [FIELD.width, TRAY_Y], [ROOM.backR, ROOM.floorY]], '#1f3944');
  // Wainscot rails
  poly(ctx, [[0, 470], [ROOM.backL, 438], [ROOM.backL, ROOM.floorY], [0, TRAY_Y]], P.wainscot);
  poly(ctx, [[ROOM.backR, 438], [FIELD.width, 470], [FIELD.width, TRAY_Y], [ROOM.backR, ROOM.floorY]], '#132a33');
  ctx.fillStyle = P.wainscot; ctx.fillRect(ROOM.backL, 438, ROOM.backR - ROOM.backL, ROOM.floorY - 438);
  line(ctx, ROOM.backL, 438, ROOM.backR, 438, P.brass, 3);
  // Ceiling beams
  for (const x of [300, 640, 980]) { ctx.fillStyle = P.woodDark; ctx.fillRect(x - 14, HUD_H, 28, 20); }
  ctx.fillStyle = P.woodDark; ctx.fillRect(ROOM.backL, HUD_H, ROOM.backR - ROOM.backL, 14);
  // Floor planks fanning out
  poly(ctx, [[0, TRAY_Y], [ROOM.backL, ROOM.floorY], [ROOM.backR, ROOM.floorY], [FIELD.width, TRAY_Y]], P.floor);
  for (let i = 0; i <= 12; i++) {
    const bx = ROOM.backL + (i * (ROOM.backR - ROOM.backL)) / 12;
    const fx = (i * FIELD.width) / 12;
    line(ctx, bx, ROOM.floorY, fx, TRAY_Y, 'rgba(0,0,0,0.28)', 2);
  }
  for (const [y, a] of [[548, 0.16], [580, 0.2], [614, 0.24]]) line(ctx, 0, y + 22, FIELD.width, y + 22, `rgba(0,0,0,${a})`, 2);
  // Rug with a diamond border
  poly(ctx, [[452, 546], [828, 546], [884, 636], [396, 636]], P.rug);
  poly(ctx, [[470, 554], [810, 554], [856, 628], [424, 628]], '#8a3840');
  ctx.strokeStyle = P.rugTrim; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(452, 546); ctx.lineTo(828, 546); ctx.lineTo(884, 636); ctx.lineTo(396, 636); ctx.closePath(); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const x = 500 + i * 48, y = 592;
    poly(ctx, [[x, y - 15], [x + 17, y], [x, y + 15], [x - 17, y]], i % 2 ? P.rugTrim : '#5e7d84');
  }
  void state;
}

const BOOK_COLORS = ['#7a2e35', '#2e5a6b', '#c9a45c', '#44583a', '#5b3a63', '#a35a2e', '#31556e', '#8a3840'];
function drawBookshelf(ctx, state) {
  const { x, y, w, h } = hotspotById('books');
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 8, y + 10, w, h);
  ctx.fillStyle = P.woodDark; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#3a2718'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  const shelfYs = [y + 86, y + 172, y + 258, y + h - 8];
  let bookIndex = 0;
  for (let s = 0; s < 4; s++) {
    const top = s === 0 ? y + 12 : shelfYs[s - 1] + 6;
    let bx = x + 14;
    while (bx < x + w - 26) {
      const bw = 13 + det(bookIndex, 1) * 10, bh = 58 + det(bookIndex, 2) * 16;
      const gilded = s === 1 && bookIndex % 9 === 4; // three symbol spines on the second shelf
      ctx.fillStyle = gilded ? '#274b57' : BOOK_COLORS[bookIndex % BOOK_COLORS.length];
      ctx.fillRect(bx, shelfYs[s] - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,235,190,0.75)';
      ctx.fillRect(bx + 2, shelfYs[s] - bh + 7, bw - 4, 2.5);
      ctx.fillRect(bx + 2, shelfYs[s] - 12, bw - 4, 2.5);
      if (gilded) drawSymbol(ctx, ['moon', 'wave', 'star'][Math.floor(bookIndex / 9) % 3], bx + bw / 2, shelfYs[s] - bh / 2, 7, P.brassBright);
      bx += bw + 2.5; bookIndex++;
    }
    ctx.fillStyle = P.wood; ctx.fillRect(x + 6, shelfYs[s], w - 12, 7);
  }
  // A brass telescope on a tripod and a jar of shells on top
  line(ctx, x + 52, y - 18, x + 38, y + 2, P.woodDark, 4);
  line(ctx, x + 52, y - 18, x + 66, y + 2, P.woodDark, 4);
  line(ctx, x + 18, y - 6, x + 78, y - 34, '#8a6a34', 13);
  line(ctx, x + 62, y - 27, x + 96, y - 42, P.brass, 10);
  line(ctx, x + 90, y - 40, x + 104, y - 46, P.brassBright, 13);
  circle(ctx, x + 16, y - 5, 6, '#5e4630');
  circle(ctx, x + 132, y - 16, 15, 'rgba(200,225,230,0.5)');
  drawSymbol(ctx, 'shell', x + 132, y - 16, 9, P.cream);
  void state;
}

function drawClock(ctx) {
  const cx = 472, cy = 166, r = 56;
  circle(ctx, cx + 4, cy + 6, r + 6, 'rgba(0,0,0,0.35)');
  circle(ctx, cx, cy, r + 6, P.woodDark);
  circle(ctx, cx, cy, r, P.paper);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * (r - 15), cy + Math.sin(a) * (r - 15), n.length > 2 ? 11 : 13, '#3a2c1c');
  });
  const hourA = ((CLOCK_TIME.hour % 12) + CLOCK_TIME.minute / 60) * (Math.PI / 6) - Math.PI / 2;
  const minA = CLOCK_TIME.minute * (Math.PI / 30) - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 27, cy + Math.sin(hourA) * 27, '#22303a', 6);
  line(ctx, cx, cy, cx + Math.cos(minA) * 41, cy + Math.sin(minA) * 41, '#22303a', 4);
  circle(ctx, cx, cy, 5, P.brass);
  // Pendulum case below, frozen mid-swing
  ctx.fillStyle = P.woodDark; ctx.fillRect(cx - 17, cy + r + 4, 34, 30);
  line(ctx, cx, cy + r + 6, cx + 9, cy + r + 26, P.brass, 3);
  circle(ctx, cx + 10, cy + r + 27, 7, P.brassBright);
}

function drawTideChart(ctx) {
  const { x, y, w, h } = hotspotById('chart');
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 5, y + 6, w, h);
  ctx.fillStyle = P.paper; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = P.wood; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  text(ctx, 'TIDE TABLE', x + w / 2, y + 16, 13, '#4a3820');
  // The tide curve, cresting where the clock stopped
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = x + 10 + (i * (w - 20)) / 40;
    const py = y + 78 - Math.sin((i / 40) * Math.PI * 2.2) * 30;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.strokeStyle = P.sea; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 4; i++) line(ctx, x + 10, y + 44 + i * 22, x + w - 10, y + 44 + i * 22, 'rgba(90,70,40,0.35)', 1);
  circle(ctx, x + 62, y + 50, 5, '#a33b32');
  text(ctx, '7:42', x + 62, y + 34, 13, '#a33b32');
  for (let i = 0; i < 4; i++) drawSymbol(ctx, 'moon', x + 22 + i * 22, y + h - 16, 7, '#6b5a35');
  text(ctx, 'high water', x + w / 2, y + h - 34, 11, '#6b5a35', 'center', FONT, 'italic');
}

function drawWindow(ctx, state) {
  const x = 914, y = 104, w = 134, h = 248;
  // Arched frame
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 44); ctx.quadraticCurveTo(x + w / 2, y - 26, x + w, y + 44);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#16283e'); sky.addColorStop(0.6, '#1d3d52'); sky.addColorStop(1, P.sea);
  ctx.fillStyle = sky; ctx.fill();
  ctx.save(); ctx.clip();
  circle(ctx, x + 96, y + 74, 19, P.moon);
  circle(ctx, x + 88, y + 68, 16, '#16283e');
  for (let i = 0; i < 26; i++) circle(ctx, x + det(i, 7) * w, y + 40 + det(i, 8) * 120, 1.4, 'rgba(255,255,255,0.8)');
  // Lighthouse on the rocks, beam sweeping the storm
  poly(ctx, [[x + 8, y + h], [x + 30, y + 168], [x + 46, y + h]], '#101c26');
  ctx.fillStyle = '#d8d2c2'; ctx.fillRect(x + 24, y + 128, 13, 46);
  ctx.fillStyle = '#a33b32'; ctx.fillRect(x + 24, y + 140, 13, 9); ctx.fillRect(x + 24, y + 158, 13, 9);
  circle(ctx, x + 30, y + 122, 6, P.lampGlow);
  poly(ctx, [[x + 34, y + 118], [x + w, y + 84], [x + w, y + 150], [x + 34, y + 128]], 'rgba(255,225,150,0.20)');
  // Sea
  for (let r2 = 0; r2 < 4; r2++) {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const px = x + (i * w) / 30;
      const py = y + 212 + r2 * 11 + Math.sin(i * 0.9 + r2 * 2 + state.rainPhase * 2) * 3;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(190,225,235,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Rain
  ctx.strokeStyle = 'rgba(200,225,240,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 42; i++) {
    const rx = x + ((det(i, 3) * w + state.rainPhase * 60) % w);
    const ry = y + 30 + ((det(i, 4) * h + state.rainPhase * 190) % (h - 40));
    line(ctx, rx, ry, rx - 5, ry + 15, 'rgba(200,225,240,0.45)', 1.6);
  }
  ctx.restore();
  // Stained-glass panes across the arch: moon, wave, star — the dial clue in plain sight
  const paneColors = ['#33526e', '#2e6b6b', '#6b5a2e'];
  ['moon', 'wave', 'star'].forEach((sym, i) => {
    const px = x + 8 + i * 42, py = y + 8;
    rr(ctx, px, py, 38, 40, 6); ctx.fillStyle = paneColors[i]; ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; ctx.stroke();
    drawSymbol(ctx, sym, px + 19, py + 20, 13, P.brassBright);
  });
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 44); ctx.quadraticCurveTo(x + w / 2, y - 26, x + w, y + 44);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  line(ctx, x + w / 2, y + 52, x + w / 2, y + h, P.woodDark, 5);
  line(ctx, x, y + 168, x + w, y + 168, P.woodDark, 5);
  ctx.fillStyle = P.wood; ctx.fillRect(x - 6, y + h, w + 12, 10);
}

function drawPainting(ctx, state) {
  const cx = 828, cy = 202;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(state.found.paintingMoved ? 0.02 : -0.055);
  if (state.found.paintingMoved) { // pencilled arrow revealed on the wall, pointing at the clock
    ctx.restore();
    line(ctx, cx - 66, cy - 88, cx - 118, cy - 88, 'rgba(240,230,200,0.85)', 3);
    line(ctx, cx - 118, cy - 88, cx - 104, cy - 96, 'rgba(240,230,200,0.85)', 3);
    line(ctx, cx - 118, cy - 88, cx - 104, cy - 80, 'rgba(240,230,200,0.85)', 3);
    text(ctx, 'the keeper points', cx - 30, cy - 88, 13, 'rgba(240,230,200,0.85)', 'center', FONT, 'italic');
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.02);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-56, -70, 118, 148);
  ctx.fillStyle = '#8a6a34'; ctx.fillRect(-59, -74, 118, 148);
  const g = ctx.createLinearGradient(0, -66, 0, 66);
  g.addColorStop(0, '#274b63'); g.addColorStop(1, '#17303f');
  ctx.fillStyle = g; ctx.fillRect(-51, -66, 102, 132);
  circle(ctx, 30, -42, 13, P.moon);
  poly(ctx, [[-51, 66], [-14, 6], [16, 66]], '#101c26');
  ctx.fillStyle = '#d8d2c2'; ctx.fillRect(-16, -34, 12, 44);
  ctx.fillStyle = '#a33b32'; ctx.fillRect(-16, -22, 12, 8); ctx.fillRect(-16, -6, 12, 8);
  circle(ctx, -10, -40, 5, P.lampGlow);
  poly(ctx, [[-6, -42], [51, -58], [51, -24], [-6, -36]], 'rgba(255,225,150,0.28)');
  for (let i = 0; i < 3; i++) drawSymbol(ctx, 'wave', -28 + i * 30, 46 + (i % 2) * 10, 12, 'rgba(190,225,235,0.8)');
  ctx.restore();
}

function drawVentAndPlant(ctx, state) {
  const v = hotspotById('vent');
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(v.x + 5, v.y + 6, v.w, v.h);
  if (state.found.ventOpen) {
    ctx.fillStyle = '#54656f'; ctx.fillRect(v.x - 4, v.y - 4, v.w + 8, v.h + 8);
    ctx.fillStyle = '#0c1418'; ctx.fillRect(v.x + 4, v.y + 4, v.w - 8, v.h - 8);
    for (let i = 0; i < 4; i++) line(ctx, v.x + 10, v.y + 18 + i * 18, v.x + v.w - 10, v.y + 18 + i * 18, 'rgba(125,139,150,0.35)', 5);
    for (const [sx, sy] of [[v.x + 2, v.y + 2], [v.x + v.w - 2, v.y + 2], [v.x + 2, v.y + v.h - 2], [v.x + v.w - 2, v.y + v.h - 2]])
      circle(ctx, sx, sy, 4, P.brass);
    if (!state.found.ventLooted) {
      drawItemIcon(ctx, 'fuse', v.x + 30, v.y + 46, 26);
      drawItemIcon(ctx, 'brassKey', v.x + 66, v.y + 46, 26);
      drawItemIcon(ctx, 'oilCan', v.x + 96, v.y + 48, 24);
    }
    // Cover leaning against the wall below
    ctx.save(); ctx.translate(v.x + 18, v.y + v.h + 26); ctx.rotate(0.16);
    ctx.fillStyle = '#4a5a63'; ctx.fillRect(-34, -8, 76, 52);
    for (let i = 0; i < 4; i++) line(ctx, -26, 2 + i * 11, 34, 2 + i * 11, '#2c383f', 4);
    ctx.restore();
  } else {
    ctx.fillStyle = '#54656f'; ctx.fillRect(v.x, v.y, v.w, v.h);
    ctx.strokeStyle = '#33414a'; ctx.lineWidth = 4; ctx.strokeRect(v.x, v.y, v.w, v.h);
    for (let i = 0; i < 5; i++) {
      line(ctx, v.x + 12, v.y + 16 + i * 15, v.x + v.w - 12, v.y + 16 + i * 15, '#2c383f', 6);
      line(ctx, v.x + 12, v.y + 13 + i * 15, v.x + v.w - 12, v.y + 13 + i * 15, 'rgba(255,255,255,0.18)', 2);
    }
    for (const [sx, sy] of [[v.x + 10, v.y + 10], [v.x + v.w - 10, v.y + 10], [v.x + 10, v.y + v.h - 10], [v.x + v.w - 10, v.y + v.h - 10]]) {
      circle(ctx, sx, sy, 5, P.brass); line(ctx, sx - 3.5, sy, sx + 3.5, sy, '#6b5a2e', 2);
    }
  }
  // Plant: terracotta pot, fern fronds, the tiny key glinting until taken
  const px = 150, py = 512;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(px, py + 42, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24, len = 78 + det(i, 5) * 62;
    const ex = px + Math.cos(a) * len, ey = py - 26 + Math.sin(a) * len * 0.92;
    ctx.beginPath(); ctx.moveTo(px, py - 26);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.5, py - 26 + Math.sin(a) * len * 0.72, ex, ey + 16);
    ctx.strokeStyle = i % 2 ? '#3f7a4a' : '#2f6238'; ctx.lineWidth = 5; ctx.stroke();
    for (let j = 1; j <= 4; j++) {
      const t = j / 5, lx = px + (ex - px) * t, ly = py - 26 + (ey + 16 - (py - 26)) * t;
      line(ctx, lx, ly, lx + (i < 5 ? -13 : 13), ly - 7, '#4c8a58', 3);
    }
  }
  poly(ctx, [[px - 40, py - 28], [px + 40, py - 28], [px + 30, py + 38], [px - 30, py + 38]], '#9a5638');
  ctx.fillStyle = '#b06a44'; ctx.fillRect(px - 45, py - 40, 90, 15);
  ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(px, py - 40, 42, 7, 0, 0, Math.PI * 2); ctx.fill();
  drawSymbol(ctx, 'wave', px, py + 6, 15, 'rgba(244,234,210,0.55)');
  if (!state.found.plantKey) {
    drawItemIcon(ctx, 'tinyKey', px + 26, py - 44, 22);
    circle(ctx, px + 40, py - 56, 3, P.brassBright);
    line(ctx, px + 40, py - 64, px + 40, py - 48, P.brassBright, 2);
    line(ctx, px + 32, py - 56, px + 48, py - 56, P.brassBright, 2);
  }
}

function drawDesk(ctx, state) {
  // Lamp glow first, so it washes the desk and window corner
  const flicker = 1 + Math.sin(state.lampFlicker * 9) * 0.03 + Math.sin(state.lampFlicker * 23) * 0.02;
  const glow = ctx.createRadialGradient(1030, 356, 8, 1030, 356, 300 * flicker);
  glow.addColorStop(0, 'rgba(255,214,138,0.42)'); glow.addColorStop(1, 'rgba(255,214,138,0)');
  ctx.fillStyle = glow; ctx.fillRect(700, 70, 580, 560);
  // Desk body
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(798, 430, 282, 128);
  ctx.fillStyle = P.wood; ctx.fillRect(790, 414, 284, 18);
  ctx.fillStyle = '#5e3f27'; ctx.fillRect(800, 432, 264, 118);
  ctx.fillStyle = P.woodDark; ctx.fillRect(800, 432, 264, 8);
  // Drawer (left) — open shows its contents until looted
  const d = hotspotById('drawer');
  if (state.found.drawerOpen) {
    ctx.fillStyle = '#2c1d10'; ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = '#7a5636'; ctx.fillRect(d.x - 8, d.y + d.h - 16, d.w + 16, 20);
    if (!state.found.drawerLooted) {
      drawItemIcon(ctx, 'screwdriver', d.x + 46, d.y + 30, 30);
      drawItemIcon(ctx, 'tornNote', d.x + 116, d.y + 30, 30);
    } else {
      // Emptied drawer: stacked letters, a stub of sealing wax, one pencil
      ctx.fillStyle = P.paper; ctx.fillRect(d.x + 16, d.y + 14, 62, 30);
      ctx.fillStyle = '#e2d3ac'; ctx.fillRect(d.x + 22, d.y + 9, 62, 30);
      for (let i = 0; i < 3; i++) line(ctx, d.x + 30, d.y + 18 + i * 8, d.x + 74, d.y + 18 + i * 8, '#8a7a55', 2);
      circle(ctx, d.x + 118, d.y + 26, 9, '#a33b32');
      line(ctx, d.x + 104, d.y + 40, d.x + 146, d.y + 30, '#c9a45c', 5);
    }
    circle(ctx, d.x + d.w / 2, d.y + d.h - 6, 7, P.brass);
  } else {
    ctx.fillStyle = '#6e4a2f'; ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = P.woodDark; ctx.lineWidth = 3; ctx.strokeRect(d.x + 6, d.y + 6, d.w - 12, d.h - 12);
    circle(ctx, d.x + d.w / 2, d.y + 24, 8, P.brass);
    circle(ctx, d.x + d.w / 2, d.y + 44, 5, '#2c1d10');
    ctx.fillRect(d.x + d.w / 2 - 2, d.y + 44, 4, 9);
  }
  // Cupboard door (right) with shell carving
  ctx.fillStyle = '#64452b'; ctx.fillRect(992, 446, 62, 96);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 3; ctx.strokeRect(998, 452, 50, 84);
  drawSymbol(ctx, 'shell', 1023, 486, 15, 'rgba(236,210,138,0.7)');
  circle(ctx, 1002, 494, 4.5, P.brass);
  // Papers, inkwell, quill on the desktop
  ctx.save(); ctx.translate(918, 404); ctx.rotate(-0.06);
  ctx.fillStyle = P.paper; ctx.fillRect(-44, -12, 88, 24);
  for (let i = 0; i < 3; i++) line(ctx, -36, -5 + i * 7, 30 - i * 9, -5 + i * 7, '#8a7a55', 2);
  ctx.restore();
  circle(ctx, 972, 408, 8, '#1c2733'); circle(ctx, 972, 405, 4, '#0c141c');
  line(ctx, 976, 402, 1000, 376, P.cream, 3);
  // Globe
  const gx = 850, gy = 356;
  line(ctx, gx, gy + 34, gx, gy + 58, P.woodDark, 6);
  poly(ctx, [[gx - 24, gy + 60], [gx + 24, gy + 60], [gx + 14, gy + 48], [gx - 14, gy + 48]], P.woodDark);
  const gg = ctx.createRadialGradient(gx - 12, gy - 14, 6, gx, gy, 40);
  gg.addColorStop(0, '#7fb3b0'); gg.addColorStop(1, '#2e5a6b');
  circle(ctx, gx, gy, 37, gg);
  ctx.fillStyle = '#c9b078';
  poly(ctx, [[gx - 26, gy - 16], [gx - 4, gy - 26], [gx + 6, gy - 8], [gx - 10, gy + 4], [gx - 28, gy - 2]], '#c9b078');
  poly(ctx, [[gx + 12, gy + 8], [gx + 30, gy + 2], [gx + 26, gy + 22], [gx + 8, gy + 24]], '#b39a5e');
  ctx.strokeStyle = 'rgba(20,40,50,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(gx, gy, 37, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(gx, gy, 15, 37, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(gx, gy, 42, Math.PI * 0.65, Math.PI * 1.5); ctx.stroke();
  // Teapot and cup
  const tx = 950, ty = 396;
  ctx.fillStyle = '#33526e';
  ctx.beginPath(); ctx.ellipse(tx, ty, 27, 19, 0, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[tx + 22, ty - 6], [tx + 42, ty - 16], [tx + 26, ty + 6]], '#33526e');
  ctx.strokeStyle = '#33526e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(tx - 28, ty - 2, 11, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  circle(ctx, tx, ty - 19, 6, P.brass);
  drawSymbol(ctx, 'wave', tx, ty + 1, 11, 'rgba(236,210,138,0.85)');
  ctx.fillStyle = P.paper; ctx.fillRect(896, 402, 22, 13);
  // Oil lamp
  const lx = 1030;
  ctx.fillStyle = P.brass; ctx.fillRect(lx - 20, 404, 40, 10);
  poly(ctx, [[lx - 14, 404], [lx - 8, 376], [lx + 8, 376], [lx + 14, 404]], '#a8843e');
  ctx.fillStyle = 'rgba(255,236,190,0.35)';
  poly(ctx, [[lx - 13, 376], [lx - 9, 318], [lx + 9, 318], [lx + 13, 376]], 'rgba(255,236,190,0.30)');
  const flame = ctx.createRadialGradient(lx, 352, 2, lx, 352, 26);
  flame.addColorStop(0, '#fff6d8'); flame.addColorStop(0.45, P.lampGlow); flame.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.ellipse(lx, 350, 11, 24 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(lx - 13, 376); ctx.lineTo(lx - 9, 318); ctx.lineTo(lx + 9, 318); ctx.lineTo(lx + 13, 376); ctx.stroke();
  // Stack of books by the lamp
  [[996, 398, '#7a2e35'], [1000, 386, '#2e5a6b'], [1004, 375, '#44583a']].forEach(([bx, by, c]) => {
    ctx.fillStyle = c; ctx.fillRect(bx - 66, by, 52, 11);
    ctx.fillStyle = 'rgba(255,235,190,0.8)'; ctx.fillRect(bx - 62, by + 3, 44, 2);
  });
}

function drawCat(ctx, state) {
  const cx = 296, cy = 588, breathe = Math.sin(state.lampFlicker * 1.6) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 24, 56, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d6b78';
  ctx.beginPath(); ctx.ellipse(cx, cy + 6, 50, 24 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, cx - 38, cy - 2 + breathe * 0.4, 19, '#687786');
  poly(ctx, [[cx - 52, cy - 14], [cx - 48, cy - 30], [cx - 38, cy - 17]], '#46525f');
  poly(ctx, [[cx - 34, cy - 17], [cx - 26, cy - 30], [cx - 22, cy - 13]], '#46525f');
  ctx.strokeStyle = '#2c353f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx - 44, cy - 2, 5, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - 30, cy - 2, 5, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  // Tail curled round, stripes
  ctx.strokeStyle = '#687786'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx + 6, cy + 12, 46, Math.PI * 0.05, Math.PI * 0.72); ctx.stroke();
  ctx.strokeStyle = '#2c353f'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(cx - 6 + i * 17, cy + 2, 20 - i * 2, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  }
  text(ctx, 'z', cx - 62, cy - 34 + Math.sin(state.lampFlicker * 2) * 3, 17, 'rgba(244,234,210,0.75)', 'center', FONT, 'italic');
  text(ctx, 'z', cx - 76, cy - 52 + Math.sin(state.lampFlicker * 2 + 1) * 3, 23, 'rgba(244,234,210,0.55)', 'center', FONT, 'italic');
}

function drawDoor(ctx, state) {
  const x = 548, y = 118, w = 184, h = 404, cx = x + w / 2;
  // Stone arch surround
  ctx.fillStyle = '#1a2c35';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + h); ctx.lineTo(x - 22, y + 66);
  ctx.quadraticCurveTo(cx, y - 44, x + w + 22, y + 66); ctx.lineTo(x + w + 22, y + h);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + 60);
  ctx.quadraticCurveTo(cx, y - 22, x, y + 60); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) { // arch stones
    const a = Math.PI * (0.08 + i * 0.14);
    const sx = cx + Math.cos(a + Math.PI) * -1 * 0; void sx;
    const px = x - 12 + i * ((w + 24) / 6), py = y + 34 - Math.sin((i / 6) * Math.PI) * 44;
    ctx.save(); ctx.translate(px, py); ctx.rotate((i - 3) * 0.16);
    ctx.fillStyle = i % 2 ? '#2a404c' : '#243945'; ctx.fillRect(-17, -13, 34, 26);
    ctx.restore();
  }
  // Dawn light spilling out as the door opens
  if (state.doorOpen > 0) {
    // Dawn over the sea beyond the vault: sky, low sun, glitter path, stone steps
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 62);
    ctx.quadraticCurveTo(cx, y - 20, x + w, y + 62); ctx.lineTo(x + w, y + h); ctx.closePath();
    ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#f7c873'); g.addColorStop(0.52, '#f2a65e'); g.addColorStop(0.56, '#3d7a86'); g.addColorStop(1, '#24525e');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    circle(ctx, cx + 18, y + 218, 40, '#fff3cf');
    circle(ctx, cx + 18, y + 218, 54, 'rgba(255,233,176,0.35)');
    for (let i = 0; i < 7; i++) // sun glitter on the water
      line(ctx, cx - 6 + (i % 3) * 16, y + 248 + i * 15, cx + 34 + (i % 2) * 18, y + 248 + i * 15, 'rgba(255,236,190,0.75)', 3.5);
    for (let i = 0; i < 4; i++) drawSymbol(ctx, 'wave', x + 34 + i * 42, y + 286 + (i % 2) * 34, 15, 'rgba(220,240,244,0.65)');
    poly(ctx, [[x, y + h], [x + 44, y + 322], [x + 84, y + h]], '#4a3a30');       // rocks
    poly(ctx, [[x + w, y + h], [x + w - 38, y + 336], [x + w - 74, y + h]], '#3d3028');
    for (let i = 0; i < 3; i++) { // worn steps down to the shore
      ctx.fillStyle = i % 2 ? '#8a7a66' : '#77664f';
      ctx.fillRect(cx - 44 + i * 8, y + h - 40 + i * 14, 96 - i * 16, 13);
    }
    for (const [bx, by] of [[cx - 52, y + 120], [cx - 30, y + 104], [cx + 56, y + 96]]) {
      ctx.strokeStyle = 'rgba(60,44,32,0.8)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(bx - 7, by, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx + 7, by, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
    ctx.restore();
  }
  // The iron door itself, swinging on its left hinge as doorOpen grows
  const swing = state.doorOpen * 0.78;
  ctx.save();
  ctx.translate(x, 0); ctx.transform(1 - swing, 0, 0, 1, 0, 0); ctx.translate(-x, 0);
  const dg = ctx.createLinearGradient(x, y, x + w, y + h);
  dg.addColorStop(0, '#3d5a63'); dg.addColorStop(0.5, '#2c454f'); dg.addColorStop(1, '#21363f');
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 62);
  ctx.quadraticCurveTo(cx, y - 20, x + w, y + 62); ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.fillStyle = dg; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
  // Riveted panels
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 18, y + 128, w - 36, 118);
  ctx.strokeRect(x + 18, y + 262, w - 36, 118);
  for (let i = 0; i < 9; i++) {
    circle(ctx, x + 14, y + 84 + i * 40, 4.5, P.brass);
    circle(ctx, x + w - 14, y + 84 + i * 40, 4.5, P.brass);
  }
  // Porthole with the storm outside
  circle(ctx, cx, y + 52, 25, '#16283e');
  ctx.strokeStyle = P.brass; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, y + 52, 25, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, cx + 10, y + 42, 7, P.moon);
  drawSymbol(ctx, 'wave', cx, y + 62, 14, 'rgba(190,225,235,0.9)');
  // Lock status lamps over the dials
  const lamps = [['KEYPAD', state.locks.keypad], ['DIALS', state.locks.dials], ['PADLOCK', state.locks.padlock]];
  lamps.forEach(([label, open], i) => {
    const lx = cx - 56 + i * 56;
    circle(ctx, lx, y + 104, 8, open ? P.good : '#c0503f');
    circle(ctx, lx - 2.5, y + 101, 2.6, 'rgba(255,255,255,0.75)');
    text(ctx, label, lx, y + 122, 9.5, P.cream, 'center', FONT_UI);
  });
  // The three symbol dials in their brass ring plate
  rr(ctx, x + 14, y + 134, w - 28, 64, 12); ctx.fillStyle = '#1c2e36'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; ctx.stroke();
  state.dials.forEach((sym, i) => {
    const dx = cx - 52 + i * 52, dy = y + 166;
    circle(ctx, dx, dy, 24, '#0f1c23');
    ctx.strokeStyle = state.locks.dials ? P.good : P.brass; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(dx, dy, 24, 0, Math.PI * 2); ctx.stroke();
    for (let t = 0; t < 6; t++) {
      const a = (t * Math.PI) / 3 + state.dialSpin[i] * 0.5;
      circle(ctx, dx + Math.cos(a) * 19, dy + Math.sin(a) * 19, 2, 'rgba(236,210,138,0.7)');
    }
    drawSymbol(ctx, sym, dx, dy, 14, state.locks.dials ? P.good : P.brassBright);
  });
  text(ctx, state.locks.dials ? 'MOON · WAVE · STAR' : 'THREE DIALS', cx, y + 214, 11, P.muted, 'center', FONT_UI);
  // The wheel
  const wx = cx, wy = y + 282;
  ctx.strokeStyle = state.doorOpen > 0 ? P.brassBright : '#8a6a34'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(wx, wy, 42, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4 + state.doorOpen * 2.4;
    line(ctx, wx - Math.cos(a) * 42, wy - Math.sin(a) * 42, wx + Math.cos(a) * 42, wy + Math.sin(a) * 42, '#8a6a34', 7);
  }
  circle(ctx, wx, wy, 13, P.brass); circle(ctx, wx, wy, 6, '#6b5a2e');
  // Chain and brass padlock (gone slack once open)
  if (!state.locks.padlock) {
    for (let i = 0; i < 11; i++) {
      const t = i / 10, lx = x + 16 + t * (w - 32), ly = y + 336 + Math.sin(t * Math.PI) * 26;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate((i % 2 ? 0.5 : -0.5) + (t - 0.5) * 0.7);
      ctx.strokeStyle = '#7d8b96'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    const px = cx, py = y + 376;
    ctx.strokeStyle = '#9aa7b1'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(px, py - 12, 17, Math.PI, 0); ctx.stroke();
    rr(ctx, px - 27, py - 14, 54, 46, 8);
    const pg = ctx.createLinearGradient(px - 27, py, px + 27, py + 32);
    pg.addColorStop(0, P.brassBright); pg.addColorStop(1, '#9a7a34');
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = '#6b5a2e'; ctx.lineWidth = 2.5; ctx.stroke();
    circle(ctx, px, py + 6, 7, '#3a2c10'); ctx.fillStyle = '#3a2c10'; ctx.fillRect(px - 3, py + 6, 6, 13);
    if (state.padlockOiled) circle(ctx, px + 18, py + 26, 3.5, 'rgba(255,240,190,0.9)');
  } else {
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.translate(x + 22 + i * 7, y + 348 + i * 15); ctx.rotate(0.4);
      ctx.strokeStyle = '#7d8b96'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    rr(ctx, cx - 24, y + 392, 48, 40, 8); ctx.fillStyle = '#a8843e'; ctx.fill();
    circle(ctx, cx, y + 408, 6, '#3a2c10');
  }
  ctx.restore();
  // Keypad panel beside the door
  const k = hotspotById('keypadPanel');
  rr(ctx, k.x, k.y, k.w, k.h, 9); ctx.fillStyle = '#1c2e36'; ctx.fill();
  ctx.strokeStyle = state.locks.keypad ? P.good : P.brass; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, k.x + 9, k.y + 10, k.w - 18, 24, 4);
  ctx.fillStyle = state.keypadPowered || state.locks.keypad ? '#bfe8c8' : '#0c1418'; ctx.fill();
  text(ctx, state.locks.keypad ? 'OPEN' : state.keypadPowered ? '• • • •' : '— — — —',
    k.x + k.w / 2, k.y + 23, 13, state.keypadPowered || state.locks.keypad ? '#1d4a2a' : '#54656f', 'center', FONT_UI);
  for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) {
    circle(ctx, k.x + 16 + c * 16, k.y + 50 + r2 * 17, 6, state.keypadPowered ? '#e8dfc8' : '#39434e');
  }
  if (!state.keypadPowered && !state.locks.keypad) {
    rr(ctx, k.x + 18, k.y + k.h - 4, 26, 12, 3); ctx.fillStyle = '#0c1418'; ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'FUSE', k.x + k.w / 2, k.y + k.h + 16, 9.5, P.muted, 'center', FONT_UI);
  }
}

/** The whole room, back to front. Overlays and HUD are drawn by their own modules. */
export function drawRoom(ctx, state) {
  drawShell(ctx, state);
  drawBookshelf(ctx, state);
  drawClock(ctx);
  drawTideChart(ctx);
  drawWindow(ctx, state);
  drawPainting(ctx, state);
  drawVentAndPlant(ctx, state);
  drawDoor(ctx, state);
  drawDesk(ctx, state);
  drawCat(ctx, state);
  // Warm vignette so the corners fall into shadow
  const v = ctx.createRadialGradient(640, 360, 330, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,10,14,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, HUD_H, FIELD.width, TRAY_Y - HUD_H);
}

/** Brass dashed outline + name tag for the hotspot under the pointer. */
export function drawHover(ctx, state) {
  if (!state.hoverId || state.screen !== 'room') return;
  const h = hotspotById(state.hoverId); if (!h) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(236,210,138,0.95)'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
  rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = `bold 15px ${FONT_UI}`;
  const tw = ctx.measureText(h.label).width + 22;
  const tx = Math.min(FIELD.width - tw - 8, Math.max(8, h.x + h.w / 2 - tw / 2));
  const ty = Math.max(HUD_H + 6, h.y - 36);
  rr(ctx, tx, ty, tw, 27, 8); ctx.fillStyle = 'rgba(16,24,32,0.92)'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, h.label, tx + tw / 2, ty + 14, 15, P.cream, 'center', FONT_UI);
  ctx.restore();
}
