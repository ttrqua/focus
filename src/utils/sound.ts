let ctx: AudioContext | null = null;
let enabled = true;

export const setSoundEnabled = (v: boolean) => { enabled = v; };

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, at: number, dur: number, gain = 0.05, type: OscillatorType = "sine") {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + at);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + at);
  o.stop(c.currentTime + at + dur + 0.05);
}

export const playDone = () => { tone(660, 0, 0.12, 0.045, "triangle"); tone(990, 0.07, 0.16, 0.04, "triangle"); };
export const playChime = () => { tone(523, 0, 0.3, 0.05); tone(659, 0.12, 0.3, 0.05); tone(784, 0.24, 0.5, 0.05); };
export const playClick = () => { tone(340, 0, 0.05, 0.025, "square"); };
export const playError = () => { tone(220, 0, 0.2, 0.04, "sawtooth"); tone(180, 0.12, 0.25, 0.035, "sawtooth"); };