import { storage, storageAvailable } from "./utils/storage";
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import type { AppState, BackupMeta, FocusSession, Note, PomoState, Priority, Project, Section, Settings, Status, Subtask, Task, Toast, ViewMode } from "./types";
import { ACCENTS, uid } from "./types";
import { buildSeed, DEFAULT_SETTINGS, SEED_PROJECTS } from "./seed";
import { download as saveFile } from "./utils/io";
import { record, undo } from "./utils/history";
import { loadFolder, pickFolder, unlockFolder, writeToFolder } from "./utils/folderBackup";
import { dayKey, atTime, addDays } from "./utils/date";
import { nextOccurrence, fmtDate, fmtTime } from "./utils/date";
import { buildDaily, achStats, ACHIEVEMENTS } from "./utils/analytics";
import { setSoundEnabled, playDone, playChime, playClick } from "./utils/sound";
import type { ParsedTask } from "./parser";
import { parseCommand, parseTask } from "./parser";
import { parseVoiceCommand } from "./voiceCommands";
import type { VoiceAction } from "./voiceCommands";
import { nlu } from "./nlu";

const LS_KEY = "fokus-state-v2";
const PROJECT_COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6", "#f45bb5"];

type Action =
  | { type: "task/add"; task: Task }
  | { type: "task/update"; id: string; patch: Partial<Task> }
  | { type: "task/toggle"; id: string }
  | { type: "task/status"; id: string; status: Status }
  | { type: "task/delete"; ids: string[] }
  | { type: "task/restore"; ids: string[] }
  | { type: "task/purge" }
  | { type: "task/archive"; id: string; archived: boolean }
  | { type: "task/reorder"; dragId: string; overId: string }
  | { type: "track/toggle"; id: string }
  | { type: "track/stopAll" }
  | { type: "track/closeAt"; at: number }
  | { type: "track/addEntry"; id: string; start: number; end: number }
  | { type: "track/updateEntry"; id: string; entryId: string; start: number; end: number }
  | { type: "track/deleteEntry"; id: string; entryId: string }
  | { type: "track/setTotal"; id: string; seconds: number }
  | { type: "project/add"; project: Project }
  | { type: "project/delete"; id: string }
  | { type: "note/add"; note: Note }
  | { type: "note/update"; id: string; patch: Partial<Note> }
  | { type: "note/delete"; id: string }
  | { type: "ui"; patch: Partial<AppState> }
  | { type: "settings"; patch: Partial<Settings> }
  | { type: "pomo"; op: "start" | "pause" | "reset" | "skip" | "tick" }
  | { type: "pomo/task"; taskId: string | null }
  | { type: "toast/push"; toast: Toast }
  | { type: "toast/dismiss"; id: string }
  | { type: "unlock"; id: string; at: number }
  | { type: "import"; tasks: Task[]; projects: Project[] }
  | { type: "backup/add"; meta: BackupMeta }
  | { type: "clear" }
  | { type: "demo/load" }
  | { type: "demo/remove" }
  | { type: "data/restore"; tasks: Task[]; projects: Project[]; sessions?: FocusSession[]; notes?: Note[] }
  | { type: "tasks/move"; ids: string[]; days: number }
  | { type: "tasks/patch"; ids: string[]; patch: Partial<Task> }
  | { type: "tasks/done"; ids: string[] }
  | { type: "project/update"; id: string; patch: Partial<Project> }
  | { type: "tag/rename"; from: string; to: string | null }
  | { type: "select"; id: string }
  | { type: "undo" };

const resetSubtasks = (subs: Subtask[]): Subtask[] => subs.map((s) => ({ ...s, id: uid(), done: false, children: resetSubtasks(s.children) }));

function closeTrackers(t: Task, now = Date.now()): Task {
  let added = 0;
  let changed = false;
  const entries = t.entries.map((e) => {
    if (e.end) return e;
    changed = true;
    added += Math.max(1, Math.round((now - e.start) / 1000));
    return { ...e, end: now };
  });
  return changed ? { ...t, trackedSec: t.trackedSec + added, entries } : t;
}

function pushToast(state: AppState, text: string, tone: Toast["tone"] = "info", undo = false): AppState {
  const t: Toast = { id: uid(), text, tone, undo };
  return { ...state, toasts: [...state.toasts.slice(-3), t] };
}

function phaseDur(p: PomoState["phase"], s: Settings): number {
  return (p === "focus" ? s.focusMin : p === "break" ? s.breakMin : s.longBreakMin) * 60;
}

function completePomo(state: AppState): AppState {
  const now = Date.now();
  const s = state.settings;
  let next = { ...state };
  if (state.pomo.phase === "focus") {
    const task = state.tasks.find((t) => t.id === state.pomo.taskId);
    const session: FocusSession = {
      id: uid(), taskId: task?.id ?? null, taskTitle: task?.title ?? "Свободный фокус",
      start: now - s.focusMin * 60_000, minutes: s.focusMin, kind: "focus",
    };
    const cycle = state.pomo.cycle + 1;
    const nextPhase: PomoState["phase"] = cycle % s.cyclesBeforeLong === 0 ? "long" : "break";
    next = {
      ...next,
      sessions: [...next.sessions, session],
      tasks: task ? next.tasks.map((t) => (t.id === task.id ? { ...t, trackedSec: t.trackedSec + s.focusMin * 60 } : t)) : next.tasks,
      pomo: { ...next.pomo, phase: nextPhase, cycle, running: true, endsAt: now + phaseDur(nextPhase, s) * 1000, remaining: phaseDur(nextPhase, s) },
    };
    next = pushToast(next, `Фокус завершён · ${nextPhase === "long" ? "длинный перерыв" : "перерыв"} ${nextPhase === "long" ? s.longBreakMin : s.breakMin} мин`, "ok");
  } else {
    next = {
      ...next,
      pomo: { ...next.pomo, phase: "focus", running: true, endsAt: now + s.focusMin * 60_000, remaining: s.focusMin * 60 },
    };
    next = pushToast(next, "Перерыв окончен — новый фокус " + s.focusMin + " мин", "info");
  }
  return next;
}

