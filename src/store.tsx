import { storage, storageAvailable } from "./utils/storage";
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import type { AppState, BackupMeta, FocusSession, Note, PomoState, Priority, Project, Section, Settings, Status, Subtask, Task, Toast, ViewMode } from "./types";
import { ACCENTS, uid } from "./types";
import { buildSeed, DEFAULT_SETTINGS, SEED_PROJECTS } from "./seed";
import { download as saveFile } from "./utils/io";
import { record, undo } from "./utils/history";
import { loadFolder, pickFolder, unlockFolder, writeToFolder } from "./utils/folderBackup";
import { dayKey, atTime, addDays, startOfDay, nextRecurrence, fmtDate, fmtTime, DAY } from "./utils/date";
import { buildDaily, achStats, ACHIEVEMENTS, buildDigest } from "./utils/analytics";
import { setSoundEnabled, playDone, playChime, playClick } from "./utils/sound";
import type { ParsedTask } from "./parser";
import { parseCommand, parseTask } from "./parser";
import { parseVoiceCommand } from "./voiceCommands";
import type { VoiceAction } from "./voiceCommands";
import { nlu, type NluAction } from "./nlu";

const LS_KEY = "fokus-state-v2";
const PROJECT_COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6", "#f45bb5"];

/* ---------- NLU helpers ---------- */

function parseDueLoose(s: string | null | undefined): number | null {
  if (!s) return null;
  const norm = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(s) ? s.replace(/\s+/, "T") : s;
  const t = new Date(norm).getTime();
  return Number.isNaN(t) ? null : t;
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function similarity(a: string, b: string): number {
  const la = a.toLowerCase().trim();
  const lb = b.toLowerCase().trim();
  const maxLen = Math.max(la.length, lb.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(la, lb) / maxLen;
}

function wordsOf(s: string): string[] {
  return s.toLowerCase().split(/[^a-zа-яё0-9]+/i).filter((w) => w.length >= 3);
}

function pickTask(tasks: Task[], query: string): Task | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const alive = tasks.filter((t) => !t.deletedAt && !t.archived);

  const exact = alive.find((t) => t.title.trim().toLowerCase() === q);
  if (exact) return exact;

  const starts = alive.find((t) => t.title.toLowerCase().startsWith(q));
  if (starts) return starts;

  const inc = alive.filter((t) => t.title.toLowerCase().includes(q));
  if (inc.length) return inc.find((t) => t.status !== "done") ?? inc[0];

  const rev = alive.find((t) => q.includes(t.title.trim().toLowerCase()));
  if (rev) return rev;

  // fuzzy по словам: каждое слово запроса должно быть похоже хотя бы на одно слово заголовка
  const qw = wordsOf(q);
  if (qw.length > 0) {
    let best: { t: Task; score: number } | null = null;
    for (const t of alive) {
      const tw = wordsOf(t.title);
      if (tw.length === 0) continue;
      let matched = 0;
      for (const qword of qw) {
        const bestSim = tw.reduce((acc, w) => Math.max(acc, similarity(qword, w)), 0);
        if (bestSim >= 0.7) matched++;
      }
      if (matched === qw.length) {
        const score = matched / qw.length;
        if (!best || score > best.score) best = { t, score };
      }
    }
    if (best) return best.t;
  }

  // fuzzy по всему заголовку
  let bestWhole: { t: Task; score: number } | null = null;
  for (const t of alive) {
    const s = similarity(t.title, q);
    if (!bestWhole || s > bestWhole.score) bestWhole = { t, score: s };
  }
  if (bestWhole && bestWhole.score >= 0.75) return bestWhole.t;

  return null;
}

function pickNote(notes: Note[], query: string): Note | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const alive = notes.filter((n) => !n.deletedAt);

  const exact = alive.find((n) => (n.title || "").trim().toLowerCase() === q);
  if (exact) return exact;

  const starts = alive.find((n) => (n.title || "").toLowerCase().startsWith(q));
  if (starts) return starts;

  const incTitle = alive.find((n) => (n.title || "").toLowerCase().includes(q));
  if (incTitle) return incTitle;

  const incContent = alive.find((n) => (n.content || "").toLowerCase().includes(q));
  if (incContent) return incContent;

  const qw = wordsOf(q);
  if (qw.length > 0) {
    let best: { n: Note; score: number } | null = null;
    for (const n of alive) {
      const tw = wordsOf(`${n.title} ${n.content}`);
      let matched = 0;
      for (const qword of qw) {
        const bestSim = tw.reduce((acc, w) => Math.max(acc, similarity(qword, w)), 0);
        if (bestSim >= 0.7) matched++;
      }
      if (matched === qw.length) {
        const score = matched / qw.length;
        if (!best || score > best.score) best = { n, score };
      }
    }
    if (best) return best.n;
  }

  let bestWhole: { n: Note; score: number } | null = null;
  for (const n of alive) {
    const s = similarity(n.title || "", q);
    if (!bestWhole || s > bestWhole.score) bestWhole = { n, score: s };
  }
  if (bestWhole && bestWhole.score >= 0.75) return bestWhole.n;

  return null;
}

function buildDateTable(now = new Date()): string {
  const wd = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
  const labels = ["Сегодня", "Завтра", "Послезавтра"];
  return Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const iso = `${yyyy}-${mm}-${dd}`;
    const label = labels[i] ?? `Через ${i} дн.`;
    return `${label}: ${dd}.${mm}.${yyyy} (${wd[d.getDay()]}), ISO ${iso}`;
  }).join("\n");
}

/** Склеивает текстовые блоки через один перевод строки, без пустых хвостов. */
function joinNoteText(a: string, b: string): string {
  const left = a.trimEnd();
  const right = b.trim();
  if (!left) return right;
  if (!right) return left;
  return `${left}\n${right}`;
}

function sectionLabel(kind: Section["kind"]): string {
  switch (kind) {
    case "today": return "Сегодня";
    case "all": return "Все задачи";
    case "upcoming": return "План";
    case "archive": return "Архив";
    case "analytics": return "Аналитика";
    case "settings": return "Настройки";
    case "notes": return "Заметки";
    default: return "";
  }
}

type MoveTarget = { clear: true } | { days: number } | { due: number; hasTime: boolean };

/** Разбирает голосовую цель переноса: «завтра», «на следующую неделю», «без срока», «в пятницу в 15:00». */
function resolveMoveTarget(raw: string, now = Date.now()): MoveTarget | null {
  const t = raw.trim().toLowerCase().replace(/[.!?]+$/g, "").trim();
  if (!t) return null;
  if (/^(?:без срока|убери срок|удали срок|снять срок|без даты)$/.test(t)) return { clear: true };
  if (/^(?:сегодня|на сегодня)$/.test(t)) return { days: 0 };
  if (/^(?:завтра|на завтра)$/.test(t)) return { days: 1 };
  if (/^(?:послезавтра|на послезавтра)$/.test(t)) return { days: 2 };
  if (/^(?:через неделю|на следующую неделю|на неделю|на след\.? неделе?|следующая неделя)$/.test(t)) return { days: 7 };
  const p = parseTask("задача " + t, now);
  if (p.due !== null) return { due: p.due, hasTime: p.hasTime };
  return null;
}

/* ---------- Actions ---------- */

