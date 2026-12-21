# The Tide Vault — escape the lighthouse keeper's study

[![badge](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![badge](https://make.fun/badge/best-escape-room-game-20261221-1600/Hagai17/escape-room-dec21/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![badge](https://make.fun/badge/best-escape-room-game-20261221-1600/Hagai17/escape-room-dec21/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete point-and-click escape room in a single frame, built for the
[make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
You wake in the lighthouse keeper's study. The iron vault door carries **three locks** —
a four-digit **keypad**, three **symbol dials**, and a rusted **brass padlock** on a chain —
and every answer is hidden in plain sight in the room.

## The clue chain

1. Something glints in the **plant pot** — a tiny key.
2. The tiny key opens the **desk drawer**: a screwdriver and a torn note
   (*"…the clock stopped when the tide turned."*).
3. The screwdriver opens the **wall vent**: a glass fuse, a heavy brass key, an oil can.
4. The fuse wakes the dead **keypad**. Its code is the time on the stopped wall clock
   beside the door — **0-7-4-2**, confirmed by the tide chart's red mark. Lock 1 open.
5. The **stained glass** over the storm window reads left to right — moon, wave, star —
   the same order gilded on three book spines. Set the dials. Lock 2 open.
6. The padlock is rusted stiff: **oil first, then the brass key**. Lock 3 open.
7. Turn the wheel and walk out into the dawn.

Along the way: a crooked painting with a pencilled arrow, a tide table you can read up
close, a globe, cold tea, and the keeper's cat, asleep through all of it.

## How to play

- **Mouse**: click anything in the room to search or use it; click inventory items to
  inspect them (the torn note opens to read). The keypad and dials open as close-ups.
- **Keyboard**: digits feed the keypad, `1`/`2`/`3` turn the dials, `H` asks for a hint
  (+0:30 on the clock), `Esc` steps back, `R` restarts.
- The escape clock, the three lock chips and your inventory are always on screen.
  Finish hintless and fast for the S grade — *Keeper of the Light*.

## Run it

Static files, no build step, no network: serve `game/` with any static server
(`node serve.ts`, then http://localhost:8080) or open `game/index.html` in a desktop
browser. `main.ts` (Node 22) hands the entry in: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/src/config.js` — the room's constants: codes, dial solution, hint ladder, palette
- `game/src/state.js` — inventory, locks, searches, escape grade
- `game/src/puzzles.js` — the clue chain as rules: every hotspot, keypad, dials, hints
- `game/src/room-art.js` — the room itself, drawn in canvas: storm window, stopped clock,
  bookshelf, desk and oil lamp, vent, plant, cat, and the three-lock vault door
- `game/src/overlays.js` — keypad and dial close-ups, torn note, tide chart, dawn panel
- `game/src/hud.js` — title bar, escape clock, lock chips, message line, inventory tray
- `game/src/input.js` — pointer and keyboard routing per screen
- `game/src/audio.js` — synthesized clicks, dial ticks, lock clunks and the dawn chord
- `game/src/shots.js` — the four screenshot scenes (`?shot=cover|keypad|dials|escape`)

MIT licensed; original art, names and sounds, drawn and synthesized in code.