function reducer(state: AppState, a: Action): AppState {
  switch (a.type) {
    case "task/add":
      return { ...state, tasks: [a.task, ...state.tasks] };
    case "task/update":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          let nextT: Task = { ...t, ...a.patch };
          if (a.patch.status === "done" || a.patch.archived || a.patch.deletedAt) nextT = closeTrackers(nextT);
          return nextT;
        }),
      };
    case "task/toggle": {
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task) return state;
      const toDone = task.status !== "done";
      const now = Date.now();
      let next: AppState = {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === a.id
            ? closeTrackers({ ...t, status: toDone ? "done" : "todo", completedAt: toDone ? now : null }, now)
            : t
        ),
      };
      if (toDone && task.recurrence && task.due) {
        const nd = nextOccurrence(task.due, task.recurrence);
        const clone: Task = {
          ...task, id: uid(), status: "todo", completedAt: null, createdAt: now,
          due: nd, order: task.order - 0.5, trackedSec: 0, entries: [],
          subtasks: resetSubtasks(task.subtasks),
        };
        next = { ...next, tasks: [clone, ...next.tasks] };
        next = pushToast(next, `Повтор создан → ${fmtDate(nd)}${task.hasTime ? " " + fmtTime(nd) : ""}`, "info");
      }
      return next;
    }
    case "task/status": {
      const now = Date.now();
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          let nextT: Task = { ...t, status: a.status, completedAt: a.status === "done" ? t.completedAt ?? now : null };
          if (a.status === "done") nextT = closeTrackers(nextT, now);
          return nextT;
        }),
      };
    }
    case "task/delete": {
      const now = Date.now();
      const next = { ...state, tasks: state.tasks.map((t) => (a.ids.includes(t.id) ? closeTrackers({ ...t, deletedAt: now }, now) : t)), lastDeleted: a.ids, selectedTaskId: a.ids.includes(state.selectedTaskId ?? "") ? null : state.selectedTaskId };
      return pushToast(next, a.ids.length === 1 ? "Задача удалена" : `Удалено задач: ${a.ids.length}`, "danger", true);
    }
    case "task/restore":
      return pushToast({ ...state, tasks: state.tasks.map((t) => (a.ids.includes(t.id) ? { ...t, deletedAt: null } : t)), lastDeleted: [] }, "Восстановлено", "ok");
    case "task/purge":
      return pushToast({ ...state, tasks: state.tasks.filter((t) => !t.deletedAt) }, "Корзина очищена", "warn");
    case "task/archive": {
      const now = Date.now();
      return pushToast({ ...state, tasks: state.tasks.map((t) => (t.id === a.id ? (a.archived ? closeTrackers({ ...t, archived: true }, now) : { ...t, archived: false }) : t)), selectedTaskId: a.archived ? null : state.selectedTaskId }, a.archived ? "Задача в архиве" : "Возвращено из архива", "info");
    }
    case "task/reorder": {
      const sorted = state.tasks.filter((t) => !t.deletedAt && !t.archived).sort((x, y) => x.order - y.order);
      const from = sorted.findIndex((t) => t.id === a.dragId);
      const to = sorted.findIndex((t) => t.id === a.overId);
      if (from < 0 || to < 0 || from === to) return state;
      const arr = [...sorted];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      const orderMap = new Map(arr.map((t, i) => [t.id, i]));
      return { ...state, sort: "manual", tasks: state.tasks.map((t) => (orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t)) };
    }
    case "track/toggle": {
      const now = Date.now();
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          const open = t.entries.find((e) => !e.end);
          if (open) {
            const add = Math.max(1, Math.round((now - open.start) / 1000));
            return { ...t, trackedSec: t.trackedSec + add, entries: t.entries.map((e) => (e.id === open.id ? { ...e, end: now } : e)) };
          }
          return { ...t, status: t.status === "todo" ? "progress" : t.status, entries: [...t.entries, { id: uid(), start: now, end: null }] };
        }),
      };
    }
    case "track/stopAll": {
      const now = Date.now();
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          const open = t.entries.find((e) => !e.end);
          if (!open) return t;
          return { ...t, trackedSec: t.trackedSec + Math.max(1, Math.round((now - open.start) / 1000)), entries: t.entries.map((e) => (e.id === open.id ? { ...e, end: now } : e)) };
        }),
      };
    }
    case "track/closeAt":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          const open = t.entries.find((e) => !e.end);
          if (!open) return t;
          const end = Math.max(open.start + 1000, a.at);
          const add = Math.max(1, Math.round((end - open.start) / 1000));
          return {
            ...t,
            trackedSec: t.trackedSec + add,
            entries: t.entries.map((e) => (e.id === open.id ? { ...e, end } : e)),
          };
        }),
      };
    case "track/addEntry": {
      const dur = Math.max(1, Math.round((a.end - a.start) / 1000));
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === a.id
            ? { ...t, trackedSec: t.trackedSec + dur, entries: [...t.entries, { id: uid(), start: a.start, end: a.end }] }
            : t
        ),
      };
    }
    case "track/updateEntry":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          const old = t.entries.find((e) => e.id === a.entryId);
          if (!old) return t;
          const oldDur = old.end ? Math.max(1, Math.round((old.end - old.start) / 1000)) : 0;
          const newDur = Math.max(1, Math.round((a.end - a.start) / 1000));
          return {
            ...t,
            trackedSec: Math.max(0, t.trackedSec + newDur - oldDur),
            entries: t.entries.map((e) => (e.id === a.entryId ? { ...e, start: a.start, end: a.end } : e)),
          };
        }),
      };
    case "track/deleteEntry":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          const old = t.entries.find((e) => e.id === a.entryId);
          if (!old) return t;
          const dur = old.end ? Math.max(1, Math.round((old.end - old.start) / 1000)) : 0;
          return {
            ...t,
            trackedSec: Math.max(0, t.trackedSec - dur),
            entries: t.entries.filter((e) => e.id !== a.entryId),
          };
        }),
      };
    case "track/setTotal":
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === a.id ? { ...t, trackedSec: Math.max(0, Math.round(a.seconds)) } : t)),
      };
    case "project/add":
      return { ...state, projects: [...state.projects, a.project] };
    case "project/delete":
      return pushToast({
        ...state,
        projects: state.projects.filter((p) => p.id !== a.id),
        tasks: state.tasks.map((t) => (t.projectId === a.id ? { ...t, projectId: null } : t)),
        section: state.section.kind === "project" && state.section.id === a.id ? { kind: "all" } : state.section,
      }, "Проект удалён, задачи перенесены во «Все»", "warn");
    case "note/add":
      return { ...state, notes: [a.note, ...state.notes] };
    case "note/update":
      return {
        ...state,
        notes: state.notes.map((n) => (n.id === a.id ? { ...n, ...a.patch, updatedAt: Date.now() } : n)),
      };
    case "note/delete":
      return { ...state, notes: state.notes.filter((n) => n.id !== a.id) };
    case "ui":
      return { ...state, ...a.patch };
    case "settings": {
      const settings = { ...state.settings, ...a.patch };
      let pomo = state.pomo;
      if (!pomo.running && (a.patch.focusMin || a.patch.breakMin || a.patch.longBreakMin)) {
        pomo = { ...pomo, remaining: phaseDur(pomo.phase, settings) };
      }
      return { ...state, settings, pomo };
    }
    case "pomo": {
      const p = state.pomo;
      const s = state.settings;
      const now = Date.now();
      switch (a.op) {
        case "start":
          return { ...state, focusMode: state.focusMode, pomo: { ...p, running: true, endsAt: now + p.remaining * 1000 } };
        case "pause":
          return { ...state, pomo: { ...p, running: false, remaining: p.endsAt ? Math.max(0, Math.ceil((p.endsAt - now) / 1000)) : p.remaining, endsAt: null } };
        case "reset":
          return { ...state, pomo: { ...p, phase: "focus", running: false, endsAt: null, remaining: s.focusMin * 60 } };
        case "skip": {
          const np: PomoState["phase"] = p.phase === "focus" ? "break" : "focus";
          return { ...state, pomo: { ...p, phase: np, running: false, endsAt: null, remaining: phaseDur(np, s) } };
        }
        case "tick": {
          if (!p.running || !p.endsAt) return state;
          if (now >= p.endsAt) return completePomo(state);
          return { ...state, pomo: { ...p, remaining: Math.ceil((p.endsAt - now) / 1000) } };
        }
      }
      return state;
    }
    case "pomo/task":
      return { ...state, pomo: { ...state.pomo, taskId: a.taskId } };
    case "toast/push":
      return { ...state, toasts: [...state.toasts.slice(-3), a.toast] };
    case "toast/dismiss":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== a.id) };
    case "unlock":
      return { ...state, unlocked: { ...state.unlocked, [a.id]: a.at } };
    case "import": {
      const existing = new Set(state.projects.map((p) => p.id));
      const newProjects = a.projects.filter((p) => !existing.has(p.id));
      const taskIds = new Set(state.tasks.map((t) => t.id));
      const newTasks = a.tasks.filter((t) => !taskIds.has(t.id));
      const skipped = a.tasks.length - newTasks.length;
      return pushToast({ ...state, projects: [...state.projects, ...newProjects], tasks: [...newTasks, ...state.tasks] }, `Добавлено задач: ${newTasks.length}${skipped ? `, уже были: ${skipped}` : ""}`, "ok");
    }
    case "backup/add":
      return { ...state, backups: [a.meta, ...state.backups].slice(0, 8) };
    case "clear":
      return pushToast({ ...state, tasks: [], sessions: [], unlocked: {}, selection: [], selectedTaskId: null }, "Все задачи удалены. Ctrl+Z — вернуть", "warn");
    case "demo/load": {
      const seed = buildSeed();
      const have = new Set(state.projects.map((p) => p.id));
      return pushToast({ ...state, tasks: [...state.tasks.filter((t) => !t.demo), ...seed.tasks], sessions: [...state.sessions.filter((x) => !x.demo), ...seed.sessions], projects: [...state.projects, ...seed.projects.filter((p) => !have.has(p.id))] }, "Примеры добавлены", "ok");
    }
    case "demo/remove":
      return pushToast({ ...state, tasks: state.tasks.filter((t) => !t.demo), sessions: state.sessions.filter((x) => !x.demo), unlocked: {}, selectedTaskId: null }, "Примеры убраны, ваши задачи остались", "ok");
    case "data/restore":
      return pushToast({ ...state, tasks: a.tasks, projects: a.projects, sessions: a.sessions ?? state.sessions, notes: a.notes ?? state.notes, selection: [], selectedTaskId: null, section: { kind: "all" } }, "Копия восстановлена. Ctrl+Z — вернуть как было", "ok");
    case "tasks/move": {
      const day = addDays(Date.now(), a.days);
      return pushToast({ ...state, selection: [], tasks: state.tasks.map((t) => {
        if (!a.ids.includes(t.id)) return t;
        const old = t.due && t.hasTime ? new Date(t.due) : null;
        return { ...t, due: atTime(day, old?.getHours() ?? 18, old?.getMinutes() ?? 0) };
      }) }, `Перенесено ${a.days === 0 ? "на сегодня" : a.days === 1 ? "на завтра" : "на неделю вперёд"}`, "ok");
    }
    case "tasks/patch": {
      const now = Date.now();
      return {
        ...state,
        selection: [],
        tasks: state.tasks.map((t) => {
          if (!a.ids.includes(t.id)) return t;
          let nextT: Task = { ...t, ...a.patch };
          if (a.patch.status === "done" || a.patch.archived || a.patch.deletedAt) nextT = closeTrackers(nextT, now);
          return nextT;
        }),
      };
    }
    case "tasks/done": {
      const next = a.ids.reduce((acc, id) => (acc.tasks.find((t) => t.id === id)?.status !== "done" ? reducer(acc, { type: "task/toggle", id }) : acc), state);
      return { ...next, selection: [] };
    }
    case "project/update":
      return { ...state, projects: state.projects.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)) };
    case "tag/rename": {
      const tasks = state.tasks.map((t) => {
        if (!t.tags.includes(a.from)) return t;
        const tags = t.tags.flatMap((x) => (x === a.from ? (a.to ? [a.to] : []) : [x]));
        return { ...t, tags: [...new Set(tags)] };
      });
      const onTag = state.section.kind === "tag" && state.section.name === a.from;
      return { ...state, tasks, section: onTag ? (a.to ? { kind: "tag", name: a.to } : { kind: "all" }) : state.section };
    }
    case "select":
      return { ...state, selection: state.selection.includes(a.id) ? state.selection.filter((x) => x !== a.id) : [...state.selection, a.id] };
    default:
      return state;
  }
}