type Action =
  | { type: "task/add"; task: Task }
  | { type: "task/update"; id: string; patch: Partial<Task> }
  | { type: "task/toggle"; id: string }
  | { type: "task/status"; id: string; status: Status; silent?: boolean }
  | { type: "task/delete"; ids: string[]; silent?: boolean }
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
  | { type: "note/restore"; id: string }
  | { type: "note/purge" }
  | { type: "note/togglePin"; id: string }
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
  | { type: "tasks/move"; ids: string[]; days: number | null }
  | { type: "tasks/patch"; ids: string[]; patch: Partial<Task> }
  | { type: "tasks/done"; ids: string[] }
  | { type: "tasks/status"; ids: string[]; status: Status }
  | { type: "tasks/tags"; ids: string[]; add?: string; remove?: string }
  | { type: "task/snooze"; id: string; minutes: number }
  | { type: "task/skip"; id: string }
  | { type: "task/plan"; ids: string[]; planDate: number | null }
  | { type: "project/update"; id: string; patch: Partial<Project> }
  | { type: "project/move"; id: string; dir: -1 | 1 }
  | { type: "tag/rename"; from: string; to: string | null }
  | { type: "savedFilter/add"; filter: import("./types").SavedFilter }
  | { type: "savedFilter/delete"; id: string }
  | { type: "select"; id: string }
  | { type: "undo" };

const resetSubtasks = (subs: Subtask[]): Subtask[] => subs.map((s) => ({ ...s, id: uid(), done: false, children: resetSubtasks(s.children) }));

/** Экземпляр следующего повторения. null — серия на паузе, закончилась по дате или без срока. */
function recurrenceClone(task: Task, now: number): { clone: Task; nd: number } | null {
  if (!task.recurrence || !task.due) return null;
  const nd = nextRecurrence(task.due, task.recurrence);
  if (nd == null) return null;
  const clone: Task = {
    ...task, id: uid(), status: "todo", completedAt: null, createdAt: now, due: nd,
    planDate: task.planDate != null ? startOfDay(nd) : (task.planDate ?? null),
    reminderAt: null, reminderRepeatMin: null,
    order: task.order - 0.5, trackedSec: 0, entries: [], rescheduleCount: 0, archived: false,
    subtasks: resetSubtasks(task.subtasks),
  };
  return { clone, nd };
}

function completeRecurring(task: Task, next: AppState, now: number, silent = false): AppState {
  if (!task.recurrence || !task.due) return next;
  const res = recurrenceClone(task, now);
  if (!res) {
    // Серия закончилась по дате окончания или стоит на паузе — просто завершаем без клона.
    return !silent && task.recurrence.until != null
      ? pushToast(next, "Серия повторений завершена", "info")
      : next;
  }
  const withClone = { ...next, tasks: [res.clone, ...next.tasks] };
  return silent
    ? withClone
    : pushToast(
        withClone,
        `Повтор создан → ${fmtDate(res.nd)}${task.hasTime ? " " + fmtTime(res.nd) : ""}`,
        "info"
      );
}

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

