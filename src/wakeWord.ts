import { invoke, isDesktop } from "./desktop";

// «Фокус» может стоять в любом месте фразы
const WAKE_CORE = /(?:фокус|покус|вокус|фокусе|фокуса|focus)(?![\p{L}])/iu;
// «Фокус» в начале (с возможным «привет/окей/…» и пунктуацией)
const WAKE_START =
  /^(?:[^\p{L}\p{N}]*(?:ну|привет|эй|окей|ок|слушай)[^\p{L}\p{N}]*)*[^\p{L}\p{N}]*(?:фокус|покус|вокус|фокусе|фокуса|focus)(?![\p{L}])[\s,.:;!?\-]*/iu;

const HALLUCINATIONS = [
  /^спасибо[.!?]*$/i,
  /^спасибо за (просмотр|внимание)[.!?]*$/i,
  /^продолжение следует[.!?]*$/i,
  /^субтитры.*$/i,
  /^редактор субтитров.*$/i,
  /^корректор.*$/i,
  /^\[.*\]$/,
  /^\(.*\)$/,
];

function isHallucination(t: string): boolean {
  const s = t.trim();
  if (!s || s.length < 2) return true;
  return HALLUCINATIONS.some((re) => re.test(s));
}

export function stripWakeWord(text: string): string {
  const s = text.trim();
  const mStart = WAKE_START.exec(s);
  if (mStart) return s.slice(mStart[0].length).trim();

  const mAny = WAKE_CORE.exec(s);
  if (mAny) {
    return s
      .slice(mAny.index + mAny[0].length)
      .replace(/^[\s,.:;!?\-]+/, "")
      .trim();
  }
  return s;
}

export function hasWakeWord(text: string): boolean {
  return WAKE_CORE.test(text.trim());
}

export interface WakeWordOptions {
  lang?: string;
  /** Модель Whisper: tiny | base | small (по умолчанию base). */
  model?: string;
  silenceMs?: number;
  activationPauseMs?: number;
  onCommand: (text: string) => void;
  onActivation?: () => void;
  onError?: (e: unknown) => void;
  onStateChange?: (state: "idle" | "hearing" | "recognizing" | "command" | "disabled") => void;
}

export class WakeWordListener {
  private opts: Required<Pick<WakeWordOptions, "lang" | "model" | "silenceMs" | "activationPauseMs">> & WakeWordOptions;
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private proc: ScriptProcessorNode | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private running = false;
  private phase: "idle" | "hearing" | "command" = "idle";
  private buf: Float32Array = new Float32Array(0);
  private lastVoiceAt = 0;
  private noiseFloor = 0.005;
  private calibration: number[] = [];
  private calibrating = true;
  private processing = false;
  private speechSamples = 0;
  /** Куски звука, пришедшие пока Whisper распознаёт предыдущий фрагмент. */
  private pending: Float32Array[] = [];

  constructor(opts: WakeWordOptions) {
    this.opts = { lang: "ru", model: "base", silenceMs: 5000, activationPauseMs: 1000, ...opts };
  }