const UNDOABLE = new Set<Action["type"]>([
  "task/add", "task/update", "task/toggle", "task/status", "task/delete", "task/restore", "task/purge", "task/archive", "task/reorder",
  "project/add", "project/update", "project/delete", "tag/rename", "tasks/move", "tasks/patch", "tasks/done",
  "note/add", "note/update", "note/delete",
  "import", "clear", "demo/load", "demo/remove", "data/restore",
  "track/addEntry", "track/updateEntry", "track/deleteEntry", "track/setTotal",
]);

function rootReducer(state: AppState, a: Action): AppState {
  if (a.type === "undo") return state.history.length ? pushToast(undo(state), "Действие отменено", "info") : pushToast(state, "Отменять нечего", "info");
  let next = reducer(state, a);
  if (a.type === "ui" && (a.patch.section || a.patch.view)) next = { ...next, selection: [] };
  if (!UNDOABLE.has(a.type)) return next;
  return record(state, next, a.type === "task/update" ? `edit:${a.id}:${Object.keys(a.patch).join()}` : a.type);
}

function freshState(): AppState {
  return {
    tasks: [], projects: [], notes: [], sessions: [], backups: [], unlocked: {},
    settings: DEFAULT_SETTINGS,
    pomo: { phase: "focus", running: false, endsAt: null, remaining: DEFAULT_SETTINGS.focusMin * 60, taskId: null, cycle: 0 },
    focusMode: false,
    section: { kind: "today" }, view: "list", search: "", sort: "smart", showDone: true,
    selectedTaskId: null, paletteOpen: false, paletteMode: "all", voiceOpen: false, sidebarOpen: false,
    toasts: [], lastDeleted: [], lastVoiceText: "",
    selection: [], history: [], saveError: false, editor: null, folder: { status: "none", name: "", savedAt: null },
  };
}

