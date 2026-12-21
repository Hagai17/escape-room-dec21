// Heads-up display for The Tide Vault: the top bar (title, escape clock, the three
// lock chips, hint and restart), the message line the room speaks through, and the
// inventory tray along the bottom where everything you have found stays in sight.
import { FIELD, FONT, FONT_UI, HUD_H, INVENTORY_ORDER, ITEMS, PALETTE as P, SUBTITLE, TITLE, TRAY_Y } from './config.js';
import { formatClock, locksOpen } from './state.js';
import { drawItemIcon, rr } from './room-art.js';

export const HINT_BUTTON = { x: 1052, y: 10, w: 104, h: 36 };
export const RESTART_BUTTON = { x: 1166, y: 10, w: 104, h: 36 };
export const inventorySlotRect = (i) => ({ x: 196 + i * 118, y: TRAY_Y + 9, w: 108, h: 60 });

function label(ctx, s, x, y, size, color, align = 'center', font = FONT_UI, weight = 'bold') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

function button(ctx, rect, text2, hover) {
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fillStyle = hover ? '#3a5f6d' : '#243945'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, text2, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 16, P.cream);
}

export function drawHud(ctx, state) {
  // Top bar
  const g = ctx.createLinearGradient(0, 0, 0, HUD_H);
  g.addColorStop(0, '#1c2e36'); g.addColorStop(1, '#13222a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, FIELD.width, HUD_H);
  ctx.fillStyle = P.brass; ctx.fillRect(0, HUD_H - 2, FIELD.width, 2);
  label(ctx, TITLE, 22, 21, 24, P.brassBright, 'left', FONT);
  label(ctx, SUBTITLE, 23, 43, 12.5, P.muted, 'left', FONT, 'italic');
  // Escape clock
  rr(ctx, 402, 9, 128, 38, 9); ctx.fillStyle = '#0c161c'; ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
  label(ctx, '⏱ ' + formatClock(state.elapsed), 466, 29, 21, state.screen === 'escaped' ? P.good : P.cream);
  // Three lock chips: the objective, always visible
  const chips = [['1 · KEYPAD', state.locks.keypad], ['2 · DIALS', state.locks.dials], ['3 · PADLOCK', state.locks.padlock]];
  chips.forEach(([name, open], i) => {
    const x = 556 + i * 158;
    rr(ctx, x, 10, 146, 36, 18);
    ctx.fillStyle = open ? 'rgba(64,110,72,0.9)' : 'rgba(70,44,40,0.85)'; ctx.fill();
    ctx.strokeStyle = open ? P.good : 'rgba(224,112,95,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, (open ? '🔓 ' : '🔒 ') + name, x + 73, 29, 15.5, open ? '#dff2df' : '#f0d8d2');
  });
  button(ctx, HINT_BUTTON, `💡 Hint${state.hintsUsed ? ' ×' + state.hintsUsed : ''}`, state.hoverId === 'hint');
  button(ctx, RESTART_BUTTON, '↺ Restart', state.hoverId === 'restart');
  drawMessage(ctx, state);
  drawInventoryTray(ctx, state);
}

function drawMessage(ctx, state) {
  ctx.font = `italic bold 17.5px ${FONT}`;
  const tw = Math.min(1120, ctx.measureText(state.message).width + 48);
  const x = (FIELD.width - tw) / 2, y = TRAY_Y - 42;
  rr(ctx, x, y, tw, 34, 17);
  ctx.fillStyle = 'rgba(13,22,28,0.88)'; ctx.fill();
  ctx.strokeStyle = state.messageTone === 'good' ? P.good : state.messageTone === 'bad' ? P.bad : 'rgba(201,164,92,0.75)';
  ctx.lineWidth = 2; ctx.stroke();
  label(ctx, state.message, FIELD.width / 2, y + 18, 17.5,
    state.messageTone === 'good' ? '#dff2df' : state.messageTone === 'bad' ? '#f6d9d3' : P.cream, 'center', FONT, 'italic bold');
}

function drawInventoryTray(ctx, state) {
  const g = ctx.createLinearGradient(0, TRAY_Y, 0, FIELD.height);
  g.addColorStop(0, '#1c2e36'); g.addColorStop(1, '#101c23');
  ctx.fillStyle = g; ctx.fillRect(0, TRAY_Y, FIELD.width, FIELD.height - TRAY_Y);
  ctx.fillStyle = P.brass; ctx.fillRect(0, TRAY_Y, FIELD.width, 2);
  label(ctx, 'INVENTORY', 22, TRAY_Y + 26, 17, P.brassBright, 'left');
  label(ctx, state.inventory.length ? 'click an item to inspect it' : 'nothing found yet — search the room',
    22, TRAY_Y + 50, 12.5, P.muted, 'left', FONT, 'italic');
  INVENTORY_ORDER.forEach((id, i) => {
    const r = inventorySlotRect(i);
    const held = state.inventory.includes(id);
    const selected = state.selectedItem === id;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = selected ? 'rgba(201,164,92,0.28)' : held ? 'rgba(58,95,109,0.55)' : 'rgba(255,255,255,0.045)';
    ctx.fill();
    ctx.strokeStyle = selected ? P.brassBright : held ? P.brass : 'rgba(185,198,201,0.35)';
    ctx.lineWidth = selected ? 3 : 1.8;
    if (!held) ctx.setLineDash([5, 5]);
    ctx.stroke(); ctx.setLineDash([]);
    if (held) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 24, 27);
      label(ctx, ITEMS[id].name, r.x + r.w / 2, r.y + 50, 13, P.cream);
    } else {
      label(ctx, '· · ·', r.x + r.w / 2, r.y + 30, 16, 'rgba(185,198,201,0.4)');
    }
  });
  const n = locksOpen(state);
  label(ctx, n === 3 ? 'ALL LOCKS OPEN' : `LOCKS ${n} / 3`, 1136, TRAY_Y + 26, 18, n === 3 ? P.good : P.brassBright);
  label(ctx, state.screen === 'escaped' ? 'out before dawn' : n === 3 ? 'turn the wheel!' : 'one room · three answers', 1136, TRAY_Y + 50, 12.5, P.muted, 'center', FONT, 'italic');
}
