import { invoke, isDesktop } from "./desktop";

// Ловим «Фокус» в начале фразы, допуская «Привет, », «Окей, », знаки препинания
const WAKE_RE =
  /^(?:[^\p{L}\p{N}]*(?:ну|привет|эй|окей|ок|слушай)[^\p{L}\p{N}]*)*[^\p{L}\p{N}]*(?:фокус|покус|вокус|фокусе|фокуса|focus)(?![\p{L}])[\s,.:;!?\-]*/iu;

export function stripWakeWord(text: string): string {
  return text.replace(WAKE_RE, "").trim();
}
export function hasWakeWord(text: string): boolean {
  return WAKE_RE.test(text.trim());
}

export interface WakeWordOptions {
  lang?: string;
  silenceMs?: number;
  activationPauseMs?: number;
  onCommand: (text: string) => void;
  onActivation?: () => void;
  onError?: (e: unknown) => void;
  onStateChange?: (state: "idle" | "hearing" | "recognizing" | "command" | "disabled") => void;
}

export class WakeWordListener {
  private opts: Required<Pick<WakeWordOptions, "lang" | "silenceMs" | "activationPauseMs">> & WakeWordOptions;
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

  constructor(opts: WakeWordOptions) {
    this.opts = { lang: "ru", silenceMs: 5000, activationPauseMs: 1000, ...opts };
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
      const proc = this.ctx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = (e) => this.onChunk(e.inputBuffer.getChannelData(0));
      this.src.connect(proc);
      proc.connect(this.ctx.destination);
      this.proc = proc;
      this.running = true;
      this.calibrating = true;
      this.calibration = [];
      this.opts.onStateChange?.("idle");
      console.log("[wake] started");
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
    this.phase = "idle";
    this.opts.onStateChange?.("disabled");
  }

  private rms(s: Float32Array): number {
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += s[i] * s[i];
    return Math.sqrt(sum / s.length);
  }

  private onChunk(samples: Float32Array) {
    if (this.processing || !this.ctx) return;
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

    const speaking = level > this.noiseFloor * 1.5 + 0.002;

    if (this.phase === "idle") {
      if (speaking) {
        this.phase = "hearing";
        this.buf = new Float32Array(0);
        this.appendChunk(samples);
        this.lastVoiceAt = now;
        this.opts.onStateChange?.("hearing");
      }
      return;
    }

    this.appendChunk(samples);
    if (speaking) this.lastVoiceAt = now;

    const pauseLimit = this.phase === "hearing" ? this.opts.activationPauseMs : this.opts.silenceMs;
    if (now - this.lastVoiceAt >= pauseLimit) {
      void this.flush();
      return;
    }
    const maxLen = (this.phase === "command" ? 30 : 10) * 16000;
    if (this.buf.length > maxLen) void this.flush();
  }

  private appendChunk(samples: Float32Array) {
    if (!this.ctx) return;
    const rate = this.ctx.sampleRate;
    const rs = rate === 16000 ? samples : resampleTo16k(samples, rate);
    const next = new Float32Array(this.buf.length + rs.length);
    next.set(this.buf);
    next.set(rs, this.buf.length);
    this.buf = next;
  }

  private async flush() {
    if (this.processing) return;
    if (this.buf.length < 1600) {
      this.buf = new Float32Array(0);
      this.phase = "idle";
      this.opts.onStateChange?.("idle");
      return;
    }
    this.processing = true;
    const phaseBefore = this.phase;
    const trimmed = trimAndNormalize(this.buf, this.noiseFloor);
    this.buf = new Float32Array(0);
    this.opts.onStateChange?.("recognizing");
    try {
      const pcm = floatToInt16(trimmed);
      const text = (await invoke<string>("transcribe", new Uint8Array(pcm.buffer), {
        headers: { lang: this.opts.lang },
      })) || "";
      const clean = text.trim();
      console.log("[wake] whisper:", JSON.stringify(clean), "phaseBefore:", phaseBefore, "match:", hasWakeWord(clean));

      if (phaseBefore === "hearing") {
        if (hasWakeWord(clean)) {
          const rest = stripWakeWord(clean);
          if (rest.length >= 2) {
            this.phase = "idle";
            this.buf = new Float32Array(0);
            this.opts.onCommand(rest);
          } else {
            this.phase = "command";
            this.buf = new Float32Array(0);
            this.lastVoiceAt = Date.now(); // сброс таймера, чтобы не сработал сразу
            this.opts.onActivation?.();
          }
        } else {
          this.phase = "idle";
        }
      } else if (phaseBefore === "command") {
        const rest = stripWakeWord(clean) || clean;
        if (rest.length >= 2 && !/^[\s.,!?-]*$/.test(rest)) {
          this.opts.onCommand(rest);
        }
        this.phase = "idle";
        this.buf = new Float32Array(0);
      }
    } catch (e) {
      this.opts.onError?.(e);
      this.phase = "idle";
    } finally {
      this.processing = false;
      this.opts.onStateChange?.(this.phase === "idle" ? "idle" : "command");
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