const POMO_KEY = "fokus-pomo";

function restorePomo(state: AppState): AppState {
  try {
    const p = JSON.parse(storage.getItem(POMO_KEY) || "null") as PomoState | null;
    if (!p) return state;
    if (!p.running || !p.endsAt) return { ...state, pomo: p };
    if (p.endsAt > Date.now()) return { ...state, pomo: { ...p, remaining: Math.ceil((p.endsAt - Date.now()) / 1000) } };
    const done = completePomo({ ...state, pomo: p });
    const sessions = done.sessions.length > state.sessions.length
      ? [...state.sessions, { ...done.sessions[done.sessions.length - 1], start: p.endsAt - state.settings.focusMin * 60_000 }]
      : state.sessions;
    return { ...done, sessions, pomo: { ...done.pomo, running: false, endsAt: null } };
  } catch {
    return state;
  }
}

function loadState(): AppState {
  const base = freshState();
  const current = storage.getItem(LS_KEY);
  const raw = current ?? storage.getItem("fokus-state-v1");
  if (raw) {
    try {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.tasks) && Array.isArray(saved.projects)) {
        return restorePomo({
          ...base,
          tasks: saved.tasks, projects: saved.projects,
          notes: Array.isArray(saved.notes) ? saved.notes : [],
          sessions: saved.sessions ?? [], backups: saved.backups ?? [], unlocked: saved.unlocked ?? {},
          settings: { ...DEFAULT_SETTINGS, ...(saved.settings ?? {}), ...(current ? {} : { theme: "light" as const, accent: "blue" }) },
          view: saved.view ?? "list", sort: saved.sort ?? "smart",
        });
      }
      throw new Error("неизвестный формат");
    } catch {
      try { storage.setItem("fokus-corrupt-" + Date.now(), raw); } catch { /* нет места */ }
      return pushToast({ ...base, projects: SEED_PROJECTS }, "Не удалось прочитать сохранённые задачи. Восстановите их из копии в настройках", "danger");
    }
  }
  return { ...base, projects: SEED_PROJECTS };
}

