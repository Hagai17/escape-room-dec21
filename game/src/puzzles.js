// The clue chain of The Tide Vault, as rules. Every hotspot in the room funnels
// through interact(); the keypad and dial close-ups have their own small handlers.
// Chain: plant pot → tiny key → desk drawer → screwdriver + torn note → wall vent
// → fuse + brass key + oil can → fuse powers keypad → clock time 0742 opens lock 1
// → stained glass moon/wave/star sets the dials, lock 2 → oil + brass key, lock 3
// → turn the wheel and walk out into the dawn.
import { DIAL_SOLUTION, HINTS, HINT_PENALTY_SECONDS, ITEMS, KEYPAD_CODE } from './config.js';
import { allLocksOpen, giveItem, hasItem, hintStage, locksOpen, nextDialSymbol, say, takeItem } from './state.js';

/** Sound cues the caller plays; rules never touch audio directly. */
export const CUE = { pick: 'pick', unlock: 'unlock', deny: 'deny', click: 'click', creak: 'creak', win: 'win', dial: 'dial' };

function lockOpened(state, which, text) {
  state.locks[which] = true;
  const n = locksOpen(state);
  say(state, text + (n === 3 ? ' That was the last lock — turn the wheel!' : ` (${n} of 3 locks open)`), 'good');
  return CUE.unlock;
}

export function interact(state, hotspotId) {
  state.started = true;
  state.clicks += 1;
  const f = state.found;
  switch (hotspotId) {
    case 'plant':
      if (!f.plantKey) {
        f.plantKey = true; giveItem(state, 'tinyKey');
        say(state, 'Buried in the plant pot: a tiny key, still warm from the lamp.', 'good');
        return CUE.pick;
      }
      say(state, 'Just soil and one brave fern now.'); return CUE.click;
    case 'drawer':
      if (!f.drawerOpen) {
        if (hasItem(state, 'tinyKey')) {
          f.drawerOpen = true; takeItem(state, 'tinyKey');
          say(state, 'The tiny key turns. The desk drawer slides open…', 'good');
          return CUE.unlock;
        }
        say(state, 'The desk drawer is locked. The keyhole is very small.', 'bad');
        return CUE.deny;
      }
      if (!f.drawerLooted) {
        f.drawerLooted = true; giveItem(state, 'screwdriver'); giveItem(state, 'tornNote');
        say(state, 'Inside: a screwdriver and a torn note. Click the note in your tray to read it.', 'good');
        return CUE.pick;
      }
      say(state, 'Pencils, string, a button. Nothing else the drawer will give up.');
      return CUE.click;
    case 'vent':
      if (!f.ventOpen) {
        if (hasItem(state, 'screwdriver')) {
          f.ventOpen = true;
          say(state, 'Four screws, one held breath. The vent cover comes away.', 'good');
          return CUE.creak;
        }
        say(state, 'A wall vent, screwed shut. Four flat-head screws.', 'bad');
        return CUE.deny;
      }
      if (!f.ventLooted) {
        f.ventLooted = true; giveItem(state, 'fuse'); giveItem(state, 'brassKey'); giveItem(state, 'oilCan');
        say(state, 'Hidden in the vent: a glass fuse, a heavy brass key and an oil can.', 'good');
        return CUE.pick;
      }
      say(state, 'The vent is empty but for dust shaped like a key.');
      return CUE.click;
    case 'keypadPanel':
      if (state.locks.keypad) { say(state, 'The keypad lock glows green. One down, in spirit if not in order.'); return CUE.click; }
      if (!state.keypadPowered) {
        if (hasItem(state, 'fuse')) {
          state.keypadPowered = true; takeItem(state, 'fuse');
          say(state, 'The fuse seats with a click. The keypad wakes, hungry for four digits.', 'good');
          state.screen = 'keypad';
          return CUE.unlock;
        }
        say(state, 'The keypad beside the door is dark. Its fuse slot is empty.', 'bad');
        return CUE.deny;
      }
      state.screen = 'keypad'; return CUE.click;
    case 'dials':
      if (state.locks.dials) { say(state, 'Moon, wave, star — the dials sit satisfied in their ring.'); return CUE.click; }
      state.screen = 'dials'; return CUE.click;
    case 'padlock':
      if (state.locks.padlock) { say(state, 'The chain hangs open, swaying a little.'); return CUE.click; }
      if (!state.padlockOiled) {
        if (hasItem(state, 'oilCan')) {
          state.padlockOiled = true; takeItem(state, 'oilCan');
          say(state, 'Oil seeps into the rusted padlock. Now it might listen to a key.', 'good');
          return CUE.pick;
        }
        say(state, 'A brass padlock on a chain, rusted stiff. A key alone would snap.', 'bad');
        return CUE.deny;
      }
      if (hasItem(state, 'brassKey')) {
        takeItem(state, 'brassKey');
        return lockOpened(state, 'padlock', 'The brass key turns like it remembers the way. The chain falls.');
      }
      say(state, 'Oiled and waiting. It wants its brass key.', 'bad');
      return CUE.deny;
    case 'wheel':
    case 'door':
      if (allLocksOpen(state)) {
        state.screen = 'escaped';
        say(state, 'The wheel spins, the vault sighs, and dawn pours in.', 'good');
        return CUE.win;
      }
      say(state, `The wheel will not budge: ${3 - locksOpen(state)} lock${locksOpen(state) === 2 ? '' : 's'} still hold${locksOpen(state) === 2 ? 's' : ''} the door.`, 'bad');
      return CUE.deny;
    case 'clock':
      say(state, 'The clock stopped at 7:42. Its pendulum hangs mid-swing, as if listening.');
      return CUE.click;
    case 'window':
      say(state, 'Stained glass over the storm: a moon, a wave, a star — left to right, always.');
      return CUE.click;
    case 'books':
      say(state, 'Three book spines are gilded with symbols: moon, wave, star. The keeper liked an order.');
      return CUE.click;
    case 'painting':
      if (!f.paintingMoved) {
        f.paintingMoved = true;
        say(state, 'Behind the crooked painting: a pencilled arrow pointing at the clock. Subtle, keeper.');
        return CUE.creak;
      }
      say(state, 'A lighthouse in a storm, painted by someone who had seen both.');
      return CUE.click;
    case 'chart':
      state.screen = 'chart'; return CUE.click;
    case 'rug':
      if (!f.rugSearched) {
        f.rugSearched = true;
        say(state, 'Under the rug: a chalk tide-line and the words "mind the third lock". No key, sadly.');
        return CUE.click;
      }
      say(state, 'The rug has told you everything it knows.');
      return CUE.click;
    case 'globe':
      f.globeSpun = true;
      say(state, 'The globe spins and stops, as always, on the same grey sea.');
      return CUE.dial;
    case 'teapot':
      f.teapotChecked = true;
      say(state, 'Cold tea. The keeper left in a hurry — or was taken by the tide bell.');
      return CUE.click;
    case 'lamp':
      say(state, 'The oil lamp burns steady. Its light makes every clue in the room honest.');
      return CUE.click;
    case 'cat':
      say(state, 'The keeper\u2019s cat sleeps through your imprisonment. Professional.');
      return CUE.click;
    default:
      return CUE.click;
  }
}

