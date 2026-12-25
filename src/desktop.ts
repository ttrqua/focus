/* Мост к Tauri. В браузере isDesktop=false и ничего из этого не вызывается. */
import type { AppState } from "./types";
import { fmtTime } from "./utils/date";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";


type Invoke = <T = void>(cmd: string, args?: unknown, options?: { headers: Record<string, string> }) => Promise<T>;
const tauri = (): { core: { invoke: Invoke } } | undefined =>
  typeof window === "undefined" ? undefined : (window as any).__TAURI__;

export const isDesktop = !!tauri();
export const invoke: Invoke = (cmd, args, options) => {
  const api = tauri();
  return api ? api.core.invoke(cmd, args, options) : Promise.reject(new Error("только в приложении"));
};
export type UpdatePhase = "checking" | "downloading" | "installing" | "done" | "idle";

export interface UpdateProgress {
  phase: UpdatePhase;
  percent?: number;
  version?: string;
  error?: string;
}

type UpdateCb = (p: UpdateProgress) => void;
const updateCbs = new Set<UpdateCb>();
export function onUpdateProgress(cb: UpdateCb): () => void {
  updateCbs.add(cb);
  return () => { updateCbs.delete(cb); };
}
function emitUpdate(p: UpdateProgress) {
  updateCbs.forEach((cb) => cb(p));
}

export function syncReminders(state: AppState) {
  const items: { id: string; at: number; title: string; body: string }[] = [];
  if (state.settings.notifications) {
    const oldest = Date.now() - 12 * 3_600_000; // пропущенные за ночь тоже покажем
    for (const t of state.tasks) {
      if (!t.due || t.reminderMin == null || t.status === "done" || t.deletedAt || t.archived) continue;
      const at = t.due - t.reminderMin * 60_000;
      if (at > oldest) items.push({ id: t.id, at, title: t.title, body: `Срок: ${fmtTime(t.due)}` });
    }
    const p = state.pomo;
    if (p.running && p.endsAt) {
      items.push({ id: "pomo", at: p.endsAt, title: p.phase === "focus" ? "Фокус завершён" : "Перерыв окончен", body: p.phase === "focus" ? "Пора отдохнуть" : "Можно продолжать" });
    }
  }
  void invoke("set_reminders", { items }).catch(() => {});
}

/** Тот же интерфейс, что у SpeechRecognition, но запись распознаёт локальный Whisper. */
export class WhisperRecognizer {
  lang = "ru-RU";
  interimResults = false;
  maxAlternatives = 1;
  onresult: ((e: { results: { transcript: string }[][] }) => void) | null = null;
  onerror: (() => void) | null = null;
  onend: (() => void) | null = null;
  onprocessing: (() => void) | null = null;
  private recorder: MediaRecorder | null = null;
  private aborted = false;
  private timer = 0;

  start() {
    this.aborted = false;
    void this.record().catch(() => { this.onerror?.(); });
  }
  stop() { if (this.recorder?.state === "recording") this.recorder.stop(); }
  abort() { this.aborted = true; this.stop(); }

  private async record() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const release = () => stream.getTracks().forEach((t) => t.stop());
    if (this.aborted) { release(); return; }
    const chunks: Blob[] = [];
    this.recorder = new MediaRecorder(stream);
    this.recorder.ondataavailable = (e) => chunks.push(e.data);
    this.recorder.onstop = async () => {
      window.clearTimeout(this.timer);
      release();
      if (this.aborted) return;
      this.onprocessing?.();
      try {
        const context = new AudioContext({ sampleRate: 16_000 });
        const audio = await context.decodeAudioData(await new Blob(chunks).arrayBuffer());
        const samples = audio.getChannelData(0);
        void context.close();
        const pcm = new Int16Array(samples.length);
        samples.forEach((v, i) => { pcm[i] = Math.max(-1, Math.min(1, v)) * 32767; });
        const text = await invoke<string>("transcribe", new Uint8Array(pcm.buffer), { headers: { lang: this.lang.slice(0, 2) } });
        if (this.aborted) return;
        if (text && !/^\[.*\]$|^\(.*\)$/.test(text)) this.onresult?.({ results: [[{ transcript: text }]] });
        else this.onerror?.();
      } catch {
        this.onerror?.();
      }
      this.onend?.();
    };
    this.recorder.start();
    this.timer = window.setTimeout(() => this.stop(), 30_000);
  }
}

export async function checkForUpdates(
  onProgress?: (percent: number, phase: "downloading" | "installing") => void
): Promise<void> {
  if (!isDesktop) return;
  try {
    const update = await check();
    if (!update) return;

    const yes = window.confirm(
      `Доступна версия ${update.version}.\n\n${update.body ?? ""}\n\nОбновить сейчас?`
    );
    if (!yes) return;

    let total = 0;
    let downloaded = 0;

    await update.downloadAndInstall((event) => {
      switch (event.event) {
        case "Started":
          total = event.data.contentLength ?? 0;
          onProgress?.(0, "downloading");
          break;
        case "Progress":
          downloaded += event.data.chunkLength;
          if (total > 0) onProgress?.(Math.min(100, (downloaded / total) * 100), "downloading");
          break;
        case "Finished":
          onProgress?.(100, "installing");
          break;
      }
    });
    await relaunch();
  } catch (e) {
    console.error("Ошибка проверки обновлений:", e);
  }
}