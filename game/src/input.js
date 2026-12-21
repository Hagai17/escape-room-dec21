// Pointer and keyboard input for The Tide Vault. Clicks are resolved against the
// current screen — room hotspots, keypad keys, dial buttons, inventory slots and
// HUD buttons — and handed to the rules in puzzles.js; hover ids drive highlights.
import { INVENTORY_ORDER } from './config.js';
import { describeItem, interact, pressKeypad, turnDial, useHint } from './puzzles.js';
import { hasItem, say } from './state.js';
import { HINT_BUTTON, RESTART_BUTTON, inventorySlotRect } from './hud.js';
import { CLOSE_BUTTON, KEYPAD_KEYS, PLAY_AGAIN_BUTTON, dialButtonRect, keypadKeyRect } from './overlays.js';
import { HOTSPOTS } from './room-art.js';

const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const CLOSE_RECT = { ...CLOSE_BUTTON, w: CLOSE_BUTTON.w + 34 };

/** What is under the pointer, as an id the renderer can highlight. */
export function hoverAt(state, x, y) {
  if (inside(HINT_BUTTON, x, y)) return 'hint';
  if (inside(RESTART_BUTTON, x, y)) return 'restart';
  if (state.screen === 'escaped') return inside(PLAY_AGAIN_BUTTON, x, y) ? 'again' : null;
  if (state.screen !== 'room') {
    if (inside(CLOSE_RECT, x, y)) return 'close';
    if (state.screen === 'keypad') {
      const i = KEYPAD_KEYS.findIndex((_, k) => inside(keypadKeyRect(k), x, y));
      return i >= 0 ? 'key:' + KEYPAD_KEYS[i] : null;
    }
    if (state.screen === 'dials') {
      for (let d = 0; d < 3; d++) for (const dir of [-1, 1])
        if (inside(dialButtonRect(d, dir), x, y)) return `dial:${d}:${dir}`;
    }
    return null;
  }
  const slot = INVENTORY_ORDER.findIndex((_, i) => inside(inventorySlotRect(i), x, y));
  if (slot >= 0) return 'item:' + INVENTORY_ORDER[slot];
  // Smallest hotspot wins, so the padlock beats the door behind it.
  const hits = HOTSPOTS.filter((h) => inside(h, x, y)).sort((a, b) => a.w * a.h - b.w * b.h);
  return hits.length ? hits[0].id : null;
}

/**
 * One click at logical (x, y). Returns a sound cue, or the special cues 'restart'
 * and 'again' for the caller to reset the room.
 */
export function clickAt(state, x, y) {
  if (inside(HINT_BUTTON, x, y) && state.screen !== 'escaped') return useHint(state);
  if (inside(RESTART_BUTTON, x, y)) return 'restart';
  if (state.screen === 'escaped') return inside(PLAY_AGAIN_BUTTON, x, y) ? 'again' : 'click';
  if (state.screen !== 'room') {
    if (inside(CLOSE_RECT, x, y)) { state.screen = 'room'; return 'click'; }
    if (state.screen === 'keypad') {
      const i = KEYPAD_KEYS.findIndex((_, k) => inside(keypadKeyRect(k), x, y));
      if (i >= 0) return pressKeypad(state, KEYPAD_KEYS[i]);
    }
    if (state.screen === 'dials') {
      for (let d = 0; d < 3; d++) for (const dir of [-1, 1])
        if (inside(dialButtonRect(d, dir), x, y)) return turnDial(state, d, dir);
      // Clicking a dial face turns it forward, too.
      for (let d = 0; d < 3; d++) {
        const cx = 490 + d * 170, cy = 396;
        if ((x - cx) ** 2 + (y - cy) ** 2 <= 72 ** 2) return turnDial(state, d, 1);
      }
    }
    return 'click';
  }
  const slot = INVENTORY_ORDER.findIndex((_, i) => inside(inventorySlotRect(i), x, y));
  if (slot >= 0) {
    const id = INVENTORY_ORDER[slot];
    if (hasItem(state, id)) {
      state.selectedItem = state.selectedItem === id ? null : id;
      say(state, describeItem(id));
      if (id === 'tornNote') state.screen = 'note';
      return 'click';
    }
    say(state, 'An empty slot. The room is still keeping secrets.');
    return 'click';
  }
  const hits = HOTSPOTS.filter((h) => inside(h, x, y)).sort((a, b) => a.w * a.h - b.w * b.h);
  if (hits.length) return interact(state, hits[0].id);
  return 'click';
}

/** Keyboard: digits feed the keypad, H asks for a hint, Esc steps back, R restarts. */
export function keyAt(state, code) {
  if (code === 'Escape' && state.screen !== 'room' && state.screen !== 'escaped') {
    state.screen = 'room'; return 'click';
  }
  if (code === 'KeyH' && state.screen !== 'escaped') return useHint(state);
  if (code === 'KeyR') return 'restart';
  if (state.screen === 'keypad') {
    if (/^Digit[0-9]$/.test(code)) return pressKeypad(state, code.slice(5));
    if (code === 'Backspace' || code === 'KeyC') return pressKeypad(state, 'C');
    if (code === 'Enter') return pressKeypad(state, 'E');
  }
  if (state.screen === 'dials') {
    const m = code.match(/^Digit([123])$/);
    if (m) return turnDial(state, Number(m[1]) - 1, 1);
  }
  return null;
}
