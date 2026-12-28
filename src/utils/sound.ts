/**
 * Мягкие «стеклянные» звуки интерфейса.
 * Всё синтезируется на лету через Web Audio: чистые тона с короткой атакой,
 * срезом резких гармоник и лёгкой реверберацией. Файлов в бандле нет,
 * а звук остаётся тихим и не отвлекает от работы.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let reverbIn: GainNode | null = null;
let enabled = true;

export const setSoundEnabled = (v: boolean) => { enabled = v; };

function impulse(c: AudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const fadeIn = i < 300 ? i / 300 : 1;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * fadeIn;
    }
  }
  return buf;
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const Ctor = w.AudioContext || w.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();

      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);

      // Короткий «воздушный» хвост, как у стекла в тихой комнате.
      reverbIn = ctx.createGain();
      reverbIn.gain.value = 1;
      const convolver = ctx.createConvolver();
      convolver.buffer = impulse(ctx, 1.1, 2.8);
      const wet = ctx.createGain();
      wet.gain.value = 0.16;
      reverbIn.connect(convolver).connect(wet).connect(master);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

type ToneOpts = {
  gain?: number;
  type?: OscillatorType;
  attack?: number;
  glideTo?: number;
  /** Доля сигнала, уходящая в реверберацию (0–1). */
  reverb?: number;
};

function tone(freq: number, at: number, dur: number, opts: ToneOpts = {}) {
  const c = ac();
  if (!c || !master) return;
  try {
    const { gain = 0.03, type = "sine", attack = 0.012, glideTo, reverb = 0.35 } = opts;
    const t0 = c.currentTime + at;

    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur * 0.85);

    // Тёплый срез: убираем резкие верхние гармоники, оставляя чистый «стеклянный» тон.
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(6200, Math.max(1400, freq * 6)), t0);
    filter.Q.value = 0.4;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(filter).connect(g).connect(master);
    if (reverbIn && reverb > 0) {
      const send = c.createGain();
      send.gain.value = reverb;
      g.connect(send).connect(reverbIn);
    }
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Аудио — необязательное украшение: без него интерфейс работает как обычно.
  }
}

/** Тихий стеклянный «ток» — клик, выбор, перетаскивание. */
export const playClick = () => {
  tone(1040, 0, 0.055, { gain: 0.018, attack: 0.004, glideTo: 780, reverb: 0.18 });
  tone(2080, 0, 0.03, { gain: 0.005, attack: 0.003, reverb: 0.1 });
};

/** Задача выполнена: две светлые ноты вверх (квинта) — мягкое подтверждение. */
export const playDone = () => {
  tone(587.33, 0, 0.24, { gain: 0.032, attack: 0.008 }); // D5
  tone(880, 0.09, 0.42, { gain: 0.03, attack: 0.01 }); // A5
  tone(1174.66, 0.09, 0.26, { gain: 0.011, attack: 0.01 }); // D6 — тихий обертон
};

/** Завершение помодоро / напоминание: тёплое арпеджио C-мажор. */
export const playChime = () => {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((f, i) => {
    tone(f, i * 0.11, 1.05 - i * 0.08, { gain: i === 3 ? 0.019 : 0.03, attack: 0.02, reverb: 0.5 });
  });
  tone(261.63, 0, 1.2, { gain: 0.021, type: "triangle", attack: 0.04, reverb: 0.3 }); // тёплая опора C4
  tone(1318.51, 0.36, 0.9, { gain: 0.011, attack: 0.03, reverb: 0.55 }); // E6 — стеклянный отблеск
};

/** Мягкая ошибка: короткий нисходящий тон без резких гармоник. */
export const playError = () => {
  tone(329.63, 0, 0.2, { gain: 0.026, type: "triangle", glideTo: 246.94, attack: 0.01, reverb: 0.15 });
  tone(196, 0.09, 0.28, { gain: 0.018, glideTo: 164.81, attack: 0.012, reverb: 0.15 });
};