function persist(state: AppState): boolean {
  try {
    const { tasks, projects, notes, sessions, backups, unlocked, settings, view, sort } = state;
    storage.setItem(LS_KEY, JSON.stringify({ tasks, projects, notes, sessions, backups, unlocked, settings, view, sort }));
    storage.setItem(POMO_KEY, JSON.stringify(state.pomo));
    return storageAvailable();
  } catch {
    return false;
  }
}

const backupData = (s: AppState): string =>
  JSON.stringify({ app: "fokus", version: 1, at: Date.now(), tasks: s.tasks, projects: s.projects, sessions: s.sessions, settings: s.settings, notes: s.notes });

export interface Api {
  toast: (text: string, tone?: Toast["tone"], undo?: boolean) => void;
  addTask: (input: Partial<Task> & { title: string }) => Task;
  addParsed: (p: ParsedTask) => Task;
  addNote: (input: Partial<Note> & { content: string; title?: string }) => Note;
  toggleTask: (id: string) => void;
  setStatus: (id: string, s: Status) => void;
  deleteTasks: (ids: string[]) => void;
  runCommand: (cmd: VoiceAction) => void;
  handleVoiceText: (text: string) => { kind: "command" | "task"; label: string };
 handleVoiceCommand: (text: string) => Promise<void>;
  navigate: (s: Section) => void;
  setView: (v: ViewMode) => void;
  createBackup: (auto: boolean, download?: boolean) => void;
  folderAction: (op: "pick" | "unlock") => Promise<void>;
}

