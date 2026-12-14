// Synthesised sound: no audio files, everything is oscillators and
// filtered noise. The context only starts after a real user gesture,
// so the game is silent (and error-free) in headless screenshots.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = "sine", vol = 0.5, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.4, freq = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  drop()   { tone(520, 0.18, "sine", 0.35, 180); noise(0.15, 0.25, 1400); },
  plop()   { tone(300, 0.12, "sine", 0.4, 90); },
  bite()   { tone(1180, 0.12, "square", 0.22); tone(1560, 0.16, "square", 0.22, null, 0.1); },
  strike() { noise(0.2, 0.5, 700); tone(220, 0.25, "sawtooth", 0.25, 440); },
  reel()   { tone(1900 + Math.random() * 500, 0.03, "square", 0.07); },
  surge()  { tone(140, 0.4, "sawtooth", 0.3, 90); noise(0.35, 0.3, 500); },
  splash() { noise(0.5, 0.55, 1000); noise(0.3, 0.35, 1800, 0.08); },
  snap()   { tone(2400, 0.08, "square", 0.3, 300); noise(0.2, 0.4, 2400); },
  escape() { tone(600, 0.35, "sine", 0.3, 200); },
  coin()   { tone(1320, 0.09, "square", 0.18); tone(1760, 0.22, "square", 0.18, null, 0.08); },
  catchJingle(rarity) {
    const base = [523, 587, 659, 784];
    base.forEach((f, i) => tone(f * (rarity >= 2 ? 1.5 : 1), 0.22, "triangle", 0.4, null, i * 0.11));
    if (rarity >= 2) tone(1568, 0.5, "triangle", 0.35, null, 0.46);
  },
  crack()  { noise(0.12, 0.5, 2600); noise(0.18, 0.4, 1700, 0.09); },
  buy()    { tone(880, 0.1, "triangle", 0.35); tone(1174, 0.18, "triangle", 0.35, null, 0.09); },
  deny()   { tone(220, 0.18, "square", 0.2, 180); },
  dawn()   { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.6, "triangle", 0.35, null, i * 0.18)); },
};