/** One keypad digit (or 'C' clear, 'E' enter). Returns a cue; opens lock 1 on 0742. */
export function pressKeypad(state, key) {
  state.clicks += 1;
  if (key === 'C') { state.keypadEntry = ''; say(state, 'Keypad cleared.'); return CUE.click; }
  if (key === 'E' || state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadEntry = '';
      const cue = lockOpened(state, 'keypad', '0-7-4-2. The keypad lock snaps open.');
      state.screen = 'room';
      return cue;
    }
    if (state.keypadEntry.length === 4) {
      state.keypadShake = 1; state.keypadEntry = '';
      say(state, 'Wrong code. The keypad buzzes, offended. When did the clock stop?', 'bad');
      return CUE.deny;
    }
    return CUE.click;
  }
  state.keypadEntry += key;
  if (state.keypadEntry.length === 4) return pressKeypad(state, 'E');
  return CUE.click;
}

/** Turn one dial a step; the ring checks itself after every turn. */
export function turnDial(state, index, dir = 1) {
  state.clicks += 1;
  state.dials[index] = nextDialSymbol(state.dials[index], dir);
  state.dialSpin[index] = dir;
  const right = state.dials.filter((s, i) => s === DIAL_SOLUTION[i]).length;
  if (right === 3) {
    const cue = lockOpened(state, 'dials', 'Moon, wave, star. Somewhere inside the door, a bolt slides home.');
    state.screen = 'room';
    return cue;
  }
  say(state, `The dials read ${state.dials.join(', ')}. ${right === 0 ? 'The ring is silent.' : 'Something in the door almost agrees.'}`);
  return CUE.dial;
}

export function useHint(state) {
  const stage = hintStage(state);
  state.hintsUsed += 1;
  state.elapsed += HINT_PENALTY_SECONDS;
  say(state, 'Hint (+0:30): ' + HINTS[stage], 'info');
  return CUE.click;
}

export function describeItem(id) { return ITEMS[id] ? `${ITEMS[id].name} — ${ITEMS[id].blurb}` : ''; }