const Ctx = createContext<{ state: AppState; dispatch: React.Dispatch<Action>; api: Api } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(rootReducer, undefined, loadState);
  const ref = useRef(state);
  ref.current = state;
  const notified = useRef(new Set<string>());
  const achInit = useRef(false);
  const backupInit = useRef(false);

  const api = useMemo<Api>(() => {
    const toast = (text: string, tone: Toast["tone"] = "info", undo = false) =>
      dispatch({ type: "toast/push", toast: { id: uid(), text, tone, undo } });

    const addTask = (input: Partial<Task> & { title: string }): Task => {
      const minOrder = Math.min(0, ...ref.current.tasks.map((t) => t.order));
      const task: Task = {
        id: uid(), notes: "", status: "todo", priority: 4, projectId: null,
        tags: [], due: null, hasTime: false, reminderMin: null, recurrence: null, estimateMin: null,
        subtasks: [], createdAt: Date.now(), completedAt: null, archived: false, deletedAt: null,
        order: minOrder - 1, trackedSec: 0, entries: [], ...input,
      };
      dispatch({ type: "task/add", task });
      return task;
    };

    const addParsed = (p: ParsedTask): Task => {
      let projectId: string | null = null;
      if (p.project) {
        const found = ref.current.projects.find((pr) => pr.name.toLowerCase() === p.project!.toLowerCase());
        if (found) projectId = found.id;
        else {
          const pr: Project = { id: uid(), name: p.project[0].toUpperCase() + p.project.slice(1), color: PROJECT_COLORS[ref.current.projects.length % PROJECT_COLORS.length], icon: "folder" };
          dispatch({ type: "project/add", project: pr });
          projectId = pr.id;
        }
      }
      const sec = ref.current.section;
      const today = new Date(); today.setHours(18, 0, 0, 0);
      const due = p.due ?? (sec.kind === "today" ? today.getTime() : null);
      return addTask({
        title: p.title || "Новая задача", due, hasTime: p.due ? p.hasTime : false, priority: p.priority,
        tags: p.tags, projectId: projectId ?? (sec.kind === "project" ? sec.id : null),
        recurrence: p.recurrence, estimateMin: p.estimateMin,
        reminderMin: p.due && p.hasTime ? 0 : null,
      });
    };

    const addNote = (input: Partial<Note> & { content: string; title?: string }): Note => {
      const now = Date.now();
      const content = input.content ?? "";
      const firstLine = content.split("\n")[0].trim();
      const note: Note = {
        id: uid(),
        title: input.title ?? (firstLine.slice(0, 60) || "Заметка"),
        content,
        createdAt: now,
        updatedAt: now,
        projectId: input.projectId ?? (ref.current.section.kind === "project" ? ref.current.section.id : null),
        tags: input.tags ?? [],
      };
      dispatch({ type: "note/add", note });
      return note;
    };

    const toggleTask = (id: string) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (t && t.status !== "done") playDone();
      else playClick();
      dispatch({ type: "task/toggle", id });
    };

    const setStatus = (id: string, s: Status) => {
      if (s === "done") {
        const t = ref.current.tasks.find((x) => x.id === id);
        if (t && t.status !== "done") {
          if (t.recurrence && t.due) { dispatch({ type: "task/toggle", id }); playDone(); return; }
          playDone();
        }
      }
      dispatch({ type: "task/status", id, status: s });
    };

    const deleteTasks = (ids: string[]) => dispatch({ type: "task/delete", ids });

    const navigate = (s: Section) => dispatch({ type: "ui", patch: { section: s, search: "", sidebarOpen: false, paletteOpen: false } });
    const setView = (v: ViewMode) => dispatch({ type: "ui", patch: { view: v } });

    const runCommand = (cmd: VoiceAction) => {
      switch (cmd.type) {
        case "show":
          navigate({ kind: cmd.target });
          toast("Открыто: " + { today: "Сегодня", all: "Все задачи", upcoming: "План", analytics: "Аналитика" }[cmd.target], "info");
          break;
        case "delete_done": {
          const ids = ref.current.tasks.filter((t) => t.status === "done" && !t.deletedAt && !t.archived).map((t) => t.id);
          if (ids.length) deleteTasks(ids);
          else toast("Выполненных задач нет", "info");
          break;
        }
        case "focus_on":
          dispatch({ type: "ui", patch: { focusMode: true } });
          if (!ref.current.pomo.running) dispatch({ type: "pomo", op: "start" });
          toast("Режим фокуса включён", "ok");
          break;
        case "pomo_start":
          dispatch({ type: "pomo", op: "start" });
          toast(`Помодоро запущен · ${ref.current.settings.focusMin} мин`, "ok");
          break;
        case "next_task": {
          const candidates = ref.current.tasks
            .filter((t) => !t.deletedAt && !t.archived && t.status !== "done")
            .sort((a, b) => a.priority - b.priority || (a.due ?? Infinity) - (b.due ?? Infinity));
          const t = candidates[0];
          if (t) {
            dispatch({ type: "task/status", id: t.id, status: "progress" });
            dispatch({ type: "pomo/task", taskId: t.id });
            dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
            toast("Следующая: " + t.title, "ok");
          } else toast("Все задачи выполнены 🎉", "ok");
          break;
        }
        case "stop":
          dispatch({ type: "pomo", op: "pause" });
          dispatch({ type: "track/stopAll" });
          toast("Таймер и трекинг остановлены", "warn");
          break;
        case "project": {
          const name = cmd.name.toLowerCase();
          const pr = ref.current.projects.find((p) => p.name.toLowerCase() === name);
          if (pr) {
            navigate({ kind: "project", id: pr.id });
            toast("Открыто: " + pr.name, "info");
          } else {
            toast("Проект не найден: " + cmd.name, "warn");
          }
          break;
        }
        case "complete_current": {
          const id = ref.current.pomo.taskId ?? ref.current.selectedTaskId;
          const t = id ? ref.current.tasks.find((x) => x.id === id) : null;
          if (t && t.status !== "done" && !t.deletedAt && !t.archived) {
            setStatus(t.id, "done");
            toast("Задача завершена: " + t.title, "ok");
          } else {
            toast("Нет текущей задачи для завершения", "info");
          }
          break;
        }
        case "note": {
          addNote({ content: cmd.text });
          toast("Заметка создана", "ok");
          break;
        }
        case "repeat": {
          const last = ref.current.lastVoiceText;
          if (last) handleVoiceText(last);
          else toast("Нет фразы для повтора", "warn");
          break;
        }
      }
    };

    const handleVoiceText = (text: string): { kind: "command" | "task"; label: string } => {
      dispatch({ type: "ui", patch: { lastVoiceText: text } });
      const cmd = parseVoiceCommand(text) ?? parseCommand(text);
      if (cmd) { runCommand(cmd); return { kind: "command", label: text }; }
      const m = text.match(/^(?:добавь|создай|новая)\s+задачу[:\s]+(.*)/i);
      const taskText = m && m[1].trim() ? m[1].trim() : text;
      const parsed = parseTask(taskText);
      const t = addParsed(parsed);
      toast(`Создано: ${t.title}`, "ok");
      return { kind: "task", label: t.title };
    };

    const handleVoiceCommand = async (text: string) => {
  const clean = text.trim();
  if (!clean) return;

  // 1. Сначала пробуем нейросеть
  try {
    const ctx = {
      today: new Date().toLocaleDateString("ru-RU"),
      projects: ref.current.projects.map((p) => p.name),
      currentTaskTitle: ref.current.pomo.taskId
        ? ref.current.tasks.find((t) => t.id === ref.current.pomo.taskId)?.title ?? null
        : null,
    };
    const action = await nlu(clean, ctx);

    if (action.action !== "none") {
      // превращаем действие в вызовы твоего API
      switch (action.action) {
        case "create_task": {
          // due приходит как ISO-строка — парсим в timestamp
          const due = action.due ? new Date(action.due).getTime() : null;
          const task = addTask({
            title: action.title,
            due,
            priority: (action.priority as any) ?? 4,
            projectId: action.project
              ? ref.current.projects.find((p) => p.name.toLowerCase() === action.project!.toLowerCase())?.id ?? null
              : null,
          });
          toast(`Создано: ${task.title}`, "ok");
          return;
        }
        case "add_note":
          addNote({ content: action.text });
          toast("Заметка создана", "ok");
          return;
        case "complete_current": {
          const id = ref.current.pomo.taskId ?? ref.current.selectedTaskId;
          const t = id ? ref.current.tasks.find((x) => x.id === id) : null;
          if (t && t.status !== "done") { setStatus(t.id, "done"); toast("Задача завершена", "ok"); }
          else toast("Нет текущей задачи", "info");
          return;
        }
        case "show":
          navigate({ kind: action.section });
          return;
        case "start_pomo":
          dispatch({ type: "pomo", op: "start" });
          toast("Помодоро запущен", "ok");
          return;
        case "stop":
          dispatch({ type: "pomo", op: "pause" });
          dispatch({ type: "track/stopAll" });
          toast("Остановлено", "warn");
          return;
        case "delete_done": {
          const ids = ref.current.tasks.filter((t) => t.status === "done" && !t.deletedAt && !t.archived).map((t) => t.id);
          if (ids.length) deleteTasks(ids);
          return;
        }
      }
    }
  } catch (e) {
    console.warn("NLU упала, используем парсер", e);
  }

  // 2. Fallback — старые регулярки
  const cmd = parseVoiceCommand(clean) ?? parseCommand(clean);
  if (cmd) { runCommand(cmd); return; }

  toast(`Не понял команду: «${clean}»`, "warn");
};

    const createBackup = (auto: boolean, download = false) => {
      const s = ref.current;
      const data = backupData(s);
      const meta: BackupMeta = { id: uid(), at: Date.now(), size: data.length, auto };
      try {
        const prev = JSON.parse(storage.getItem("fokus-backups") || "[]") as { id: string; data: string }[];
        storage.setItem("fokus-backups", JSON.stringify([{ id: meta.id, data }, ...prev].slice(0, 5)));
      } catch {
        if (!download) { toast("Не хватает места для копии. Скачайте её файлом в настройках", "danger"); return; }
      }
      dispatch({ type: "backup/add", meta });
      if (download) {
        saveFile(`fokus-backup-${new Date().toISOString().slice(0, 10)}.json`, data, "application/json");
      }
      toast(auto ? "Автобэкап создан" : "Бэкап создан", "ok");
    };

    const folderAction = async (op: "pick" | "unlock") => {
      try {
        const folder = await (op === "pick" ? pickFolder() : unlockFolder());
        dispatch({ type: "ui", patch: { folder } });
      } catch (e) {
        if ((e as Error).name !== "AbortError") toast("Не удалось открыть папку", "danger");
      }
    };

    return {
      folderAction, toast, addTask, addParsed, addNote,
      toggleTask, setStatus, deleteTasks, runCommand,
      handleVoiceText, handleVoiceCommand,
      navigate, setView, createBackup,
    };
  }, []);

  const pausedRemaining = state.pomo.running ? 0 : state.pomo.remaining;
  useEffect(() => {
    const save = () => {
      const failed = !persist(ref.current);
      if (failed !== ref.current.saveError) dispatch({ type: "ui", patch: { saveError: failed } });
    };
    const h = setTimeout(save, 250);
    return () => clearTimeout(h);
  }, [state.tasks, state.projects, state.notes, state.sessions, state.backups, state.unlocked, state.settings, state.view, state.sort,
      state.pomo.phase, state.pomo.running, state.pomo.endsAt, state.pomo.taskId, state.pomo.cycle, pausedRemaining]);

  useEffect(() => {
    const flush = () => { persist(ref.current); };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  useEffect(() => { void loadFolder().then((folder) => dispatch({ type: "ui", patch: { folder } })); }, []);
  useEffect(() => {
    if (state.folder.status !== "ready" || state.tasks.length === 0) return;
    const h = setTimeout(async () => {
      const folder = ref.current.folder;
      try {
        await writeToFolder(`fokus-${dayKey(Date.now())}.json`, backupData(ref.current));
        dispatch({ type: "ui", patch: { folder: { ...folder, savedAt: Date.now() } } });
      } catch {
        dispatch({ type: "ui", patch: { folder: { ...folder, status: "error" } } });
        api.toast("Не удалось записать копию в папку", "danger");
      }
    }, 3000);
    return () => clearTimeout(h);
  }, [state.tasks, state.projects, state.notes, state.sessions, state.folder.status, api]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme;
    const acc = ACCENTS.find((a) => a.id === state.settings.accent) ?? ACCENTS[0];
    document.documentElement.style.setProperty("--accent", acc.hex);
    document.documentElement.style.setProperty("--accent-ink", acc.ink);
    setSoundEnabled(state.settings.sound);
  }, [state.settings.theme, state.settings.accent, state.settings.sound]);

  useEffect(() => {
    if (!state.pomo.running) return;
    const h = setInterval(() => dispatch({ type: "pomo", op: "tick" }), 500);
    return () => clearInterval(h);
  }, [state.pomo.running]);

  useEffect(() => {
    let lastActivity = Date.now();
    let idleHandled = false;
    const onActivity = () => { lastActivity = Date.now(); idleHandled = false; };
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));

    const timer = setInterval(() => {
      const hasOpen = ref.current.tasks.some((t) => !t.deletedAt && !t.archived && t.entries.some((e) => !e.end));
      if (!hasOpen) { idleHandled = false; return; }
      if (!idleHandled && Date.now() - lastActivity > 5 * 60_000) {
        idleHandled = true;
        if (window.confirm("Вы неактивны 5 минут. Вычесть простой из таймера?")) {
          dispatch({ type: "track/closeAt", at: lastActivity });
          api.toast("Простой вычтен из таймера", "ok");
        }
      }
    }, 30_000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
      clearInterval(timer);
    };
  }, [api]);

  const sessCount = state.sessions.length;
  const prevSess = useRef(sessCount);
  useEffect(() => {
    if (sessCount > prevSess.current) playChime();
    prevSess.current = sessCount;
  }, [sessCount]);

  useEffect(() => {
    const check = () => {
      const now = Date.now();
      for (const t of ref.current.tasks) {
        if (!t.due || t.reminderMin == null || t.status === "done" || t.deletedAt || t.archived) continue;
        const fireAt = t.due - t.reminderMin * 60_000;
        if (fireAt <= now && t.due > now - 60_000 && !notified.current.has(t.id)) {
          notified.current.add(t.id);
          if (ref.current.settings.notifications) {
            api.toast(`Напоминание: ${t.title} · в ${fmtTime(t.due)}`, "warn");
            playChime();
          }
        }
      }
    };
    check();
    const h = setInterval(check, 15_000);
    return () => clearInterval(h);
  }, [api]);

  useEffect(() => {
    const daily = buildDaily(state.tasks, state.sessions, 112);
    const stats = achStats(state.tasks, state.sessions, daily);
    for (const def of ACHIEVEMENTS) {
      if (def.value(stats) >= def.goal && !state.unlocked[def.id]) {
        dispatch({ type: "unlock", id: def.id, at: Date.now() });
        if (achInit.current && ref.current.settings.gamification) api.toast(`Достижение: ${def.title}`, "ok");
      }
    }
    achInit.current = true;
  }, [state.tasks, state.sessions, state.unlocked, api]);

  useEffect(() => {
    if (backupInit.current) return;
    backupInit.current = true;
    const s = ref.current;
    if (!s.settings.autoBackup) return;
    const last = s.backups[0]?.at ?? 0;
    if (Date.now() - last > s.settings.backupEveryH * 3_600_000) {
      const h = setTimeout(() => api.createBackup(true), 4000);
      return () => clearTimeout(h);
    }
  }, [api]);

  return <Ctx.Provider value={{ state, dispatch, api }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("StoreProvider missing");
  return v;
}

