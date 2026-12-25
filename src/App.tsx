import { useEffect, useRef, useState } from "react";
import { isDesktop, syncReminders, checkForUpdates } from "./desktop";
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
import { WakeWordListener } from "./wakeWord";
import NotesView from "./views/NotesView";

type WakeState = "idle" | "hearing" | "recognizing" | "command" | "disabled";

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

  useEffect(() => {
    if (!isDesktop) return;
    void checkForUpdates();

    const timer = setInterval(() => {
      void checkForUpdates();
    }, 4 * 60 * 60 * 1000); // каждые 4 часа

    return () => clearInterval(timer);
  }, []);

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
      if (e.key === "Escape") dispatch({ type: "ui", patch: { selection: [] } });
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

  // глобальная клавиша и пункт меню в трее
  useEffect(() => {
    const quick = () =>
      dispatch({
        type: "ui",
        patch: { paletteOpen: false, voiceOpen: false, focusMode: false, editor: null, selectedTaskId: "new" },
      });
    window.addEventListener("fokus:quick", quick);
    return () => window.removeEventListener("fokus:quick", quick);
  }, [dispatch]);

  const wakeRef = useRef<WakeWordListener | null>(null);

  useEffect(() => {
    if (!isDesktop || !state.settings.handsFree || state.voiceOpen) {
      wakeRef.current?.stop();
      wakeRef.current = null;
      setWakeState("disabled");
      return;
    }
    if (!wakeRef.current) {
      wakeRef.current = new WakeWordListener({
        lang: state.settings.whisperLang,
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
    state.settings.wakeSilenceSec,
    state.voiceOpen,
    api,
  ]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [sectionKey, state.view]);

  const view = !state.settings.extraViews && (state.view === "kanban" || state.view === "timeline") ? "list" : state.view;
  const fullHeight = taskSection && view !== "list";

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
            ) : state.section.kind === "analytics" ? (
              <AnalyticsView />
            )
              : state.section.kind === "notes" ? (
              <NotesView />
            )
             : state.section.kind === "settings" ? (
              <SettingsView />
            ) : (
              <ArchitectureView />
              
            )
            }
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