import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import {
  isDesktop,
  syncReminders,
  invoke,
  checkForUpdates,
  onUpdateProgress,
  type UpdateProgress,
} from "./desktop";
import { StoreProvider, useStore } from "./store";
import Sidebar from "./components/Sidebar";
import TopBar, { isTaskSection } from "./components/TopBar";
import { Alerts, BulkBar, Editor } from "./components/Extras";
import Welcome from "./components/Welcome";
import QuickAdd from "./components/QuickAdd";
import TaskDrawer from "./components/TaskDrawer";
import CommandPalette from "./components/CommandPalette";
import VoiceModal from "./components/VoiceModal";
import FocusOverlay from "./components/FocusOverlay";
import Toasts from "./components/Toasts";
import ListView from "./views/ListView";
import KanbanView from "./views/KanbanView";
import CalendarView from "./views/CalendarView";
import TimelineView from "./views/TimelineView";
import AnalyticsView from "./views/AnalyticsView";
import SettingsView from "./views/SettingsView";
import ArchitectureView from "./views/ArchitectureView";
import NotesView from "./views/NotesView";
import OverviewView from "./views/OverviewView";
import { WakeWordListener } from "./wakeWord";

type WakeState = "idle" | "hearing" | "recognizing" | "command" | "disabled";

interface AssetsProgress {
  phase: string;
  file?: string;
  percent: number;
}