export function selectTasks(state: AppState): Task[] {
  const { section, search, showDone } = state;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayMs = today.getTime();
  let list = state.tasks.filter((t) => !t.deletedAt);
  if (section.kind === "archive") list = list.filter((t) => t.archived || t.status === "done");
  else list = list.filter((t) => !t.archived);
  switch (section.kind) {
    case "today":
      list = list.filter((t) => (t.due !== null && t.due < todayMs + 86_400_000) || (t.status === "done" && t.completedAt && t.completedAt >= todayMs));
      break;
    case "upcoming":
      list = list.filter((t) => t.due !== null && t.due >= todayMs);
      break;
    case "project":
      list = list.filter((t) => t.projectId === section.id);
      break;
    case "tag":
      list = list.filter((t) => t.tags.includes(section.name));
      break;
  }
  if (!showDone && section.kind !== "archive") list = list.filter((t) => t.status !== "done");
  if (search.trim()) {
    const q = search.toLowerCase();
    list = list.filter((t) => t.title.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q) || t.tags.some((tag) => tag.includes(q)));
  }
  return sortTasks(list, state.sort);
}

export function sortTasks(list: Task[], sort: AppState["sort"]): Task[] {
  const arr = [...list];
  switch (sort) {
    case "priority": return arr.sort((a, b) => a.priority - b.priority || (a.due ?? Infinity) - (b.due ?? Infinity));
    case "due": return arr.sort((a, b) => (a.due ?? Infinity) - (b.due ?? Infinity));
    case "created": return arr.sort((a, b) => b.createdAt - a.createdAt);
    case "manual": return arr.sort((a, b) => a.order - b.order);
    default:
      return arr.sort((a, b) => {
        const ad = a.status === "done" ? 1 : 0, bd = b.status === "done" ? 1 : 0;
        return ad - bd || a.priority - b.priority || (a.due ?? Infinity) - (b.due ?? Infinity) || a.order - b.order;
      });
  }
}

export const subtaskProgress = (subs: Subtask[]): { done: number; total: number } => {
  let done = 0, total = 0;
  const walk = (arr: Subtask[]) => {
    for (const s of arr) {
      if (s.children.length) walk(s.children);
      else { total++; if (s.done) done++; }
    }
  };
  walk(subs);
  return { done, total };
};

export const isTracking = (t: Task): boolean => t.entries.some((e) => !e.end);
export const priorityNum = (p: number): Priority => (Math.min(4, Math.max(1, p)) as Priority);