export type Priority = 1 | 2 | 3 | 4;
export type Status = "todo" | "progress" | "review" | "waiting" | "blocked" | "done";
export type ViewMode = "list" | "kanban" | "calendar" | "timeline";

export interface Recurrence {
  kind: "daily" | "weekdays" | "weekly" | "custom";
  interval?: number;
  weekdays?: number[];
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
  children: Subtask[];
}

export interface TimeEntry {
  id: string;
  start: number;
  end: number | null;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  status: Status;
  priority: Priority;
  projectId: string | null;
  tags: string[];
  due: number | null;
  hasTime: boolean;
  reminderMin: number | null;
  recurrence: Recurrence | null;
  estimateMin: number | null;
  subtasks: Subtask[];
  createdAt: number;
  completedAt: number | null;
  archived: boolean;
  deletedAt: number | null;
  order: number;
  trackedSec: number;
  entries: TimeEntry[];
  /** Сколько раз дедлайн переносился на более поздний срок. */
  rescheduleCount?: number;
  demo?: boolean;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface FocusSession {
  id: string;
  taskId: string | null;
  taskTitle: string;
  start: number;
  minutes: number;
  kind: "focus" | "break";
  demo?: boolean;
}

export interface BackupMeta {
  id: string;
  at: number;
  size: number;
  auto: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  projectId?: string | null;
  tags?: string[];
  pinned?: boolean;
  deletedAt?: number | null;
}

export type Section =
  | { kind: "today" }
  | { kind: "all" }
  | { kind: "upcoming" }
  | { kind: "archive" }
  | { kind: "analytics" }
  | { kind: "settings" }
  | { kind: "architecture" }
  | { kind: "project"; id: string }
  | { kind: "tag"; name: string }
  | { kind: "notes" };

export type SortMode = "smart" | "priority" | "due" | "created" | "manual";

export interface Settings {
  theme: "dark" | "light";
  accent: string;
  sound: boolean;
  notifications: boolean;
  whisperModel: "tiny" | "base" | "small";
  whisperLang: "ru" | "en";
  voiceFallback: boolean;
  focusMin: number;
  breakMin: number;
  longBreakMin: number;
  cyclesBeforeLong: number;
  autoBackup: boolean;
  backupEveryH: number;
  backupKeep: number;
  weekStart: 1;
  extraViews: boolean;
  gamification: boolean;
  handsFree: boolean;
  wakeSilenceSec: number;
}

export interface PomoState {
  phase: "focus" | "break" | "long";
  running: boolean;
  endsAt: number | null;
  remaining: number;
  taskId: string | null;
  cycle: number;
}

export interface Toast {
  id: string;
  text: string;
  tone: "ok" | "info" | "warn" | "danger";
  undo?: boolean;
  icon?: string;
}

export interface AppState {
  tasks: Task[];
  projects: Project[];
  sessions: FocusSession[];
  backups: BackupMeta[];
  unlocked: Record<string, number>;
  settings: Settings;
  pomo: PomoState;
  focusMode: boolean;
  section: Section;
  view: ViewMode;
  search: string;
  sort: SortMode;
  statusFilter: Status | null;
  showDone: boolean;
  selectedTaskId: string | null;
  paletteOpen: boolean;
  paletteMode: "all" | "commands";
  voiceOpen: boolean;
  sidebarOpen: boolean;
  toasts: Toast[];
  lastDeleted: string[];
  lastVoiceText: string;
  selection: string[];
  history: import("./utils/history").HistoryEntry[];
  saveError: boolean;
  folder: import("./utils/folderBackup").Folder;
  editor: { kind: "project"; id: string } | { kind: "tag"; name: string } | null;
  notes: Note[];
  selectedNoteId: string | null;
  /** Заготовка новой задачи из буфера обмена (открывается в редакторе). */
  capture: Partial<Task> | null;
}

export const STATUS_META: Record<Status, { label: string; color: string; short: string }> = {
  todo: { label: "К работе", color: "var(--p4)", short: "TODO" },
  progress: { label: "В работе", color: "var(--p3)", short: "WIP" },
  review: { label: "Ревью", color: "var(--p2)", short: "REVIEW" },
  waiting: { label: "Ждёт", color: "var(--warn)", short: "WAIT" },
  blocked: { label: "Заблокировано", color: "var(--danger)", short: "BLOCK" },
  done: { label: "Готово", color: "var(--ok)", short: "DONE" },
};
export const STATUS_ORDER: Status[] = ["todo", "progress", "review", "waiting", "blocked", "done"];

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  1: { label: "P1 · Критичный", color: "var(--p1)" },
  2: { label: "P2 · Высокий", color: "var(--p2)" },
  3: { label: "P3 · Средний", color: "var(--p3)" },
  4: { label: "P4 · Низкий", color: "var(--p4)" },
};

export const ACCENTS: { id: string; name: string; hex: string; ink: string }[] = [
  { id: "blue", name: "Синий", hex: "#3b6ef6", ink: "#ffffff" },
  { id: "lime", name: "Лайм", hex: "#a8e63c", ink: "#10150a" },
  { id: "amber", name: "Янтарь", hex: "#ffb224", ink: "#1a1204" },
  { id: "coral", name: "Коралл", hex: "#ff5d6c", ink: "#ffffff" },
  { id: "cyan", name: "Циан", hex: "#2fd4e6", ink: "#04181b" },
  { id: "violet", name: "Ирис", hex: "#a78bfa", ink: "#14082e" },
  { id: "magenta", name: "Магента", hex: "#f45bb5", ink: "#ffffff" },
];

export const RECURRENCE_LABEL = (r: Recurrence | null): string => {
  if (!r) return "Без повтора";
  const days = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
  switch (r.kind) {
    case "daily": return "Каждый день";
    case "weekdays": return "По будням";
    case "weekly": return r.weekdays?.length ? "По " + r.weekdays.map((d) => days[d]).join(", ") : "Каждую неделю";
    case "custom": return `Каждые ${r.interval ?? 2} дн.`;
  }
};

export const uid = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);