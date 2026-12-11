/* ==========================================================
   audio.js — every sound is synthesized with the Web Audio API,
   so there are no audio files to load (or to go missing).
   ========================================================== */

let ctx = null;
let master = null;
let humNodes = null;
let muted = false;

/* must be called from a click (browsers block audio until then) */
export function initAudio() {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(ctx.destination);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.05);
}

export function isMuted() {
  return muted;
}

/* ---------- building blocks ---------- */

function noiseBuffer(seconds) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function out(pan = 0) {
  if (!pan) return master;
  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;
  panner.connect(master);
  return panner;
}

function envelope(gainNode, start, peak, attack, release) {
  const g = gainNode.gain;
  g.setValueAtTime(0.0001, start);
  g.exponentialRampToValueAtTime(peak, start + attack);
  g.exponentialRampToValueAtTime(0.0001, start + attack + release);
}

function tone({ type = "sine", freq, endFreq, start = 0, attack = 0.01, release = 0.3, peak = 0.3, pan = 0 }) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + attack + release);
  envelope(gain, t, peak, attack, release);
  osc.connect(gain).connect(out(pan));
  osc.start(t);
  osc.stop(t + attack + release + 0.05);
}

function noise({ start = 0, duration = 0.3, filter = "lowpass", freq = 1000, q = 1, peak = 0.3, attack = 0.005, pan = 0 }) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(duration + 0.1);
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.frequency.value = freq;
  biquad.Q.value = q;
  const gain = ctx.createGain();
  envelope(gain, t, peak, attack, duration);
  src.connect(biquad).connect(gain).connect(out(pan));
  src.start(t);
  src.stop(t + attack + duration + 0.1);
}

/* ---------- ambience ---------- */

export function startHum() {
  if (!ctx || humNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  gain.connect(master);

  const a = ctx.createOscillator();
  a.type = "sine";
  a.frequency.value = 55;
  const b = ctx.createOscillator();
  b.type = "triangle";
  b.frequency.value = 110.6;   // slightly off: gives an uneasy beat
  const bGain = ctx.createGain();
  bGain.gain.value = 0.35;

  a.connect(gain);
  b.connect(bGain).connect(gain);
  a.start();
  b.start();
  humNodes = { a, b, gain };
}

export function stopHum() {
  if (!humNodes) return;
  humNodes.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
  const nodes = humNodes;
  setTimeout(() => { nodes.a.stop(); nodes.b.stop(); }, 800);
  humNodes = null;
}

/* ---------- effects ---------- */

export const sfx = {
  camUp()    { noise({ duration: 0.18, filter: "highpass", freq: 2500, peak: 0.12 }); tone({ type: "square", freq: 1400, release: 0.04, peak: 0.04 }); },
  camDown()  { noise({ duration: 0.14, filter: "highpass", freq: 1800, peak: 0.1 }); },
  camSwitch(){ noise({ duration: 0.22, filter: "bandpass", freq: 3000, q: 0.6, peak: 0.16 }); },
  click()    { tone({ type: "square", freq: 900, release: 0.03, peak: 0.06 }); },
  wrong()    { tone({ type: "square", freq: 160, release: 0.25, peak: 0.12 }); },

  doorClose(side) {
    const pan = side === "left" ? -0.7 : 0.7;
    tone({ type: "sine", freq: 90, endFreq: 40, release: 0.35, peak: 0.6, pan });
    noise({ duration: 0.25, freq: 600, peak: 0.35, pan });
  },
  doorOpen(side) {
    const pan = side === "left" ? -0.7 : 0.7;
    noise({ duration: 0.4, filter: "bandpass", freq: 900, q: 2, peak: 0.12, attack: 0.08, pan });
  },
  lightOn()  { tone({ type: "square", freq: 120, release: 0.12, peak: 0.05 }); },

  /* something hits a closed door and gives up */
  bonk(side) {
    const pan = side === "left" ? -0.8 : 0.8;
    tone({ type: "triangle", freq: 180, endFreq: 120, release: 0.25, peak: 0.5, pan });
    tone({ type: "triangle", freq: 170, endFreq: 110, start: 0.3, release: 0.25, peak: 0.45, pan });
  },

  /* LINE-E's motor, panned toward where it is */
  motor(pan = 0) {
    tone({ type: "sawtooth", freq: 70, endFreq: 95, attack: 0.15, release: 0.7, peak: 0.07, pan });
  },

  /* the 8th graders whispering */
  whisper(pan = 0) {
    for (let i = 0; i < 4; i++) {
      noise({ start: i * 0.16, duration: 0.12, filter: "bandpass", freq: 2400 + i * 300, q: 4, peak: 0.08, pan });
    }
  },

  alarm()    { tone({ type: "square", freq: 880, release: 0.12, peak: 0.08 }); tone({ type: "square", freq: 660, start: 0.18, release: 0.12, peak: 0.08 }); },
  vent()     { noise({ duration: 1.1, filter: "bandpass", freq: 700, q: 0.7, peak: 0.25, attack: 0.1 }); },
  hourChime(){ tone({ freq: 660, release: 0.8, peak: 0.12 }); },

  powerDown() {
    tone({ type: "sawtooth", freq: 220, endFreq: 30, attack: 0.02, release: 2.2, peak: 0.2 });
  },

  elevatorDing() {
    tone({ freq: 1318, release: 1.4, peak: 0.25 });
    tone({ freq: 1046, start: 0.45, release: 1.8, peak: 0.25 });
  },

  /* the big one */
  jumpscare() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 512) - 1;
      curve[i] = Math.tanh(x * 6);
    }
    shaper.curve = curve;
    const gain = ctx.createGain();
    envelope(gain, t, 0.55, 0.01, 1.4);
    shaper.connect(gain).connect(master);

    [1, 1.07, 1.52].forEach((ratio) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(820 * ratio, t);
      osc.frequency.exponentialRampToValueAtTime(140 * ratio, t + 1.3);
      osc.connect(shaper);
      osc.start(t);
      osc.stop(t + 1.5);
    });
    noise({ duration: 1.2, filter: "highpass", freq: 400, peak: 0.45 });
  },

  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, start: i * 0.35, release: 1.2, peak: 0.18 }));
    [523, 659, 784, 1046].forEach((f, i) => tone({ type: "triangle", freq: f / 2, start: i * 0.35, release: 1.2, peak: 0.1 }));
  },
};