function pushToast(
  state: AppState,
  text: string,
  tone: Toast["tone"] = "info",
  undo = false,
  undoTaskIds?: string[],
  undoNoteId?: string
): AppState {
  // Один баннер за раз: новый тост заменяет предыдущий, а одинаковые
  // подряд сообщения не дублируются (но undo-тост всегда обновляем).
  const same = state.toasts.find((t) => t.text === text && t.tone === tone);
  if (same && !undo && !same.undo) return state;
  const t: Toast = {
    id: uid(), text, tone, undo,
    ...(undoTaskIds?.length ? { undoTaskIds } : {}),
    ...(undoNoteId ? { undoNoteId } : {}),
  };
  return { ...state, toasts: [t] };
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
          // Снятие дедлайна убирает и всё, что к нему привязано.
          if (a.patch.due === null) {
            nextT = { ...t, ...a.patch, hasTime: false, reminderMin: null, reminderAt: null, reminderRepeatMin: null };
          }
          if (a.patch.due != null && t.due != null && a.patch.due > t.due) {
            nextT = { ...nextT, rescheduleCount: (t.rescheduleCount ?? 0) + 1 };
          }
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
      if (toDone) next = completeRecurring(task, next, now);
      return next;
    }
    case "task/status": {
      const now = Date.now();
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task) return state;
      const toDone = a.status === "done" && task.status !== "done";
      let next: AppState = {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          let nextT: Task = { ...t, status: a.status, completedAt: a.status === "done" ? t.completedAt ?? now : null };
          if (a.status === "done") nextT = closeTrackers(nextT, now);
          return nextT;
        }),
      };
      // Завершение повторяющейся задачи через статус (доска/канбан/меню) тоже
      // создаёт следующий экземпляр — так же, как обычный чекбокс (task/toggle).
      if (toDone) next = completeRecurring(task, next, now, a.silent);
      return next;
    }
    case "task/skip": {
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task || !task.recurrence || !task.due) return state;
      const nd = nextRecurrence(task.due, task.recurrence);
      if (nd == null) {
        return pushToast({ ...state, tasks: state.tasks.map((t) => (t.id === task.id ? { ...t, recurrence: { ...task.recurrence!, paused: true } } : t)) }, "Следующего повторения нет — серия поставлена на паузу", "warn");
      }
      return pushToast(
        {
          ...state,
          tasks: state.tasks.map((t) => (t.id === task.id
            ? { ...t, due: nd, planDate: t.planDate != null ? startOfDay(nd) : (t.planDate ?? null), reminderAt: null, completedAt: null }
            : t)),
        },
        `Повтор пропущен → ${fmtDate(nd)}${task.hasTime ? " " + fmtTime(nd) : ""}`,
        "ok"
      );
    }
    case "task/snooze": {
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task) return state;
      const at = Date.now() + Math.max(1, a.minutes) * 60_000;
      return pushToast(
        { ...state, tasks: state.tasks.map((t) => (t.id === task.id ? { ...t, reminderAt: at, reminderMin: null } : t)) },
        `Напоминание отложено на ${a.minutes} мин: ${task.title} · в ${fmtTime(at)}`,
        "info"
      );
    }
    case "task/delete": {
      const now = Date.now();
      const next = { ...state, tasks: state.tasks.map((t) => (a.ids.includes(t.id) ? closeTrackers({ ...t, deletedAt: now }, now) : t)), lastDeleted: a.ids, selectedTaskId: a.ids.includes(state.selectedTaskId ?? "") ? null : state.selectedTaskId };
      if (a.silent) return next;
      return pushToast(next, a.ids.length === 1 ? "Задача удалена" : `Удалено задач: ${a.ids.length}`, "danger", true, a.ids);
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
    case "note/delete": {
      const now = Date.now();
      const note = state.notes.find((n) => n.id === a.id);
      return pushToast(
        {
          ...state,
          notes: state.notes.map((n) => (n.id === a.id ? { ...n, deletedAt: now } : n)),
          selectedNoteId: state.selectedNoteId === a.id ? null : state.selectedNoteId,
        },
        note?.title ? `Заметка «${note.title.slice(0, 40)}» удалена` : "Заметка удалена",
        "danger",
        true,
        undefined,
        a.id
      );
    }
    case "note/restore":
      return pushToast(
        { ...state, notes: state.notes.map((n) => (n.id === a.id ? { ...n, deletedAt: null } : n)) },
        "Заметка восстановлена",
        "ok"
      );
    case "note/purge":
      return pushToast(
        { ...state, notes: state.notes.filter((n) => !n.deletedAt) },
        "Корзина заметок очищена",
        "warn"
      );
    case "note/togglePin":
      return {
        ...state,
        notes: state.notes.map((n) => (n.id === a.id ? { ...n, pinned: !n.pinned } : n)),
      };
    case "ui":
      return { ...state, ...a.patch };
    case "settings": {
      const settings = { ...state.settings, ...a.patch };
      let pomo = state.pomo;
      if (!pomo.running && (a.patch.focusMin || a.patch.breakMin || a.patch.longBreakMin)) {
        pomo = { ...pomo, remaining: phaseDur(pomo.phase, settings) };
      }
      let backups = state.backups;
      if (a.patch.backupKeep !== undefined) {
        const keep = Math.min(200, Math.max(1, Math.round(Number(a.patch.backupKeep)) || 20));
        settings.backupKeep = keep;
        backups = state.backups.slice(0, keep);
        try {
          const raw = JSON.parse(storage.getItem("fokus-backups") || "[]");
          if (Array.isArray(raw)) storage.setItem("fokus-backups", JSON.stringify(raw.slice(0, keep)));
        } catch { /* хранилище недоступно — лимит всё равно применится при следующей записи */ }
      }
      return { ...state, settings, pomo, backups };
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
    case "toast/push": {
      const same = state.toasts.some((t) => t.text === a.toast.text && t.tone === a.toast.tone && !t.undo && !a.toast.undo);
      return same ? state : { ...state, toasts: [a.toast] };
    }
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
      return { ...state, backups: [a.meta, ...state.backups].slice(0, Math.max(1, state.settings.backupKeep || 1)) };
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
      const day = a.days === null ? null : addDays(Date.now(), a.days);
      return pushToast({ ...state, selection: [], tasks: state.tasks.map((t) => {
        if (!a.ids.includes(t.id)) return t;
        if (day === null) {
          return t.due === null && t.reminderAt == null && t.reminderRepeatMin == null
            ? t
            : { ...t, due: null, hasTime: false, reminderMin: null, reminderAt: null, reminderRepeatMin: null };
        }
        const old = t.due && t.hasTime ? new Date(t.due) : null;
        const due = atTime(day, old?.getHours() ?? 18, old?.getMinutes() ?? 0);
        const nextT: Task = { ...t, due };
        // Перенос задачи из плана на другой день: план следует за сроком, а перенос учитывается.
        if (t.planDate != null) {
          const prevPlan = startOfDay(t.planDate);
          const nextPlan = startOfDay(day);
          nextT.planDate = nextPlan;
          if (nextPlan > prevPlan) nextT.rescheduleCount = (t.rescheduleCount ?? 0) + 1;
        } else if (t.due !== null && due > t.due) {
          nextT.rescheduleCount = (t.rescheduleCount ?? 0) + 1;
        }
        return nextT;
      }) }, a.days === null ? "Срок снят" : `Перенесено ${a.days === 0 ? "на сегодня" : a.days === 1 ? "на завтра" : "на неделю вперёд"}`, "ok");
    }
    case "tasks/patch": {
      const now = Date.now();
      const alive = new Set(state.tasks.map((t) => t.id));
      return {
        ...state,
        selection: state.selection.filter((id) => alive.has(id)),
        tasks: state.tasks.map((t) => {
          if (!a.ids.includes(t.id)) return t;
          let nextT: Task = { ...t, ...a.patch };
          if (a.patch.due != null && t.due != null && a.patch.due > t.due) {
            nextT = { ...nextT, rescheduleCount: (t.rescheduleCount ?? 0) + 1 };
          }
          if (a.patch.status === "done" || a.patch.archived || a.patch.deletedAt) nextT = closeTrackers(nextT, now);
          return nextT;
        }),
      };
    }
    case "tasks/done": {
      const next = a.ids.reduce((acc, id) => (acc.tasks.find((t) => t.id === id)?.status !== "done" ? reducer(acc, { type: "task/toggle", id }) : acc), state);
      return { ...next, selection: [] };
    }
    case "tasks/status": {
      const next = a.ids.reduce((acc, id) => (acc.tasks.some((t) => t.id === id) ? reducer(acc, { type: "task/status", id, status: a.status }) : acc), state);
      return next;
    }
    case "tasks/tags": {
      const add = a.add?.trim().replace(/^#/, "").toLowerCase();
      const remove = a.remove?.trim().replace(/^#/, "").toLowerCase();
      return {
        ...pushToast(state, add ? `Тег #${add} добавлен` : remove ? `Тег #${remove} снят` : "Теги обновлены", "ok"),
        tasks: state.tasks.map((t) => {
          if (!a.ids.includes(t.id)) return t;
          let tags = t.tags;
          if (add && !tags.includes(add)) tags = [...tags, add];
          if (remove) tags = tags.filter((x) => x !== remove);
          return { ...t, tags };
        }),
      };
    }
    case "task/plan": {
      const planDate = a.planDate === null ? null : startOfDay(a.planDate);
      return pushToast(
        {
          ...state,
          tasks: state.tasks.map((t) => (a.ids.includes(t.id) ? { ...t, planDate } : t)),
        },
        planDate === null ? "Убрано из плана дня" : `Запланировано на ${fmtDate(planDate)}`,
        "ok"
      );
    }
    case "project/move": {
      const ordered = state.projects.slice().sort((x, y) => (x.order ?? 1e12) - (y.order ?? 1e12));
      const idx = ordered.findIndex((p) => p.id === a.id);
      const swap = idx + a.dir;
      if (idx < 0 || swap < 0 || swap >= ordered.length) return state;
      [ordered[idx], ordered[swap]] = [ordered[swap], ordered[idx]];
      const orderMap = new Map(ordered.map((p, i) => [p.id, i]));
      return { ...state, projects: state.projects.map((p) => ({ ...p, order: orderMap.get(p.id) ?? p.order ?? 0 })) };
    }
    case "savedFilter/add": {
      const sameName = state.savedFilters.filter((f) => f.name.toLowerCase() !== a.filter.name.toLowerCase());
      return pushToast({ ...state, savedFilters: [a.filter, ...sameName].slice(0, 30) }, `Фильтр «${a.filter.name}» сохранён`, "ok");
    }
    case "savedFilter/delete":
      return { ...state, savedFilters: state.savedFilters.filter((f) => f.id !== a.id) };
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
  "project/add", "project/update", "project/delete", "project/move", "tag/rename",
  "tasks/move", "tasks/patch", "tasks/done", "tasks/status", "tasks/tags", "task/skip", "task/snooze", "task/plan",
  "note/add", "note/update", "note/delete", "note/restore", "note/purge", "note/togglePin",
  "import", "clear", "demo/load", "demo/remove", "data/restore",
  "track/addEntry", "track/updateEntry", "track/deleteEntry", "track/setTotal",
]);

function rootReducer(state: AppState, a: Action): AppState {
  if (a.type === "undo") return state.history.length ? pushToast(undo(state), "Действие отменено", "info") : pushToast(state, "Отменять нечего", "info");
  let next = reducer(state, a);
  if (a.type === "ui" && (a.patch.section || a.patch.view)) next = { ...next, selection: [] };
  if (a.type === "ui" && a.patch.section && a.patch.statusFilter === undefined) next = { ...next, statusFilter: null };
  if (!UNDOABLE.has(a.type)) return next;
  return record(state, next, a.type === "task/update" ? `edit:${a.id}:${Object.keys(a.patch).join()}` : a.type);
}

function freshState(): AppState {
  return {
    tasks: [], projects: [], notes: [], sessions: [], backups: [], unlocked: {},
    settings: DEFAULT_SETTINGS,
    pomo: { phase: "focus", running: false, endsAt: null, remaining: DEFAULT_SETTINGS.focusMin * 60, taskId: null, cycle: 0 },
    focusMode: false,
    section: { kind: "today" }, view: "list", search: "", sort: "smart",
    statusFilter: null, showDone: true,
    priorityFilter: null, projectFilter: null, tagFilter: null, overdueOnly: false, noDateOnly: false, savedFilters: [],
    selectedTaskId: null, selectedNoteId: null, capture: null,
    paletteOpen: false, paletteMode: "all", voiceOpen: false, sidebarOpen: false,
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

const normalizeProject = (p: Project, i: number): Project => ({
  description: "", goal: "", deadline: null, archived: false, createdAt: Date.now(), ...p,
  order: typeof p.order === "number" ? p.order : i,
});

const normalizeTask = (t: Task): Task => ({
  ...t,
  tags: Array.isArray(t.tags) ? t.tags : [],
  subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
  entries: Array.isArray(t.entries) ? t.entries : [],
  reminderAt: t.reminderAt ?? null,
  reminderRepeatMin: t.reminderRepeatMin ?? null,
  planDate: t.planDate ?? null,
  startDate: t.startDate ?? null,
  rescheduleCount: t.rescheduleCount ?? 0,
});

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
          tasks: saved.tasks.map(normalizeTask), projects: saved.projects.map(normalizeProject),
          notes: Array.isArray(saved.notes) ? saved.notes : [],
          sessions: saved.sessions ?? [], backups: saved.backups ?? [], unlocked: saved.unlocked ?? {},
          savedFilters: Array.isArray(saved.savedFilters) ? saved.savedFilters : [],
          settings: { ...DEFAULT_SETTINGS, ...(saved.settings ?? {}), ...(current ? {} : { theme: "light" as const, accent: "blue" }) },
          view: saved.view ?? "list", sort: saved.sort ?? "smart",
        });
      }
      throw new Error("неизвестный формат");
    } catch {
      try { storage.setItem("fokus-corrupt-" + Date.now(), raw); } catch { /* ignore */ }
      return pushToast({ ...base, projects: SEED_PROJECTS.map((p, i) => ({ ...p, order: i })) }, "Не удалось прочитать сохранённые задачи. Восстановите их из копии в настройках", "danger");
    }
  }
  return { ...base, projects: SEED_PROJECTS.map((p, i) => ({ ...p, order: i })) };
}

