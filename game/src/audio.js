// Synthesized sound for The Tide Vault — no audio files, just WebAudio oscillators
// shaped into clicks, dial ticks, lock clunks and the dawn chord. Everything is
// created lazily on the first user gesture, as browsers require.

let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.08, delay = 0, lowpass = 900) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const SOUND = {
  click() { tone(660, 0.05, 'triangle', 0.06); },
  pick() { tone(880, 0.09, 'sine', 0.1); tone(1318, 0.12, 'sine', 0.08, 0.06); },
  dial() { noiseBurst(0.04, 0.1, 0, 2400); tone(220, 0.05, 'square', 0.03); },
  deny() { tone(160, 0.16, 'sawtooth', 0.05, 0, 110); },
  creak() { tone(90, 0.4, 'sawtooth', 0.035, 0, 60); noiseBurst(0.3, 0.03, 0.05, 500); },
  unlock() {
    noiseBurst(0.06, 0.14, 0, 3000); tone(196, 0.18, 'triangle', 0.12, 0.02);
    tone(523, 0.14, 'sine', 0.1, 0.1); tone(784, 0.2, 'sine', 0.1, 0.18);
  },
  win() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, i * 0.13));
    noiseBurst(0.8, 0.04, 0.1, 700);
  },
};

export function playCue(cue) { if (SOUND[cue]) SOUND[cue](); }