function isTyping(e: KeyboardEvent): boolean {
  const el = e.target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

function Shell() {
  const { state, dispatch, api } = useStore();
  const quickRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const taskSection = isTaskSection(state.section.kind);
  const sectionKey = JSON.stringify(state.section);
  const [wakeState, setWakeState] = useState<WakeState>("idle");
  const [upd, setUpd] = useState<UpdateProgress>({ phase: "idle" });
  const [assets, setAssets] = useState<AssetsProgress | null>(null);

  // Прогресс автообновления (плагин updater)
  useEffect(() => onUpdateProgress(setUpd), []);

  // Проверка обновлений при старте и раз в 4 часа
  useEffect(() => {
    if (!isDesktop) return;
    void checkForUpdates();

    const timer = setInterval(() => {
      void checkForUpdates();
    }, 4 * 60 * 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  // Первый запуск после обновления или смена модели: докачиваем Whisper и CUDA.
  useEffect(() => {
    if (!isDesktop) return;
    let unlisten: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const off = await listen<AssetsProgress>("assets:progress", (e) => {
          if (cancelled) return;
          if (e.payload.phase === "done") setAssets(null);
          else setAssets(e.payload);
        });
        if (cancelled) { off(); return; }
        unlisten = off;

        await invoke<string>("ensure_assets", { model: state.settings.whisperModel });
      } catch (err) {
        console.error("assets:", err);
        if (!cancelled) {
          setAssets(null);
          api.toast("Не удалось загрузить Whisper — голос может не работать", "danger");
        }
      }
    })();

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [api, state.settings.whisperModel]);

  // Горячие клавиши
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        dispatch({ type: "ui", patch: { paletteOpen: !state.paletteOpen, paletteMode: "all" } });
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ" && !e.shiftKey && !isTyping(e)) {
        e.preventDefault();
        dispatch({ type: "undo" });
        return;
      }
      if (e.key === "Escape") {
        dispatch({ type: "ui", patch: { selection: [], sidebarOpen: false } });
        return;
      }
      if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "n" || e.key === "т") {
        e.preventDefault();
        if (isTaskSection(state.section.kind) && quickRef.current) quickRef.current.focus();
        else dispatch({ type: "ui", patch: { selectedTaskId: "new" } });
      }
      if (e.key === "/") {
        e.preventDefault();
        dispatch({ type: "ui", patch: { paletteOpen: true, paletteMode: "commands" } });
      }
      if (e.key === "v" || e.key === "м") {
        e.preventDefault();
        dispatch({ type: "ui", patch: { voiceOpen: true } });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [dispatch, state.paletteOpen, state.section.kind]);

  useEffect(() => {
    if (isDesktop) syncReminders(state);
  }, [state.tasks, state.settings.notifications, state.pomo.running, state.pomo.endsAt]);

  // Глобальная клавиша и пункт меню в трее: Rust присылает событие "fokus:quick".
  useEffect(() => {
    const quick = () =>
      dispatch({
        type: "ui",
        patch: { paletteOpen: false, voiceOpen: false, focusMode: false, editor: null, selectedTaskId: "new" },
      });
    window.addEventListener("fokus:quick", quick);
    let off: (() => void) | undefined;
    let cancelled = false;
    if (isDesktop) {
      void listen("fokus:quick", quick)
        .then((un) => { if (cancelled) un(); else off = un; })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      window.removeEventListener("fokus:quick", quick);
      off?.();
    };
  }, [dispatch]);

  // Wake word (свободные руки). Не запускаем, пока докачиваются ассеты.
  const wakeRef = useRef<WakeWordListener | null>(null);

  // Трей/уведомления: «Добавить из буфера обмена» и кнопки действий в напоминаниях.
  useEffect(() => {
    const handleClip = (text: unknown) => api.captureFromText(typeof text === "string" ? text : "");
    const handleNotify = (payload: unknown) => {
      const p = payload as { action?: unknown; taskId?: unknown } | null;
      if (typeof p?.action !== "string") return;
      api.handleNotificationAction(p.action, typeof p.taskId === "string" ? p.taskId : null);
    };
    const onClip = (e: Event) => handleClip((e as CustomEvent).detail);
    const onNotify = (e: Event) => handleNotify((e as CustomEvent).detail);
    window.addEventListener("fokus:clipboard", onClip);
    window.addEventListener("fokus:notify-action", onNotify);
    let offClip: (() => void) | undefined;
    let offNotify: (() => void) | undefined;
    let cancelled = false;
    if (isDesktop) {
      void listen<string>("fokus:clipboard", (e) => handleClip(e.payload))
        .then((un) => { if (cancelled) un(); else offClip = un; })
        .catch(() => {});
      void listen<{ action: string; taskId?: string | null }>("fokus:notify-action", (e) => handleNotify(e.payload))
        .then((un) => { if (cancelled) un(); else offNotify = un; })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      window.removeEventListener("fokus:clipboard", onClip);
      window.removeEventListener("fokus:notify-action", onNotify);
      offClip?.();
      offNotify?.();
    };
  }, [api]);

  useEffect(() => {
    if (!isDesktop || !state.settings.handsFree || state.voiceOpen || assets !== null) {
      wakeRef.current?.stop();
      wakeRef.current = null;
      setWakeState("disabled");
      return;
    }
    if (!wakeRef.current) {
      wakeRef.current = new WakeWordListener({
        lang: state.settings.whisperLang,
        model: state.settings.whisperModel,
        silenceMs: state.settings.wakeSilenceSec * 1000,
        onCommand: (text) => {
          void api.handleVoiceCommand(text);
        },
        onActivation: () => {
          api.toast("Слушаю…", "info");
        },
        onStateChange: (st) => {
          setWakeState(st);
          console.log("[wake] state:", st);
        },
        onError: (e) => {
          console.error("wake word:", e);
        },
      });
      void wakeRef.current.start();
    }
    return () => {
      wakeRef.current?.stop();
      wakeRef.current = null;
    };
  }, [
    isDesktop,
    state.settings.handsFree,
    state.settings.whisperLang,
    state.settings.whisperModel,
    state.settings.wakeSilenceSec,
    state.voiceOpen,
    assets,
    api,
  ]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [sectionKey, state.view]);

  const view = state.view;
  const fullHeight = (taskSection && view !== "list") || state.section.kind === "notes";

  return (
    <div className="relative z-10 flex h-full">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <Alerts />
        <div
          ref={scrollRef}
          className={`flex min-h-0 flex-1 flex-col px-4 pt-4 lg:px-7 ${fullHeight ? "overflow-hidden" : "overflow-y-auto"}`}
        >
          {state.section.kind === "today" && view === "list" && (
            <div className="flex-none">
              <Welcome />
            </div>
          )}
          {taskSection && state.section.kind !== "archive" && (
            <div className="flex-none">
              <QuickAdd inputRef={quickRef} />
            </div>
          )}
          <div className={fullHeight ? "min-h-[380px] min-w-0 flex-1" : "flex-none"} key={sectionKey + state.view}>
            {taskSection ? (
              view === "list" ? (
                <ListView />
              ) : view === "kanban" ? (
                <KanbanView />
              ) : view === "calendar" ? (
                <CalendarView />
              ) : (
                <TimelineView />
              )
            ) : state.section.kind === "overview" ? (
              <OverviewView />
            ) : state.section.kind === "analytics" ? (
              <AnalyticsView />
            ) : state.section.kind === "notes" ? (
              <NotesView />
            ) : state.section.kind === "settings" ? (
              <SettingsView />
            ) : (
              <ArchitectureView />
            )}
          </div>
        </div>
      </main>

      <TaskDrawer />
      <CommandPalette />
      <VoiceModal />
      <FocusOverlay />
      <BulkBar />
      <Editor />
      <Toasts />

      {/* Индикатор wake word */}
      {isDesktop &&
        state.settings.handsFree &&
        (wakeState === "hearing" || wakeState === "recognizing" || wakeState === "command") && (
          <div
            className="fixed bottom-4 right-4 z-[100] flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-semibold shadow-lg"
            style={{ background: "var(--bg-2)", borderColor: "var(--line)", color: "var(--text)" }}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                style={{
                  background:
                    wakeState === "hearing"
                      ? "var(--danger)"
                      : wakeState === "recognizing"
                      ? "var(--accent)"
                      : "var(--ok)",
                }}
              />
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{
                  background:
                    wakeState === "hearing"
                      ? "var(--danger)"
                      : wakeState === "recognizing"
                      ? "var(--accent)"
                      : "var(--ok)",
                }}
              />
            </span>
            {wakeState === "hearing" ? "Слышу…" : wakeState === "recognizing" ? "Распознаю…" : "Слушаю команду…"}
          </div>
        )}

      {/* Прогресс автообновления */}
      {upd.phase !== "idle" && upd.phase !== "checking" && (
        <div
          className="fixed bottom-16 right-4 z-[100] w-[260px] rounded-xl border p-3 shadow-lg"
          style={{ background: "var(--bg-2)", borderColor: "var(--line)" }}
        >
          <div className="mb-1 flex items-center justify-between text-[12px] font-semibold">
            <span>
              {upd.phase === "downloading" && `Скачиваю v${upd.version ?? ""}…`}
              {upd.phase === "installing" && "Устанавливаю…"}
              {upd.phase === "done" && "Перезапуск…"}
              {upd.phase === "error" && "Ошибка обновления"}
            </span>
            {upd.phase === "downloading" && <span className="font-mono">{upd.percent ?? 0}%</span>}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--bg-3)" }}>
            <div
              className="h-full transition-[width]"
              style={{
                width:
                  upd.phase === "downloading"
                    ? `${upd.percent ?? 0}%`
                    : upd.phase === "installing" || upd.phase === "done"
                    ? "100%"
                    : upd.phase === "error"
                    ? "100%"
                    : "15%",
                background: upd.phase === "error" ? "var(--danger)" : "var(--accent)",
              }}
            />
          </div>
          {upd.phase === "error" && upd.error && (
            <div className="mt-1 truncate text-[11px]" style={{ color: "var(--danger)" }} title={upd.error}>
              {upd.error}
            </div>
          )}
        </div>
      )}

      {/* Прогресс докачки Whisper при первом запуске после обновления */}
      {assets && (
        <div
          className="fixed bottom-4 left-4 z-[100] w-[300px] rounded-xl border p-3 shadow-lg"
          style={{ background: "var(--bg-2)", borderColor: "var(--line)" }}
        >
          <div className="mb-1 flex items-center justify-between text-[12px] font-semibold">
            <span>Первый запуск: загружаю {assets.file ?? "Whisper"}…</span>
            <span className="font-mono">{assets.percent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--bg-3)" }}>
            <div
              className="h-full transition-[width]"
              style={{ width: `${assets.percent}%`, background: "var(--accent)" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}