function persist(state: AppState): boolean {
  try {
    const { tasks, projects, notes, sessions, backups, unlocked, settings, view, sort, savedFilters } = state;
    storage.setItem(LS_KEY, JSON.stringify({ tasks, projects, notes, sessions, backups, unlocked, settings, view, sort, savedFilters }));
    storage.setItem(POMO_KEY, JSON.stringify(state.pomo));
    return storageAvailable();
  } catch {
    return false;
  }
}

const backupData = (s: AppState): string =>
  JSON.stringify({ app: "fokus", version: 1, at: Date.now(), tasks: s.tasks, projects: s.projects, sessions: s.sessions, settings: s.settings, notes: s.notes });

export interface VoiceResult {
  kind: "command" | "task";
  label: string;
  /** Готовый текст последнего уведомления (для встроенного результата в модалке). */
  message?: string;
  tone?: Toast["tone"];
}

type Notify = (text: string, tone?: Toast["tone"], undo?: boolean) => void;

export interface Api {
  toast: (text: string, tone?: Toast["tone"], undo?: boolean) => void;
  addTask: (input: Partial<Task> & { title: string }) => Task;
  addParsed: (p: ParsedTask) => Task;
  addNote: (input: Partial<Note> & { content: string; title?: string }) => Note;
  toggleTask: (id: string) => void;
  setStatus: (id: string, s: Status) => void;
  deleteTasks: (ids: string[]) => void;
  runCommand: (cmd: VoiceAction) => void;
  /** inline=true — не показывает глобальный тост, а возвращает message/tone для модалки/HUD. */
  handleVoiceText: (text: string, opts?: { inline?: boolean }) => Promise<VoiceResult>;
  handleVoiceCommand: (text: string, opts?: { inline?: boolean }) => Promise<VoiceResult>;
  navigate: (s: Section) => void;
  setView: (v: ViewMode) => void;
  createBackup: (auto: boolean, download?: boolean) => void;
  folderAction: (op: "pick" | "unlock") => Promise<void>;
  /** Действие из системного уведомления: done | snooze15 | tomorrow | tap. */
  handleNotificationAction: (action: string, taskId?: string | null) => void;
  /** Заготовка задачи из буфера обмена (открывает редактор с разобранным текстом). */
  captureFromText: (text: string) => void;
}

