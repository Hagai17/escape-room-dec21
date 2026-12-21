// Screenshot scenes for The Tide Vault (?shot=cover|keypad|dials|escape). Each one
// stages a real mid-game state — same state object, same renderer, no mock art —
// so the cover shows the whole room with its three locks, inventory and objective,
// and the later shots show the keypad close-up, the dial close-up and the escape.
import { giveItem, say } from './state.js';

/** Cover: deep into the chain — vent looted, keypad lock already open, two to go. */
function stageCover(state) {
  state.started = true; state.elapsed = 164; state.clicks = 23;
  state.found.plantKey = true;
  state.found.drawerOpen = true; state.found.drawerLooted = true;
  state.found.ventOpen = true; state.found.ventLooted = true;
  state.found.paintingMoved = true;
  giveItem(state, 'screwdriver'); giveItem(state, 'tornNote');
  giveItem(state, 'brassKey'); giveItem(state, 'oilCan');
  state.keypadPowered = true; state.locks.keypad = true;
  state.dials = ['moon', 'wave', 'anchor'];
  state.selectedItem = 'brassKey';
  state.hoverId = null;
  say(state, 'Keypad open (0-7-4-2) — dials almost agree; padlock wants oil, then brass.', 'good');
}

/** Keypad close-up: fuse seated, two digits in, torn note pinned beside the panel. */
function stageKeypad(state) {
  stageCover(state);
  state.locks.keypad = false; state.elapsed = 128; state.clicks = 18;
  state.screen = 'keypad'; state.keypadEntry = '07'; state.hoverId = 'key:4';
  say(state, 'The fuse seats with a click. The keypad wakes, hungry for four digits.', 'good');
}

/** Dial close-up: moon and wave already true, the third ring still hunting. */
function stageDials(state) {
  stageCover(state);
  state.elapsed = 196; state.clicks = 31;
  state.screen = 'dials'; state.hoverId = 'dial:2:1';
  say(state, 'The dials read moon, wave, anchor. Something in the door almost agrees.');
}

/** Escape: all three locks open, door swung wide, dawn panel with the grade. */
function stageEscape(state) {
  stageCover(state);
  state.elapsed = 228; state.clicks = 38; state.hintsUsed = 0;
  state.locks.dials = true; state.locks.padlock = true; state.padlockOiled = true;
  state.dials = ['moon', 'wave', 'star'];
  state.inventory = ['screwdriver', 'tornNote'];
  state.selectedItem = null; state.hoverId = 'again';
  state.doorOpen = 1; state.screen = 'escaped';
  say(state, 'The wheel spins, the vault sighs, and dawn pours in.', 'good');
}

export const SHOTS = { cover: stageCover, keypad: stageKeypad, dials: stageDials, escape: stageEscape };

export function stageShot(state, name) {
  const stage = SHOTS[name] || stageCover;
  stage(state);
  state.rainPhase = 0.37;   // frozen weather: the same frame every render
  state.lampFlicker = 1.25;
  return state;
}
