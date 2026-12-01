/**
 * Everything audible in the room, synthesised with Web Audio (no audio files):
 * a typing click for the keyboard, and a looping lo-fi beat for the speakers.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let noise: AudioBuffer | null = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3400;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    master.connect(lp).connect(analyser).connect(ctx.destination);
    // 1 s of white noise reused by every drum hit
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Short mechanical click for a key press. */
export function keyClick() {
  try {
    const c = ac();
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(2100 + Math.random() * 500, t);
    o.frequency.exponentialRampToValueAtTime(700, t + 0.025);
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.04);
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + 0.05);
  } catch {
    /* audio unavailable */
  }
}

/** Soft "power" blip for game events. */
export function blip(freq = 660, dur = 0.09) {
  try {
    const c = ac();
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* Lo-fi beat: chords + bass + kick/snare/hat + a sparse melody        */
/* ------------------------------------------------------------------ */

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [
  [53, 57, 60, 64], // Fmaj7
  [52, 55, 59, 62], // Em7
  [50, 53, 57, 60], // Dm7
  [55, 59, 62, 65], // G7
];
const PENTA = [72, 74, 76, 79, 81, 84];
const BPM = 74;
const STEP = 60 / BPM / 2; // eighth note

let timer: number | null = null;
let nextTime = 0;
let step = 0;
export let musicPlaying = false;

function tone(freq: number, t: number, dur: number, type: OscillatorType, gain: number, detune = 0) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function hit(t: number, kind: "kick" | "snare" | "hat") {
  const c = ctx!;
  if (kind === "kick") {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + 0.25);
    return;
  }
  const src = c.createBufferSource();
  src.buffer = noise;
  const f = c.createBiquadFilter();
  const g = c.createGain();
  if (kind === "snare") {
    f.type = "bandpass";
    f.frequency.value = 1700;
    g.gain.setValueAtTime(0.38, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  } else {
    f.type = "highpass";
    f.frequency.value = 7000;
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  }
  src.connect(f).connect(g).connect(master!);
  src.start(t, Math.random() * 0.5);
  src.stop(t + 0.2);
}

function scheduleStep(s: number, t: number) {
  const bar = Math.floor(s / 8) % 4;
  const inBar = s % 8;
  if (inBar === 0) {
    CHORDS[bar].forEach((m, i) => tone(mtof(m), t, STEP * 7.5, "triangle", 0.06, (i - 1.5) * 6));
    tone(mtof(CHORDS[bar][0] - 24), t, STEP * 3.6, "sine", 0.32);
  }
  if (inBar === 4) tone(mtof(CHORDS[bar][0] - 24), t, STEP * 3.2, "sine", 0.26);
  if (inBar === 0 || inBar === 4) hit(t, "kick");
  if (inBar === 2 || inBar === 6) hit(t, "snare");
  hit(t + (inBar % 2 ? STEP * 0.18 : 0), "hat"); // swung hats
  if ((inBar === 3 || inBar === 7 || inBar === 5) && Math.random() > 0.55) {
    tone(mtof(PENTA[Math.floor(Math.random() * PENTA.length)]), t, STEP * 2.2, "sine", 0.07);
  }
}

function pump() {
  const c = ctx!;
  while (nextTime < c.currentTime + 0.25) {
    scheduleStep(step, nextTime);
    nextTime += STEP;
    step++;
  }
}

export function startMusic() {
  const c = ac();
  if (musicPlaying) return;
  musicPlaying = true;
  nextTime = c.currentTime + 0.08;
  step = 0;
  pump();
  timer = window.setInterval(pump, 50);
}

export function stopMusic() {
  musicPlaying = false;
  if (timer !== null) window.clearInterval(timer);
  timer = null;
}

export function toggleMusic() {
  if (musicPlaying) stopMusic();
  else startMusic();
  return musicPlaying;
}

/** 0..1 loudness of the low end, used to make the speaker cones pump. */
const bins = new Uint8Array(64);
export function musicLevel() {
  if (!analyser || !musicPlaying) return 0;
  analyser.getByteFrequencyData(bins);
  let s = 0;
  for (let i = 0; i < 6; i++) s += bins[i];
  return Math.min(1, s / (6 * 200));
}
