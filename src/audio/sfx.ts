// Tiny synthesized sound effects using the Web Audio API. No audio files needed —
// every sound is built from oscillators + noise + filters + envelopes. Browsers
// require user interaction before audio can start, so we lazily create the
// AudioContext on the first call.

let ctx: AudioContext | null = null;
function getCtx(): AudioContext {
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

// Reusable noise buffer (1 second of white noise).
let noiseBuf: AudioBuffer | null = null;
function getNoise(): AudioBuffer {
  const c = getCtx();
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function envGain(
  c: AudioContext,
  start: number,
  attack: number,
  decay: number,
  peak = 0.3
) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  return g;
}

// One short "ruff" — bandpass-filtered noise burst with a quick pitch dip.
function playRuff(at: number, pitch = 600) {
  const c = getCtx();
  const src = c.createBufferSource();
  src.buffer = getNoise();
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 6;
  bp.frequency.setValueAtTime(pitch, at);
  bp.frequency.exponentialRampToValueAtTime(pitch * 0.55, at + 0.13);
  const g = envGain(c, at, 0.005, 0.13, 0.5);
  src.connect(bp).connect(g).connect(c.destination);
  src.start(at);
  src.stop(at + 0.2);
}

export function bark() {
  const c = getCtx();
  const t = c.currentTime;
  playRuff(t, 700);
  playRuff(t + 0.16, 560);
}

// Soft "boop" — settling sit sound.
export function sitThud() {
  const c = getCtx();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(220, t);
  o.frequency.exponentialRampToValueAtTime(90, t + 0.18);
  const g = envGain(c, t, 0.005, 0.22, 0.4);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.3);
}

// Whoosh — for the roll. Sweeping highpass noise.
export function whoosh() {
  const c = getCtx();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = getNoise();
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 4;
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.exponentialRampToValueAtTime(1800, t + 0.6);
  bp.frequency.exponentialRampToValueAtTime(600, t + 0.95);
  const g = envGain(c, t, 0.05, 0.85, 0.35);
  src.connect(bp).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + 1.05);
}

// Twinkle for tricks completed / sparkles.
export function ding() {
  const c = getCtx();
  const t = c.currentTime;
  const tones = [880, 1318]; // A5 + E6
  tones.forEach((freq, i) => {
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = freq;
    const g = envGain(c, t + i * 0.06, 0.005, 0.4, 0.18);
    o.connect(g).connect(c.destination);
    o.start(t + i * 0.06);
    o.stop(t + i * 0.06 + 0.45);
  });
}

// Sparkle — a quick rising chirp.
export function sparkle() {
  const c = getCtx();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(1200, t);
  o.frequency.exponentialRampToValueAtTime(2400, t + 0.15);
  const g = envGain(c, t, 0.005, 0.2, 0.15);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.25);
}

// Bubble pop — single short low-passed click.
export function bubble() {
  const c = getCtx();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(900, t);
  o.frequency.exponentialRampToValueAtTime(300, t + 0.08);
  const g = envGain(c, t, 0.003, 0.09, 0.3);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.12);
}

// Slurp — rising filtered noise with a wet finish.
export function slurp() {
  const c = getCtx();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = getNoise();
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 8;
  bp.frequency.setValueAtTime(600, t);
  bp.frequency.exponentialRampToValueAtTime(1500, t + 0.35);
  const g = envGain(c, t, 0.02, 0.4, 0.28);
  src.connect(bp).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + 0.45);
}

// Crunch — short noise burst, kibble eating.
export function crunch() {
  const c = getCtx();
  const t = c.currentTime;
  for (let i = 0; i < 3; i++) {
    const start = t + i * 0.07;
    const src = c.createBufferSource();
    src.buffer = getNoise();
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    const g = envGain(c, start, 0.002, 0.05, 0.35);
    src.connect(hp).connect(g).connect(c.destination);
    src.start(start);
    src.stop(start + 0.07);
  }
}

// Brushing — soft modulated noise.
export function brushSwoosh() {
  const c = getCtx();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = getNoise();
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 3;
  bp.frequency.setValueAtTime(2400, t);
  bp.frequency.exponentialRampToValueAtTime(900, t + 0.3);
  const g = envGain(c, t, 0.01, 0.35, 0.2);
  src.connect(bp).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + 0.4);
}

// Pat — when the user taps the puppy without a tool.
export function pat() {
  const c = getCtx();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(380, t + 0.1);
  const g = envGain(c, t, 0.003, 0.12, 0.25);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.15);
}
