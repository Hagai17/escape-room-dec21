// Boot and the one loop for The Tide Vault. The room is a fixed 1280x720 logical
// frame scaled to the window; the escape clock runs once you start searching, the
// lamp flickers, rain slides down the storm window, and the vault door swings
// open when the wheel finally turns. ?shot=cover|keypad|dials|escape stages a
// frozen scene for screenshots and sets window.__shotReady when painted.
import { FIELD } from './config.js';
import { createGameState } from './state.js';
import { drawHover, drawRoom } from './room-art.js';
import { drawHud } from './hud.js';
import { drawChartCloseup, drawDialCloseup, drawEscapePanel, drawKeypadCloseup, drawNoteCloseup } from './overlays.js';
import { clickAt, hoverAt, keyAt } from './input.js';
import { stageShot } from './shots.js';
import { playCue } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

let state = createGameState();
if (shot) stageShot(state, shot);

const view = { scale: 1, x: 0, y: 0 };
function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  view.x = (canvas.width - FIELD.width * view.scale) / 2;
  view.y = (canvas.height - FIELD.height * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  return {
    x: ((event.clientX - rect.left) * ratio - view.x) / view.scale,
    y: ((event.clientY - rect.top) * ratio - view.y) / view.scale,
  };
}

function handleCue(cue) {
  if (!cue) return;
  if (cue === 'restart' || cue === 'again') {
    state = createGameState();
    status.textContent = 'A new escape begins. The vault door has three locks.';
    playCue('creak');
    return;
  }
  playCue(cue);
  status.textContent = state.message;
}

canvas.addEventListener('pointermove', (event) => {
  if (shot) return;
  const p = toLogical(event);
  state.hoverId = hoverAt(state, p.x, p.y);
  canvas.style.cursor = state.hoverId ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => {
  if (shot) return;
  const p = toLogical(event);
  handleCue(clickAt(state, p.x, p.y));
});
window.addEventListener('keydown', (event) => {
  if (shot) return;
  const cue = keyAt(state, event.code);
  if (cue) { event.preventDefault(); handleCue(cue); }
});

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a141a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  drawRoom(ctx, state);
  if (state.screen === 'keypad') drawKeypadCloseup(ctx, state);
  else if (state.screen === 'dials') drawDialCloseup(ctx, state);
  else if (state.screen === 'note') drawNoteCloseup(ctx, state);
  else if (state.screen === 'chart') drawChartCloseup(ctx, state);
  else if (state.screen === 'escaped') drawEscapePanel(ctx, state);
  drawHover(ctx, state);
  drawHud(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (state.started && state.screen !== 'escaped') state.elapsed += dt;
    state.rainPhase = (state.rainPhase + dt * 0.14) % 10;
    state.lampFlicker += dt;
    state.keypadShake = Math.max(0, state.keypadShake - dt * 2.2);
    state.dialSpin = state.dialSpin.map((s) => s * Math.max(0, 1 - dt * 6));
    if (state.screen === 'escaped' && state.doorOpen < 1)
      state.doorOpen = Math.min(1, state.doorOpen + dt * 0.55);
  }
  render();
  if (shot) { render(); window.__shotReady = true; return; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
status.textContent = state.message;