  async start() {
    if (!isDesktop || this.running) return;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      this.ctx = new AudioContext({ sampleRate: 16000 });
      if (this.ctx.state === "suspended") await this.ctx.resume().catch(() => {});
      this.src = this.ctx.createMediaStreamSource(this.stream);
      const proc = this.ctx.createScriptProcessor(1024, 1, 1);
      proc.onaudioprocess = (e) => this.onChunk(e.inputBuffer.getChannelData(0));
      this.src.connect(proc);
      proc.connect(this.ctx.destination);
      this.proc = proc;
      this.running = true;
      this.calibrating = true;
      this.calibration = [];
      this.speechSamples = 0;
      this.opts.onStateChange?.("idle");
    } catch (e) {
      this.opts.onError?.(e);
    }
  }

  stop() {
    if (this.proc) { try { this.proc.onaudioprocess = null; this.proc.disconnect(); } catch {} }
    if (this.src) { try { this.src.disconnect(); } catch {} }
    if (this.stream) { try { this.stream.getTracks().forEach((t) => t.stop()); } catch {} }
    if (this.ctx) { try { void this.ctx.close(); } catch {} }
    this.proc = null; this.src = null; this.stream = null; this.ctx = null;
    this.running = false;
    this.buf = new Float32Array(0);
    this.pending = [];
    this.phase = "idle";
    this.speechSamples = 0;
    this.opts.onStateChange?.("disabled");
  }

  private rms(s: Float32Array): number {
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += s[i] * s[i];
    return Math.sqrt(sum / s.length);
  }

  private onChunk(samples: Float32Array) {
    if (!this.ctx) return;
    // Пока Whisper думает, не теряем звук: копим и обработаем после ответа.
    if (this.processing) {
      if (this.pending.length < 30) this.pending.push(new Float32Array(samples));
      return;
    }
    const now = Date.now();
    const level = this.rms(samples);

    if (this.calibrating) {
      this.calibration.push(level);
      if (this.calibration.length >= 12) {
        const sorted = [...this.calibration].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        this.noiseFloor = Math.max(0.003, Math.min(0.012, median * 2 + 0.003));
        this.calibrating = false;
      }
      return;
    }

    const speaking = level > this.noiseFloor * 2.2 + 0.004;

    if (this.phase === "idle") {
      if (speaking) {
        this.phase = "hearing";
        this.buf = new Float32Array(0);
        this.speechSamples = 0;
        const added = this.appendChunk(samples);
        this.speechSamples = added;
        this.lastVoiceAt = now;
        this.opts.onStateChange?.("hearing");
      }
      return;
    }

    const added = this.appendChunk(samples);
    if (speaking) {
      this.lastVoiceAt = now;
      this.speechSamples += added;
    }

    if (this.phase === "command" && !speaking && now - this.lastVoiceAt > 10_000) {
      this.phase = "idle";
      this.buf = new Float32Array(0);
      this.speechSamples = 0;
      this.opts.onStateChange?.("idle");
      return;
    }

    const pauseLimit = this.phase === "hearing" ? this.opts.activationPauseMs : this.opts.silenceMs;
    if (now - this.lastVoiceAt >= pauseLimit) {
      void this.flush();
      return;
    }
    const maxLen = (this.phase === "command" ? 30 : 10) * 16000;
    if (this.buf.length > maxLen) void this.flush();
  }

  private appendChunk(samples: Float32Array): number {
    if (!this.ctx) return 0;
    const rate = this.ctx.sampleRate;
    const rs = rate === 16000 ? samples : resampleTo16k(samples, rate);
    const next = new Float32Array(this.buf.length + rs.length);
    next.set(this.buf);
    next.set(rs, this.buf.length);
    this.buf = next;
    return rs.length;
  }

  private async flush() {
    if (this.processing) return;
    const phaseBefore = this.phase;
    const minSpeech = 16000 * 0.4;

    if (this.buf.length < 1600 || this.speechSamples < minSpeech) {
      this.buf = new Float32Array(0);
      this.speechSamples = 0;
      this.phase = "idle";
      this.opts.onStateChange?.("idle");
      return;
    }

    this.processing = true;
    const trimmed = trimAndNormalize(this.buf, this.noiseFloor);
    this.buf = new Float32Array(0);
    this.speechSamples = 0;
    this.opts.onStateChange?.("recognizing");

    try {
      const pcm = floatToInt16(trimmed);
      const text = (await invoke<string>("transcribe", new Uint8Array(pcm.buffer), {
        headers: { lang: this.opts.lang, model: this.opts.model },
      })) || "";
      const clean = text.trim();

      if (phaseBefore === "hearing") {
        if (hasWakeWord(clean)) {
          const rest = stripWakeWord(clean);
          if (rest.length >= 2 && !isHallucination(rest)) {
            this.phase = "idle";
            this.buf = new Float32Array(0);
            this.speechSamples = 0;
            this.opts.onCommand(rest);
          } else {
            this.phase = "command";
            this.buf = new Float32Array(0);
            this.speechSamples = 0;
            this.lastVoiceAt = Date.now();
            this.opts.onActivation?.();
          }
        } else {
          this.phase = "idle";
        }
      } else if (phaseBefore === "command") {
        const rest = clean; // активатор уже сказан раньше — не режем «фокус» из команды
        if (rest.length >= 2 && !isHallucination(rest)) {
          this.opts.onCommand(rest);
        }
        this.phase = "idle";
        this.buf = new Float32Array(0);
        this.speechSamples = 0;
      }
    } catch (e) {
      this.opts.onError?.(e);
      this.phase = "idle";
      this.buf = new Float32Array(0);
      this.speechSamples = 0;
    } finally {
      this.processing = false;
      this.opts.onStateChange?.(this.phase === "idle" ? "idle" : "command");
      const queued = this.pending;
      this.pending = [];
      for (const chunk of queued) this.onChunk(chunk);
    }
  }
}

function resampleTo16k(input: Float32Array, fromRate: number): Float32Array {
  const ratio = fromRate / 16000;
  if (Math.abs(ratio - 3) < 0.02) {
    const out = new Float32Array(Math.floor(input.length / 3));
    for (let i = 0, j = 0; j < out.length; i += 3, j++) {
      out[j] = (input[i] + input[i + 1] + input[i + 2]) / 3;
    }
    return out;
  }
  const outLen = Math.floor(input.length / ratio);
  const out = new Float32Array(outLen);
  for (let j = 0; j < outLen; j++) {
    const pos = j * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = input[idx] ?? 0;
    const b = input[idx + 1] ?? a;
    out[j] = a + (b - a) * frac;
  }
  return out;
}

function trimAndNormalize(buf: Float32Array, noiseFloor: number): Float32Array {
  const thr = noiseFloor * 1.5;
  let start = 0, end = buf.length - 1;
  while (start < buf.length && Math.abs(buf[start]) < thr) start++;
  while (end > start && Math.abs(buf[end]) < thr) end--;
  const pad = 1600;
  const s = Math.max(0, start - pad);
  const e = Math.min(buf.length, end + pad + 1);
  const slice = buf.subarray(s, e);
  let peak = 0;
  for (let i = 0; i < slice.length; i++) { const v = Math.abs(slice[i]); if (v > peak) peak = v; }
  const gain = peak > 0 ? Math.min(5, 0.9 / peak) : 1;
  const out = new Float32Array(slice.length);
  for (let i = 0; i < slice.length; i++) out[i] = slice[i] * gain;
  return out;
}

function floatToInt16(f: Float32Array): Int16Array {
  const out = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) out[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
  return out;
}