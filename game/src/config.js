// The Tide Vault — every constant the room, its three locks and its clue chain share.
// One room, one frame: a lighthouse keeper's study sealed by a vault door with a keypad
// lock, a three-dial symbol lock and a brass padlock on a chain. The clues are all in
// plain sight: the stopped clock, the stained-glass window, the tide chart, the books.

export const FIELD = { width: 1280, height: 720 };
export const HUD_H = 56;          // top bar: title, timer, hint and restart buttons
export const TRAY_Y = 642;        // inventory tray along the bottom
export const ROOM = { backL: 215, backR: 1065, ceilY: 56, floorY: 522 };

export const TITLE = 'THE TIDE VAULT';
export const SUBTITLE = "Escape the lighthouse keeper's study";

// Lock 1 — the keypad. The wall clock stopped at 7:42 when the tide turned; the torn
// note in the desk drawer says so, and the clock itself hangs beside the door.
export const KEYPAD_CODE = '0742';
export const CLOCK_TIME = { hour: 7, minute: 42 };

// Lock 2 — three symbol dials on the vault door. The stained-glass panes over the
// window read left to right: moon, wave, star. The book spines repeat the order.
export const DIAL_SYMBOLS = ['moon', 'wave', 'star', 'anchor', 'key', 'shell'];
export const DIAL_SOLUTION = ['moon', 'wave', 'star'];

// Lock 3 — the brass padlock. Its key hides in the wall vent, behind four screws.
export const ITEMS = {
  tinyKey:    { name: 'Tiny key',       blurb: 'Fits something small and wooden.' },
  screwdriver:{ name: 'Screwdriver',    blurb: 'Flat head, well worn.' },
  tornNote:   { name: 'Torn note',      blurb: '"…the clock stopped when the tide turned."' },
  fuse:       { name: 'Glass fuse',     blurb: 'The keypad panel is dark without one.' },
  brassKey:   { name: 'Brass key',      blurb: 'Heavy. Smells of sea air and machine oil.' },
  oilCan:     { name: 'Oil can',        blurb: 'For a lock that has waited too long.' },
};
export const INVENTORY_ORDER = ['tinyKey', 'screwdriver', 'tornNote', 'fuse', 'brassKey', 'oilCan'];

// The hint ladder: one rung per stage of the chain, revealed only when asked, each
// costing thirty seconds on the clock so a clean escape still means something.
export const HINTS = [
  'Something glints in the plant pot by the bookshelf.',
  'The tiny key fits the desk drawer. Mind the torn note inside.',
  'A flat-head screwdriver opens the wall vent on the left.',
  'The vent hides more than dust: a fuse for the dead keypad, and a heavy brass key.',
  'The keypad wants the time the clock stopped — four digits, hour first.',
  'Read the stained glass over the window, left to right, then set the three dials.',
  'The brass padlock is rusted stiff. Oil first, then the brass key.',
  'All three locks are open. The wheel on the door is yours to turn.',
];
export const HINT_PENALTY_SECONDS = 30;

export const PALETTE = {
  ink: '#101820', wall: '#2c4a55', wallDark: '#213842', wallLight: '#3a5f6d',
  wainscot: '#17303a', floor: '#5a3d28', floorDark: '#452d1d', rug: '#7a2e35',
  rugTrim: '#c9a45c', wood: '#6e4a2f', woodDark: '#4e3320', brass: '#c9a45c',
  brassBright: '#ecd28a', iron: '#39434e', ironDark: '#232b33', paper: '#efe3c2',
  lampGlow: '#ffd98a', moon: '#e8eef2', sea: '#1d4e5e', good: '#7fd08a',
  bad: '#e0705f', cream: '#f4ead2', muted: '#b9c6c9',
};
export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", "Segoe UI", sans-serif';
