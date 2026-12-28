/* Мост к Tauri. В браузере isDesktop=false и ничего из этого не вызывается. */
import type { AppState } from "./types";
import { fmtTime } from "./utils/date";
import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

type Invoke = <T = void>(cmd: string, args?: unknown, options?: { headers: Record<string, string> }) => Promise<T>;

// withGlobalTauri выключен: работаем через @tauri-apps/api, но проверку
// оставляем терпимой к тестовым заглушкам, где выставлен только __TAURI__.
export const isDesktop =
  typeof window !== "undefined" &&
  ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);

export const invoke: Invoke = (cmd, args, options) => {
  if (!isDesktop) return Promise.reject(new Error("только в приложении"));
  return tauriInvoke(cmd, args as Record<string, unknown> | Uint8Array | undefined, options) as Promise<never>;
};
export type UpdatePhase = "checking" | "downloading" | "installing" | "done" | "error" | "idle";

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

export interface ScheduledReminder {
  id: string;
  at: number;
  title: string;
  body: string;
  taskId?: string;
  /** Для повторяющихся напоминаний о просрочке: интервал повтора, мс. */
  repeatMs?: number;
}

/**
 * Собирает список напоминаний для системного планировщика Rust:
 * напоминания до дедлайна, абсолютные (снуз / «напомнить в 15:00»),
 * повторные о просрочке и завершение помодоро.
 */
export function buildReminders(state: AppState, now = Date.now()): ScheduledReminder[] {
  const items: ScheduledReminder[] = [];
  const oldest = now - 12 * 3_600_000; // пропущенные за ночь тоже покажем
  for (const t of state.tasks) {
    if (t.status === "done" || t.deletedAt || t.archived) continue;
    if (t.reminderAt != null && t.reminderAt > oldest) {
      items.push({
        id: `abs@${t.id}@${Math.round(t.reminderAt)}`, at: t.reminderAt,
        title: t.title, body: `Напоминание на ${fmtTime(t.reminderAt)}`, taskId: t.id,
      });
    }
    if (t.due != null && t.reminderMin != null) {
      const at = t.due - t.reminderMin * 60_000;
      // В ключе — время срабатывания: перенос срока той же задачи даст новое напоминание.
      if (at > oldest) {
        items.push({
          id: `due@${t.id}@${Math.round(at)}`, at,
          title: t.title, body: `Срок: ${fmtTime(t.due)}`, taskId: t.id,
        });
      }
    }
    if (t.due != null && t.reminderRepeatMin != null && t.reminderRepeatMin > 0 && t.due > now - 7 * 86_400_000) {
      items.push({
        id: `rep@${t.id}`, at: t.due,
        title: `Просрочено: ${t.title}`,
        body: t.hasTime ? `Срок был в ${fmtTime(t.due)}` : "Срок прошёл",
        taskId: t.id,
        repeatMs: Math.max(1, t.reminderRepeatMin) * 60_000,
      });
    }
  }
  const p = state.pomo;
  if (state.settings.notifications && p.running && p.endsAt) {
    items.push({
      id: `pomo@${Math.round(p.endsAt)}`, at: p.endsAt,
      title: p.phase === "focus" ? "Фокус завершён" : "Перерыв окончен",
      body: p.phase === "focus" ? "Пора отдохнуть" : "Можно продолжать",
    });
  }
  return items;
}

export function syncReminders(state: AppState) {
  const items = state.settings.notifications ? buildReminders(state) : [];
  void invoke("set_reminders", { items }).catch(() => {});
}

/** Тот же интерфейс, что у SpeechRecognition, но запись распознаёт локальный Whisper. */
export class WhisperRecognizer {
  lang = "ru-RU";
  /** Какую модель Whisper просить у Rust: tiny | base | small. */
  model: "tiny" | "base" | "small" = "base";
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
        const text = await invoke<string>("transcribe", new Uint8Array(pcm.buffer), {
          headers: { lang: this.lang.slice(0, 2), model: this.model },
        });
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

let updateBusy = false;

export async function checkForUpdates(
  onProgress?: (percent: number, phase: "downloading" | "installing") => void
): Promise<void> {
  if (!isDesktop || updateBusy) return;
  updateBusy = true;
  let version: string | undefined;
  try {
    emitUpdate({ phase: "checking" });
    const update = await check();
    if (!update) {
      emitUpdate({ phase: "idle" });
      return;
    }
    version = update.version;

    const yes = window.confirm(
      `Доступна версия ${update.version}.\n\n${update.body ?? ""}\n\nОбновить сейчас?`
    );
    if (!yes) {
      emitUpdate({ phase: "idle" });
      return;
    }

    let total = 0;
    let downloaded = 0;
    const report = (percent: number, phase: "downloading" | "installing") => {
      onProgress?.(percent, phase);
      emitUpdate({ phase, percent: Math.round(percent), version });
    };

    report(0, "downloading");
    await update.downloadAndInstall((event) => {
      switch (event.event) {
        case "Started":
          total = event.data.contentLength ?? 0;
          report(0, "downloading");
          break;
        case "Progress":
          downloaded += event.data.chunkLength;
          if (total > 0) report(Math.min(100, (downloaded / total) * 100), "downloading");
          break;
        case "Finished":
          report(100, "installing");
          break;
      }
    });
    emitUpdate({ phase: "done", percent: 100, version });
    await relaunch();
  } catch (e) {
    console.error("Ошибка проверки обновлений:", e);
    emitUpdate({ phase: "error", version, error: e instanceof Error ? e.message : String(e) });
    window.setTimeout(() => emitUpdate({ phase: "idle" }), 8000);
  } finally {
    updateBusy = false;
  }
}
