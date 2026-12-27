import type { AppState, FocusSession, Note, Project, Task } from "../types";

export interface HistoryEntry {
  at: number;
  key: string;
  /** Прежнее состояние только изменённых задач; null — задачи не было. */
  tasks: [string, Task | null][];
  projects?: Project[];
  sessions?: FocusSession[];
  notes?: Note[];
}

export function record(prev: AppState, next: AppState, key: string): AppState {
  if (prev.tasks === next.tasks && prev.projects === next.projects && prev.notes === next.notes) return next;
  const last = prev.history[prev.history.length - 1];
  // набор текста в редакторе — один шаг отмены, а не по букве
  if (last && key.startsWith("edit:") && last.key === key && Date.now() - last.at < 1500) {
    return { ...next, history: [...prev.history.slice(0, -1), { ...last, at: Date.now() }] };
  }
  const before = new Map(prev.tasks.map((t) => [t.id, t]));
  const tasks: [string, Task | null][] = [];
  for (const t of next.tasks) {
    const old = before.get(t.id);
    if (old !== t) tasks.push([t.id, old ?? null]);
    before.delete(t.id);
  }
  for (const [id, t] of before) tasks.push([id, t]);
  const entry: HistoryEntry = {
    at: Date.now(), key, tasks,
    projects: prev.projects !== next.projects ? prev.projects : undefined,
    sessions: prev.sessions !== next.sessions ? prev.sessions : undefined,
    notes: prev.notes !== next.notes ? prev.notes : undefined,
  };
  return { ...next, history: [...prev.history.slice(-49), entry] };
}

export function undo(state: AppState): AppState {
  const entry = state.history[state.history.length - 1];
  if (!entry) return state;
  const restore = new Map(entry.tasks);
  const tasks: Task[] = [];
  for (const t of state.tasks) {
    if (!restore.has(t.id)) { tasks.push(t); continue; }
    const old = restore.get(t.id);
    // учтённое время не откатываем: таймер мог работать после изменения
    if (old) tasks.push({ ...old, trackedSec: t.trackedSec, entries: t.entries });
    restore.delete(t.id);
  }
  for (const old of restore.values()) if (old) tasks.push(old);
  return {
    ...state, tasks,
    projects: entry.projects ?? state.projects,
    sessions: entry.sessions ?? state.sessions,
    notes: entry.notes ?? state.notes,
    history: state.history.slice(0, -1),
    selection: [], selectedTaskId: null,
  };
}