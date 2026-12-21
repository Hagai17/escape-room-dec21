// Game state for The Tide Vault: what you carry, which of the three locks are open,
// which cupboards have been searched, and the message the room last gave you.
// Pure data plus small mutators — drawing lives in room-art.js, rules in puzzles.js.
import { DIAL_SYMBOLS, INVENTORY_ORDER } from './config.js';

export const LOCK_KEYPAD = 'keypad';
export const LOCK_DIALS = 'dials';
export const LOCK_PADLOCK = 'padlock';

export function createGameState() {
  return {
    screen: 'room',            // 'room' | 'keypad' | 'dials' | 'note' | 'chart' | 'escaped'
    started: false,
    elapsed: 0,                // seconds on the escape clock
    hintsUsed: 0,
    clicks: 0,
    message: 'The vault door has three locks. The room must hold three answers.',
    messageTone: 'info',       // 'info' | 'good' | 'bad'
    inventory: [],             // item ids, in pickup order
    selectedItem: null,
    found: {                   // one-shot searches and pickups
      plantKey: false, drawerOpen: false, drawerLooted: false,
      ventOpen: false, ventLooted: false, rugSearched: false,
      paintingMoved: false, globeSpun: false, teapotChecked: false,
    },
    locks: { keypad: false, dials: false, padlock: false },
    keypadPowered: false,      // the glass fuse brings the keypad back to life
    keypadEntry: '',
    keypadShake: 0,
    dials: ['anchor', 'key', 'shell'],   // deliberately wrong starting faces
    dialSpin: [0, 0, 0],       // animation offsets, decayed by the loop
    padlockOiled: false,
    doorOpen: 0,               // 0 shut … 1 swung wide, animated on escape
    hintIndex: 0,
    hoverId: null,
    lampFlicker: 0,
    rainPhase: 0,
  };
}

export function hasItem(state, id) { return state.inventory.includes(id); }

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  state.inventory.sort((a, b) => INVENTORY_ORDER.indexOf(a) - INVENTORY_ORDER.indexOf(b));
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function say(state, text, tone = 'info') {
  state.message = text;
  state.messageTone = tone;
}

export function locksOpen(state) {
  return [state.locks.keypad, state.locks.dials, state.locks.padlock].filter(Boolean).length;
}

export function allLocksOpen(state) { return locksOpen(state) === 3; }

/** Which rung of the hint ladder matches the furthest point of the chain reached. */
export function hintStage(state) {
  if (allLocksOpen(state)) return 7;
  if (state.locks.keypad && state.locks.dials) return 6;
  if (state.locks.keypad) return 5;
  if (state.keypadPowered) return 4;
  if (state.found.ventLooted) return 3;
  if (state.found.drawerLooted) return 2;
  if (state.found.plantKey) return 1;
  return 0;
}

export function nextDialSymbol(symbol, dir = 1) {
  const i = DIAL_SYMBOLS.indexOf(symbol);
  return DIAL_SYMBOLS[(i + dir + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length];
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/** Escape grade: a clean, hintless run under four minutes earns the keeper's respect. */
export function escapeGrade(state) {
  const t = state.elapsed;
  if (state.hintsUsed === 0 && t < 240) return 'S — Keeper of the Light';
  if (state.hintsUsed <= 1 && t < 360) return 'A — Tide-Reader';
  if (t < 540) return 'B — Lamp-Lighter';
  return 'C — Out Before Dawn';
}