const Ctx = createContext<{ state: AppState; dispatch: React.Dispatch<Action>; api: Api } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(rootReducer, undefined, loadState);
  const ref = useRef(state);
  ref.current = state;
  const notified = useRef(new Set<string>());
  const achInit = useRef(false);

  const api = useMemo<Api>(() => {
    const toast = (text: string, tone: Toast["tone"] = "info", undo = false) =>
      dispatch({ type: "toast/push", toast: { id: uid(), text, tone, undo } });

    const createTask = (input: Partial<Task> & { title: string }): { task: Task; hint: string | null } => {
      const minOrder = Math.min(0, ...ref.current.tasks.map((t) => t.order));
      const task: Task = {
        id: uid(), notes: "", status: "todo", priority: 4, projectId: null,
        tags: [], due: null, hasTime: false, reminderMin: null, reminderAt: null, reminderRepeatMin: null,
        recurrence: null, estimateMin: null, planDate: null, startDate: null,
        subtasks: [], createdAt: Date.now(), completedAt: null, archived: false, deletedAt: null,
        order: minOrder - 1, trackedSec: 0, entries: [], rescheduleCount: 0, ...input,
      };
      dispatch({ type: "task/add", task });
      const start = startOfDay(Date.now());
      let hint: string | null = null;
      if (task.status !== "done" && (task.planDate != null && task.planDate < start + DAY || task.due !== null && task.due >= start && task.due < start + DAY)) {
        const n = ref.current.tasks.filter((t) =>
          !t.deletedAt && !t.archived && t.status !== "done" &&
          ((t.planDate != null && t.planDate >= start && t.planDate < start + DAY) || (t.due !== null && t.due >= start && t.due < start + DAY))
        ).length + 1;
        if (n >= 5) hint = `Это уже ${n}-я задача на сегодня — может, хватит?`;
      }
      return { task, hint };
    };

    const addTask = (input: Partial<Task> & { title: string }): Task => {
      const { task, hint } = createTask(input);
      if (hint) toast(hint, "info");
      return task;
    };

    const ensureProject = (name: string): string | null => {
      const clean = name.trim();
      if (!clean) return null;
      const found = ref.current.projects.find((pr) => pr.name.toLowerCase() === clean.toLowerCase());
      if (found) return found.id;
      const pr: Project = { id: uid(), name: clean[0].toUpperCase() + clean.slice(1), color: PROJECT_COLORS[ref.current.projects.length % PROJECT_COLORS.length], icon: "folder" };
      dispatch({ type: "project/add", project: pr });
      return pr.id;
    };

    const addParsed = (p: ParsedTask, notify: Notify = toast, onHint?: (hint: string) => void): Task => {
      const projectId = p.project ? ensureProject(p.project) : null;
      const sec = ref.current.section;
      // «Сегодня» — это план на сегодня, а не дедлайн: задача без даты получает planDate.
      const planDate = !p.due && sec.kind === "today" ? startOfDay(Date.now()) : null;
      const { task, hint } = createTask({
        title: p.title || "Новая задача", due: p.due ?? null, hasTime: p.due ? p.hasTime : false, priority: p.priority,
        tags: p.tags, projectId: projectId ?? (sec.kind === "project" ? sec.id : null),
        recurrence: p.recurrence, estimateMin: p.estimateMin, planDate,
        reminderMin: p.due && p.hasTime ? 0 : null,
      });
      if (hint) {
        if (onHint) onHint(hint);
        else notify(hint, "info");
      }
      return task;
    };

    const addNote = (input: Partial<Note> & { content: string; title?: string }): Note => {
      const now = Date.now();
      const content = input.content ?? "";
      const firstLine = content.split("\n").find((l) => l.trim())?.trim() ?? "";
      const note: Note = {
        id: uid(),
        title: input.title ?? (firstLine.slice(0, 60) || "Заметка"),
        content,
        createdAt: now,
        updatedAt: now,
        projectId: input.projectId ?? (ref.current.section.kind === "project" ? ref.current.section.id : null),
        context: input.context ?? null,
        tags: input.tags ?? [],
        pinned: false,
        deletedAt: null,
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

    const setStatus = (id: string, s: Status, silent = false) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (s === "done" && t && t.status !== "done") playDone();
      // Повтор для рекуррентной задачи создаёт сам редьюсер (task/status),
      // в том числе когда статус меняют с доски или из меню.
      dispatch({ type: "task/status", id, status: s, silent });
    };

    const deleteTasks = (ids: string[], silent = false) => dispatch({ type: "task/delete", ids, silent });

    const captureFromText = (text: string) => {
      const clean = String(text ?? "").replace(/\s+/g, " ").trim();
      if (!clean) {
        toast("Буфер обмена пуст или в нём нет текста", "info");
        return;
      }
      const p = parseTask(clean);
      const sec = ref.current.section;
      const projectId = p.project
        ? ensureProject(p.project) ?? (sec.kind === "project" ? sec.id : null)
        : (sec.kind === "project" ? sec.id : null);
      const title = (p.title || clean).slice(0, 300);
      const capture: Partial<Task> = {
        title,
        due: p.due,
        hasTime: p.due ? p.hasTime : false,
        priority: p.priority,
        tags: p.tags,
        projectId,
        recurrence: p.recurrence,
        estimateMin: p.estimateMin,
        reminderMin: p.due && p.hasTime ? 0 : null,
        reminderAt: null,
        reminderRepeatMin: null,
        planDate: !p.due && sec.kind === "today" ? startOfDay(Date.now()) : null,
        status: "todo",
      };
      dispatch({
        type: "ui",
        patch: { capture, selectedTaskId: "new", voiceOpen: false, paletteOpen: false, focusMode: false, editor: null, sidebarOpen: false },
      });
      toast(`Из буфера: ${title}`, "info");
    };

    const handleNotificationAction = (action: string, taskId?: string | null) => {
      if (!taskId) return;
      const t = ref.current.tasks.find((x) => x.id === taskId);
      if (!t || t.deletedAt) { toast("Задача из уведомления не найдена", "warn"); return; }
      if (action === "done") {
        if (t.status !== "done") setStatus(t.id, "done");
        else toast("Задача уже выполнена", "info");
        return;
      }
      if (action === "snooze15") {
        if (t.status === "done") { toast("Задача уже выполнена", "info"); return; }
        // Снуз — это абсолютное напоминание; сам срок задачи не трогаем.
        dispatch({ type: "task/snooze", id: t.id, minutes: 15 });
        return;
      }
      if (action === "tomorrow") {
        dispatch({ type: "tasks/move", ids: [t.id], days: 1 });
        return;
      }
      if (action === "tap") {
        dispatch({ type: "ui", patch: { selectedTaskId: t.id, paletteOpen: false, voiceOpen: false, focusMode: false, editor: null, capture: null } });
      }
    };

    const navigate = (s: Section) => dispatch({
      type: "ui",
      patch: {
        section: s, search: "", sidebarOpen: false, paletteOpen: false,
        statusFilter: null, priorityFilter: null, projectFilter: null, tagFilter: null,
        overdueOnly: false, noDateOnly: false,
      },
    });
    const setView = (v: ViewMode) => dispatch({ type: "ui", patch: { view: v } });

    /** Общий перенос из голосовых команд и NLU: одинаковая семантика срока и hasTime. */
    const rescheduleTask = (t: Task, target: MoveTarget, notify: Notify = toast) => {
      if ("clear" in target) {
        dispatch({ type: "task/update", id: t.id, patch: { due: null, hasTime: false, reminderMin: null } });
        notify(`Срок снят: ${t.title}`, "ok");
        return;
      }
      if ("days" in target) {
        const old = t.due && t.hasTime ? new Date(t.due) : null;
        const due = atTime(addDays(Date.now(), target.days), old?.getHours() ?? 18, old?.getMinutes() ?? 0);
        dispatch({ type: "task/update", id: t.id, patch: { due, hasTime: !!old } });
        notify(`Перенесено: ${t.title} → ${fmtDate(due)}${old ? " " + fmtTime(due) : ""}`, "ok");
        return;
      }
      dispatch({ type: "task/update", id: t.id, patch: { due: target.due, hasTime: target.hasTime } });
      notify(`Перенесено: ${t.title} → ${fmtDate(target.due)}${target.hasTime ? " " + fmtTime(target.due) : ""}`, "ok");
    };

    const runCommand = (cmd: VoiceAction, notify: Notify = toast, silent = false) => {
      switch (cmd.type) {
        case "show":
          navigate({ kind: cmd.target });
          notify("Открыто: " + { today: "Сегодня", all: "Все задачи", upcoming: "План", analytics: "Аналитика" }[cmd.target], "info");
          break;
        case "delete_done": {
          const ids = ref.current.tasks.filter((t) => t.status === "done" && !t.deletedAt && !t.archived).map((t) => t.id);
          if (ids.length) {
            deleteTasks(ids, silent);
            if (silent) notify(`Удалено задач: ${ids.length}`, "ok");
          } else notify("Выполненных задач нет", "info");
          break;
        }
        case "focus_on":
          dispatch({ type: "ui", patch: { focusMode: true } });
          if (!ref.current.pomo.running) dispatch({ type: "pomo", op: "start" });
          notify("Режим фокуса включён", "ok");
          break;
        case "pomo_start":
          dispatch({ type: "pomo", op: "start" });
          notify(`Помодоро запущен · ${ref.current.settings.focusMin} мин`, "ok");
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
            notify("Следующая: " + t.title, "ok");
          } else notify("Все задачи выполнены 🎉", "ok");
          break;
        }
        case "stop":
          dispatch({ type: "pomo", op: "pause" });
          dispatch({ type: "track/stopAll" });
          notify("Таймер и трекинг остановлены", "warn");
          break;
        case "project": {
          const name = cmd.name.toLowerCase();
          const pr = ref.current.projects.find((p) => p.name.toLowerCase() === name);
          if (pr) {
            navigate({ kind: "project", id: pr.id });
            notify("Открыто: " + pr.name, "info");
          } else {
            notify("Проект не найден: " + cmd.name, "warn");
          }
          break;
        }
        case "complete_current": {
          const id = ref.current.pomo.taskId ?? ref.current.selectedTaskId;
          const t = id ? ref.current.tasks.find((x) => x.id === id) : null;
          if (t && t.status !== "done" && !t.deletedAt && !t.archived) {
            setStatus(t.id, "done", silent);
            notify("Задача завершена: " + t.title, "ok");
          } else {
            notify("Нет текущей задачи для завершения", "info");
          }
          break;
        }
        case "note": {
          const n = addNote({ content: cmd.text });
          notify(`Заметка создана: ${n.title}`, "ok");
          break;
        }
        case "repeat": {
          const last = ref.current.lastVoiceText;
          if (last) void interpretVoice(last, notify, silent);
          else notify("Нет фразы для повтора", "warn");
          break;
        }
        case "digest": {
          notify(buildDigest(ref.current.tasks, Date.now()), "info");
          break;
        }
        case "reschedule": {
          const t = pickTask(ref.current.tasks, cmd.query);
          if (!t) { notify(`Задача не найдена: «${cmd.query}»`, "warn"); break; }
          const target = resolveMoveTarget(cmd.target);
          if (!target) { notify(`Не понял срок: «${cmd.target}»`, "warn"); break; }
          rescheduleTask(t, target, notify);
          break;
        }
        case "rename_task": {
          const t = pickTask(ref.current.tasks, cmd.query);
          if (!t) { notify(`Задача не найдена: «${cmd.query}»`, "warn"); break; }
          const title = cmd.title.trim();
          if (!title) { notify("Новое название пустое", "warn"); break; }
          dispatch({ type: "task/update", id: t.id, patch: { title } });
          notify(`Переименовано: ${t.title} → ${title}`, "ok");
          break;
        }
        case "append_note": {
          const t = pickTask(ref.current.tasks, cmd.query);
          if (!t) { notify(`Задача не найдена: «${cmd.query}»`, "warn"); break; }
          const text = cmd.text.trim();
          if (!text) { notify("Текст заметки пустой", "warn"); break; }
          dispatch({ type: "task/update", id: t.id, patch: { notes: joinNoteText(t.notes, text) } });
          notify(`Заметка добавлена: ${t.title}`, "ok");
          break;
        }
      }
    };

    /* ============================================================
     * ГОЛОСОВОЙ ВВОД
     * Единый маршрут для wake word, кнопки микрофона и быстрого ввода:
     *   1) детерминированные команды (регулярки, работают без Ollama);
     *   2) NLU через локальную Ollama (прокси в Rust, без CORS);
     *   3) обычная фраза — задача через парсер (fallback).
     * ============================================================ */

    const runDeterministic = (clean: string, notify: Notify): boolean => {
      // 1. Навигация: «покажи/открой ...» (без доп. текста после раздела)
      const navMatch = clean.match(
        /^(?:пожалуйста[,\s]+)?(?:покажи|показать|открой|открыть|перейди(?:\s+в)?|зайди(?:\s+в)?)\s+(?:мне\s+)?(заметк[аиу]?|настройк[аиу]?|аналитик[ауы]?|сегодня|на\s+сегодня|все\s+задачи|все|предстоящ(?:ие|их)?|план|календарь|архив)(?:\s*[.!?]*)$/i
      );
      if (navMatch) {
        const w = navMatch[1].toLowerCase();
        const kind: Section["kind"] =
          w.startsWith("заметк") ? "notes" :
          w.startsWith("настройк") ? "settings" :
          w.startsWith("аналитик") ? "analytics" :
          w.startsWith("сегодня") || w.startsWith("на сегодня") ? "today" :
          w.startsWith("предстоящ") || w.startsWith("план") || w.startsWith("календар") ? "upcoming" :
          w.startsWith("архив") ? "archive" :
          "all";
        navigate({ kind } as Section);
        notify(`Открыто: ${sectionLabel(kind)}`, "info");
        return true;
      }

      // 2. Остановка фокуса/трекинга (без \b: JS не считает кириллицу \w-символами)
      if (/^(?:пожалуйста[,\s]+)?(?:останови|выключи|стоп|прекрати)\s+(?:фокус|помодоро|таймер|трекинг|рекинг|рэкинг|запись)(?![а-яёa-z])/i.test(clean)) {
        dispatch({ type: "pomo", op: "pause" });
        dispatch({ type: "track/stopAll" });
        notify("Остановлено", "warn");
        return true;
      }

      // 3. «Фокус на задаче X» / «включи фокус на задачи X»
      const focusOn = clean.match(
        /^(?:пожалуйста[,\s]+)?(?:(?:включ|запуст|начн|вруб)\w*\s+)?фокус\s+(?:на|по)\s+(?:задач[аеуи]?\s+)?(.+)$/i
      );
      if (focusOn) {
        const q = focusOn[1].replace(/[.!?]+$/, "").trim();
        const t = pickTask(ref.current.tasks, q);
        if (t) {
          dispatch({ type: "pomo/task", taskId: t.id });
          dispatch({ type: "pomo", op: "start" });
          dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: t.id } });
          notify(`Фокус на задаче: ${t.title}`, "ok");
        } else {
          notify(`Задача не найдена: «${q}»`, "warn");
        }
        return true;
      }

      // 4. «Трекинг на задаче X» / «включи трекинг на X»
      const trackOn = clean.match(
        /^(?:пожалуйста[,\s]+)?(?:(?:включ|запуст|начн|вруб)\w*\s+)?(?:трекинг|рекинг|рэкинг|таймер|запись)\s+(?:на|по)\s+(?:задач[аеуи]?\s+)?(.+)$/i
      );
      if (trackOn) {
        const q = trackOn[1].replace(/[.!?]+$/, "").trim();
        const t = pickTask(ref.current.tasks, q);
        if (t) {
          const hasOpen = t.entries.some((e) => !e.end);
          if (hasOpen) { notify("Трекинг уже идёт", "info"); return true; }
          dispatch({ type: "track/stopAll" });
          dispatch({ type: "track/toggle", id: t.id });
          notify(`Трекинг: ${t.title}`, "ok");
        } else {
          notify(`Задача не найдена: «${q}»`, "warn");
        }
        return true;
      }

      return false;
    };

    const buildNluContext = () => {
      const now = new Date();
      const selectedTaskTitle =
        ref.current.selectedTaskId && ref.current.selectedTaskId !== "new"
          ? ref.current.tasks.find((t) => t.id === ref.current.selectedTaskId)?.title ?? null
          : null;
      const selectedNoteTitle = ref.current.selectedNoteId
        ? ref.current.notes.find((n) => n.id === ref.current.selectedNoteId)?.title ?? null
        : null;
      const pomoTaskTitle = ref.current.pomo.taskId
        ? ref.current.tasks.find((t) => t.id === ref.current.pomo.taskId)?.title ?? null
        : null;
      return {
        today: now.toLocaleDateString("ru-RU"),
        dateTable: buildDateTable(now),
        nowTime: now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        projects: ref.current.projects.map((p) => p.name),
        tasks: ref.current.tasks.filter((t) => !t.deletedAt && !t.archived).slice(0, 30).map((t) => t.title),
        notes: ref.current.notes.filter((n) => !n.deletedAt).slice(0, 30).map((n) => n.title),
        currentSection: JSON.stringify(ref.current.section),
        selectedTask: selectedTaskTitle,
        selectedNote: selectedNoteTitle,
        pomoTask: pomoTaskTitle,
      };
    };

    const runNluAction = (action: NluAction, clean: string, notify: Notify, silent = false): VoiceResult | null => {
      if (action.action === "none") return null;
      const done: VoiceResult = { kind: "command", label: clean };
      switch (action.action) {
        case "create_task": {
          const due = parseDueLoose(action.due ?? null);
          const rawProject = action.project?.trim() || null;
          let projectId: string | null = null;
          if (rawProject) {
            const pr = ref.current.projects.find((p) => p.name.toLowerCase() === rawProject.toLowerCase());
            const mentioned = clean.toLowerCase().includes(rawProject.toLowerCase()) || /проект/i.test(clean);
            if (pr && mentioned) projectId = pr.id;
          }
          const { task, hint } = createTask({
            title: action.title.trim() || "Новая задача",
            due,
            priority: (action.priority && action.priority >= 1 && action.priority <= 4 ? action.priority : 4) as Priority,
            projectId,
          });
          notify(`Создано: ${task.title}${due ? " · " + fmtDate(due) : ""}`, "ok");
          if (hint) notify(hint, "info");
          return { kind: "task", label: task.title };
        }
        case "edit_task": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) { notify(`Задача не найдена: «${action.query}»`, "warn"); return done; }
          const patch: Partial<Task> = {};
          if (action.title && action.title.trim()) patch.title = action.title.trim();
          if (action.notesReplace != null) patch.notes = action.notesReplace;
          if (action.notesAppend != null) patch.notes = joinNoteText(t.notes, action.notesAppend);
          if (action.due !== undefined) {
            if (action.due === null) patch.due = null;
            else { const d = parseDueLoose(action.due); if (d !== null) patch.due = d; }
          }
          if (action.priority != null) {
            const pr = Number(action.priority);
            if (pr >= 1 && pr <= 4) patch.priority = pr as Priority;
          }
          if (action.project !== undefined) {
            if (action.project === null) patch.projectId = null;
            else {
              const pr = ref.current.projects.find((p) => p.name.toLowerCase() === action.project!.toLowerCase());
              if (pr) patch.projectId = pr.id;
            }
          }
          dispatch({ type: "task/update", id: t.id, patch });
          notify(`Задача обновлена: ${patch.title ?? t.title}`, "ok");
          return done;
        }
        case "complete_task": {
          const q = action.query?.trim();
          const t = q
            ? pickTask(ref.current.tasks, q)
            : (ref.current.pomo.taskId ? ref.current.tasks.find((x) => x.id === ref.current.pomo.taskId) : null) ??
              (ref.current.selectedTaskId && ref.current.selectedTaskId !== "new"
                ? ref.current.tasks.find((x) => x.id === ref.current.selectedTaskId)
                : null);
          if (!t) { notify(q ? `Задача не найдена: «${q}»` : "Нет текущей задачи", "warn"); return done; }
          if (t.status !== "done") { setStatus(t.id, "done", silent); notify(`Задача завершена: ${t.title}`, "ok"); }
          else notify("Задача уже выполнена", "info");
          return done;
        }
        case "delete_task": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) { notify(`Задача не найдена: «${action.query}»`, "warn"); return done; }
          deleteTasks([t.id], silent);
          if (silent) notify(`Удалена задача: ${t.title}`, "warn");
          return done;
        }
        case "start_track": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) { notify(`Задача не найдена: «${action.query}»`, "warn"); return done; }
          const open = t.entries.some((e) => !e.end);
          if (open) { notify("Трекинг уже идёт", "info"); return done; }
          dispatch({ type: "track/stopAll" });
          dispatch({ type: "track/toggle", id: t.id });
          notify(`Трекинг: ${t.title}`, "ok");
          return done;
        }
        case "stop_track":
          dispatch({ type: "track/stopAll" });
          notify("Трекинг остановлен", "warn");
          return done;
        case "focus_task": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) { notify(`Задача не найдена: «${action.query}»`, "warn"); return done; }
          dispatch({ type: "pomo/task", taskId: t.id });
          dispatch({ type: "pomo", op: "start" });
          dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: t.id } });
          notify(`Фокус на задаче: ${t.title}`, "ok");
          return done;
        }
        case "create_note": {
          const n = addNote({ title: action.title ?? undefined, content: action.text });
          dispatch({ type: "ui", patch: { section: { kind: "notes" }, selectedNoteId: n.id } });
          notify(`Заметка создана: ${n.title}`, "ok");
          return { kind: "command", label: `заметка «${n.title}»` };
        }
        case "edit_note": {
          const n = pickNote(ref.current.notes, action.query);
          if (!n) { notify(`Заметка не найдена: «${action.query}»`, "warn"); return done; }
          let content = n.content;
          if (action.replace != null) content = action.replace;
          if (action.append != null) content = joinNoteText(content, action.append);
          if (action.prepend != null) content = joinNoteText(action.prepend, content);
          const patch: Partial<Note> = { content };
          if (action.title && action.title.trim()) patch.title = action.title.trim();
          dispatch({ type: "note/update", id: n.id, patch });
          dispatch({ type: "ui", patch: { section: { kind: "notes" }, selectedNoteId: n.id } });
          notify(`Заметка обновлена: ${patch.title ?? n.title}`, "ok");
          return done;
        }
        case "open": {
          if (action.section) navigate({ kind: action.section } as Section);
          if (action.project) {
            const pr = ref.current.projects.find((p) => p.name.toLowerCase() === action.project!.toLowerCase());
            if (pr) navigate({ kind: "project", id: pr.id });
            else notify(`Проект не найден: «${action.project}»`, "warn");
          }
          if (action.tag) navigate({ kind: "tag", name: action.tag });
          if (action.note) {
            const n = pickNote(ref.current.notes, action.note);
            if (n) {
              dispatch({ type: "ui", patch: { section: { kind: "notes" }, selectedNoteId: n.id } });
              notify(`Открыта заметка: ${n.title}`, "info");
            } else {
              dispatch({ type: "ui", patch: { section: { kind: "notes" } } });
              notify("Заметки открыты", "info");
            }
          }
          return done;
        }
        case "start_pomo":
          dispatch({ type: "pomo", op: "start" });
          notify("Помодоро запущен", "ok");
          return done;
        case "stop":
          dispatch({ type: "pomo", op: "pause" });
          dispatch({ type: "track/stopAll" });
          notify("Остановлено", "warn");
          return done;
        case "delete_done": {
          const ids = ref.current.tasks.filter((t) => t.status === "done" && !t.deletedAt && !t.archived).map((t) => t.id);
          if (ids.length) {
            deleteTasks(ids, silent);
            if (silent) notify(`Удалено задач: ${ids.length}`, "ok");
          } else notify("Выполненных задач нет", "info");
          return done;
        }
        case "digest":
          notify(buildDigest(ref.current.tasks, Date.now()), "info");
          return done;
        case "reschedule": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) { notify(`Задача не найдена: «${action.query}»`, "warn"); return done; }
          const target = resolveMoveTarget(action.target);
          if (!target) { notify(`Не понял срок: «${action.target}»`, "warn"); return done; }
          rescheduleTask(t, target, notify);
          return done;
        }
      }
      return null;
    };

    const nluSafe = async (clean: string): Promise<NluAction> => {
      try {
        return await nlu(clean, buildNluContext());
      } catch (e) {
        console.warn("[NLU] ошибка, используем резервный парсер:", e);
        return { action: "none" };
      }
    };

    const interpretVoice = async (text: string, notify: Notify, silent = false): Promise<VoiceResult> => {
      const clean = text.trim();
      if (!clean) return { kind: "command", label: "" };
      // 1. Детерминированные команды (работают даже без Ollama)
      if (runDeterministic(clean, notify)) {
        dispatch({ type: "ui", patch: { lastVoiceText: clean } });
        return { kind: "command", label: clean };
      }
      const cmd = parseVoiceCommand(clean) ?? parseCommand(clean);
      if (cmd) {
        // «Повтори» не должно затирать фразу, которую как раз повторяем.
        if (cmd.type !== "repeat") dispatch({ type: "ui", patch: { lastVoiceText: clean } });
        runCommand(cmd, notify, silent);
        return { kind: "command", label: clean };
      }
      dispatch({ type: "ui", patch: { lastVoiceText: clean } });

      // 2. NLU через локальную Ollama
      const viaNlu = runNluAction(await nluSafe(clean), clean, notify, silent);
      if (viaNlu) return viaNlu;

      // 3. Обычная фраза — задача через парсер
      const m = clean.match(/^(?:добавь|создай|новая)\s+задачу[:\s]+(.*)/i);
      const taskText = m && m[1].trim() ? m[1].trim() : clean;
      let hint: string | null = null;
      const t = addParsed(parseTask(taskText), notify, (h) => { hint = h; });
      notify(`Создано: ${t.title}`, "ok");
      if (hint) notify(hint, "info");
      return { kind: "task", label: t.title };
    };

    /** Один голосовой маршрут для модалки (inline) и wake word (глобальный тост). */
    const runVoice = async (text: string, inline: boolean): Promise<VoiceResult> => {
      const feedback: { text: string; tone: Toast["tone"] }[] = [];
      const notify: Notify = inline
        ? (message, tone = "info") => { feedback.push({ text: message, tone }); }
        : toast;
      const result = await interpretVoice(text, notify, inline);
      const last = feedback[feedback.length - 1];
      return inline && last ? { ...result, message: last.text, tone: last.tone } : result;
    };

    const handleVoiceText = (text: string, opts?: { inline?: boolean }) => runVoice(text, !!opts?.inline);

    const handleVoiceCommand = (text: string, opts?: { inline?: boolean }) => {
      // Wake word, кнопка микрофона и быстрый ввод идут одним путём:
      // команды → NLU → задача. Без Ollama фраза всё равно создаст задачу.
      return runVoice(text, !!opts?.inline);
    };

    const createBackup = (auto: boolean, download = false) => {
      const s = ref.current;
      const data = backupData(s);
      const meta: BackupMeta = { id: uid(), at: Date.now(), size: data.length, auto };
      const keep = Math.min(200, Math.max(1, Math.round(Number(s.settings.backupKeep)) || 20));
      try {
        const prev = JSON.parse(storage.getItem("fokus-backups") || "[]") as { id: string; data: string }[];
        storage.setItem("fokus-backups", JSON.stringify([{ id: meta.id, data }, ...prev].slice(0, keep)));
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
      handleNotificationAction, captureFromText,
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
  }, [state.tasks, state.projects, state.notes, state.sessions, state.backups, state.unlocked, state.settings, state.view, state.sort, state.savedFilters,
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
    document.documentElement.dataset.glass = state.settings.glass ? "on" : "off";
    const acc = ACCENTS.find((a) => a.id === state.settings.accent) ?? ACCENTS[0];
    document.documentElement.style.setProperty("--accent", acc.hex);
    document.documentElement.style.setProperty("--accent-ink", acc.ink);
    setSoundEnabled(state.settings.sound);
  }, [state.settings.theme, state.settings.accent, state.settings.sound, state.settings.glass]);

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
      const fire = (key: string, text: string) => {
        if (notified.current.has(key)) return;
        notified.current.add(key);
        if (ref.current.settings.notifications) {
          api.toast(text, "warn");
          playChime();
        }
      };
      for (const t of ref.current.tasks) {
        if (t.status === "done" || t.deletedAt || t.archived) continue;
        // 1. Напоминание за N минут до дедлайна.
        if (t.due && t.reminderMin != null) {
          const fireAt = t.due - t.reminderMin * 60_000;
          if (fireAt <= now && t.due > now - 60_000) {
            fire(`due@${t.id}@${Math.round(fireAt)}`, `Напоминание: ${t.title} · в ${fmtTime(t.due)}`);
          }
        }
        // 2. Абсолютное напоминание (снуз, «напомнить в 15:00»).
        if (t.reminderAt != null && t.reminderAt <= now && t.reminderAt > now - 12 * 3_600_000) {
          fire(`abs@${t.id}@${Math.round(t.reminderAt)}`, `Напоминание: ${t.title} · ${fmtTime(t.reminderAt)}`);
        }
        // 3. Повторное напоминание о просрочке: бьём по сетке due + k·interval.
        if (t.due && t.reminderRepeatMin && t.reminderRepeatMin > 0 && t.due <= now) {
          const step = Math.max(1, t.reminderRepeatMin) * 60_000;
          const slot = t.due + Math.ceil((now - t.due) / step) * step;
          if (now - slot < 20_000) {
            const when = t.hasTime ? ` · срок был в ${fmtTime(t.due)}` : "";
            fire(`rep@${t.id}@${Math.round(slot)}`, `Просрочено: ${t.title}${when}`);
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

  // Автобэкап: первый — через 4 секунды после старта, дальше проверяем раз в минуту.
  // Раньше он срабатывал ровно один раз за запуск и интервал backupEveryH не соблюдался.
  useEffect(() => {
    const check = () => {
      const s = ref.current;
      if (!s.settings.autoBackup) return;
      const last = s.backups[0]?.at ?? 0;
      const every = Math.max(1, s.settings.backupEveryH) * 3_600_000;
      if (Date.now() - last >= every) api.createBackup(true);
    };
    const first = setTimeout(check, 4000);
    const timer = setInterval(check, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [api]);

  return <Ctx.Provider value={{ state, dispatch, api }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("StoreProvider missing");
  return v;
}

/** Сколько дополнительных фильтров (кроме поиска) сейчас включено. */
export function activeFilterCount(state: AppState): number {
  return (
    (state.statusFilter ? 1 : 0) +
    (state.priorityFilter ? 1 : 0) +
    (state.projectFilter ? 1 : 0) +
    (state.tagFilter ? 1 : 0) +
    (state.overdueOnly ? 1 : 0) +
    (state.noDateOnly ? 1 : 0)
  );
}

export function selectTasks(state: AppState): Task[] {
  const { section, search, showDone } = state;
  const today = startOfDay(Date.now());
  const todayMs = today;
  const q = search.trim().toLowerCase();
  let list = state.tasks.filter((t) => !t.deletedAt);

  if (section.kind === "archive") list = list.filter((t) => t.archived || t.status === "done");
  else list = list.filter((t) => !t.archived);

  if (q) {
    // Глобальный поиск из верхней панели: ищем по всем разделам, а не только по открытому.
    const projectName = (t: Task) => state.projects.find((p) => p.id === t.projectId)?.name.toLowerCase() ?? "";
    list = list.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      (t.notes ?? "").toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      projectName(t).includes(q)
    );
  } else {
    switch (section.kind) {
      case "today":
        list = list.filter((t) =>
          (t.planDate != null && t.planDate < todayMs + DAY) ||
          (t.due !== null && t.due < todayMs + DAY) ||
          (t.status === "done" && t.completedAt !== null && t.completedAt >= todayMs)
        );
        break;
      case "upcoming":
        list = list.filter((t) =>
          (t.due !== null && t.due >= todayMs + DAY) ||
          (t.planDate != null && t.planDate >= todayMs + DAY)
        );
        break;
      case "someday":
        list = list.filter((t) => t.due === null && t.planDate === null && t.status !== "done");
        break;
      case "project":
        list = list.filter((t) => t.projectId === section.id);
        break;
      case "tag":
        list = list.filter((t) => t.tags.includes(section.name));
        break;
    }
  }

  if (state.statusFilter) list = list.filter((t) => t.status === state.statusFilter);
  if (state.priorityFilter) list = list.filter((t) => t.priority === state.priorityFilter);
  if (state.projectFilter) {
    list = state.projectFilter === "none"
      ? list.filter((t) => t.projectId === null)
      : list.filter((t) => t.projectId === state.projectFilter);
  }
  if (state.tagFilter) list = list.filter((t) => t.tags.includes(state.tagFilter!));
  if (state.overdueOnly) list = list.filter((t) => t.due !== null && t.due < Date.now() && t.status !== "done");
  if (state.noDateOnly) list = list.filter((t) => t.due === null && (t.planDate === null || t.planDate === undefined));
  if (!showDone && state.statusFilter !== "done" && section.kind !== "archive") list = list.filter((t) => t.status !== "done");
  return sortTasks(list, state.sort);
}

export function sortTasks(list: Task[], sort: AppState["sort"]): Task[] {
  const arr = [...list];
  const when = (t: Task) => t.due ?? t.planDate ?? Infinity;
  switch (sort) {
    case "priority": return arr.sort((a, b) => a.priority - b.priority || when(a) - when(b));
    case "due": return arr.sort((a, b) => when(a) - when(b));
    case "created": return arr.sort((a, b) => b.createdAt - a.createdAt);
    case "manual": return arr.sort((a, b) => a.order - b.order);
    default:
      return arr.sort((a, b) => {
        const ad = a.status === "done" ? 1 : 0, bd = b.status === "done" ? 1 : 0;
        return ad - bd || a.priority - b.priority || when(a) - when(b) || a.order - b.order;
      });
  }
}

export function selectNotes(state: AppState, query = ""): Note[] {
  const q = query.trim().toLowerCase();
  let list = state.notes.filter((n) => !n.deletedAt);
  if (q) {
    list = list.filter((n) =>
      (n.title || "").toLowerCase().includes(q) ||
      (n.content || "").toLowerCase().includes(q) ||
      (n.context || "").toLowerCase().includes(q) ||
      (n.tags ?? []).some((t) => t.toLowerCase().includes(q)) ||
      (state.projects.find((p) => p.id === n.projectId)?.name.toLowerCase() ?? "").includes(q)
    );
  }
  return [...list].sort((a, b) => {
    const pa = a.pinned ? 1 : 0, pb = b.pinned ? 1 : 0;
    if (pa !== pb) return pb - pa;
    return b.updatedAt - a.updatedAt;
  });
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
             