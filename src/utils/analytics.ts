import type { FocusSession, Project, Task } from "../types";
import { dayKey, startOfDay, fmtTime, DAY } from "./date";

export interface DayStat {
  key: string;
  date: number;
  done: number;
  focusMin: number;
}

export function buildDaily(tasks: Task[], sessions: FocusSession[], days: number): DayStat[] {
  const map = new Map<string, DayStat>();
  const today = startOfDay(Date.now());
  for (let i = days - 1; i >= 0; i--) {
    const d = today - i * DAY;
    map.set(dayKey(d), { key: dayKey(d), date: d, done: 0, focusMin: 0 });
  }
  for (const t of tasks) {
    if (t.status === "done" && t.completedAt && !t.deletedAt) {
      const s = map.get(dayKey(t.completedAt));
      if (s) s.done++;
    }
  }
  for (const s of sessions) {
    if (s.kind !== "focus") continue;
    const st = map.get(dayKey(s.start));
    if (st) st.focusMin += s.minutes;
  }
  return [...map.values()];
}

export function computeStreak(tasks: Task[]): number {
  const set = new Set<string>();
  for (const t of tasks) if (t.status === "done" && t.completedAt && !t.deletedAt) set.add(dayKey(t.completedAt));
  let streak = 0;
  let d = startOfDay(Date.now());
  if (!set.has(dayKey(d))) d -= DAY; // сегодняшний день ещё может «дойти»
  while (set.has(dayKey(d))) { streak++; d -= DAY; }
  return streak;
}

export interface AchStats {
  doneTotal: number;
  streak: number;
  focusSessions: number;
  focusHours: number;
  earlyBird: number;
  nightOwl: number;
  maxDay: number;
  weekendDone: number;
  projectsUsed: number;
}

export function achStats(tasks: Task[], sessions: FocusSession[], daily: DayStat[]): AchStats {
  const done = tasks.filter((t) => t.status === "done" && !t.deletedAt);
  return {
    doneTotal: done.length,
    streak: computeStreak(tasks),
    focusSessions: sessions.filter((s) => s.kind === "focus").length,
    focusHours: sessions.reduce((a, s) => a + (s.kind === "focus" ? s.minutes : 0), 0) / 60,
    earlyBird: done.filter((t) => t.completedAt && new Date(t.completedAt).getHours() < 9).length,
    nightOwl: done.filter((t) => t.completedAt && new Date(t.completedAt).getHours() >= 23).length,
    maxDay: daily.reduce((a, d) => Math.max(a, d.done), 0),
    weekendDone: done.filter((t) => t.completedAt && [0, 6].includes(new Date(t.completedAt).getDay())).length,
    projectsUsed: new Set(done.map((t) => t.projectId).filter(Boolean)).size,
  };
}

export type ReportPeriod = "today" | "week";

export interface ReportProjectTime {
  id: string | null;
  name: string;
  color: string;
  minutes: number;
}

export interface ReportRescheduled {
  id: string;
  title: string;
  count: number;
}

export interface PeriodReport {
  period: ReportPeriod;
  from: number;
  to: number;
  /** Завершено задач за период (по completedAt). */
  done: number;
  /** Активные задачи с истёкшим дедлайном на момент отчёта. */
  overdue: number;
  /** Минуты помодоро-сессий за период. */
  focusMin: number;
  /** Минуты трекинга (записи таймера), попавшие в период. */
  trackedMin: number;
  totalMin: number;
  byProject: ReportProjectTime[];
  /** Топ задач, которые чаще всего переносились (Task.rescheduleCount). */
  topRescheduled: ReportRescheduled[];
}

/** Отчёт за сегодня или последние 7 дней: сделано, просрочено, куда ушло время, топ переносов. */
export function buildPeriodReport(
  tasks: Task[],
  sessions: FocusSession[],
  projects: Project[],
  period: ReportPeriod,
  now = Date.now()
): PeriodReport {
  const to = now;
  const from = period === "today" ? startOfDay(now) : startOfDay(now) - 6 * DAY;
  const alive = tasks.filter((t) => !t.deletedAt);
  const done = alive.filter((t) => t.status === "done" && t.completedAt !== null && t.completedAt >= from && t.completedAt <= to).length;
  const overdue = alive.filter((t) => !t.archived && t.status !== "done" && t.due !== null && t.due < to).length;

  const perProject = new Map<string | null, number>();
  const addTime = (projectId: string | null, minutes: number) => {
    if (minutes <= 0) return;
    perProject.set(projectId, (perProject.get(projectId) ?? 0) + minutes);
  };

  let trackedMin = 0;
  for (const t of alive) {
    const projectId = t.projectId ?? null;
    for (const e of t.entries) {
      const end = e.end ?? to;
      const s = Math.max(e.start, from);
      const f = Math.min(end, to);
      if (f > s) {
        const m = (f - s) / 60_000;
        trackedMin += m;
        addTime(projectId, m);
      }
    }
  }

  let focusMin = 0;
  const projectByTask = new Map(alive.map((t) => [t.id, t.projectId ?? null] as const));
  for (const s of sessions) {
    if (s.kind !== "focus" || s.start < from || s.start > to) continue;
    focusMin += s.minutes;
    addTime((s.taskId && projectByTask.get(s.taskId)) || null, s.minutes);
  }

  const byProject: ReportProjectTime[] = [...perProject.entries()]
    .map(([id, minutes]) => {
      const p = id ? projects.find((x) => x.id === id) : undefined;
      return { id, name: p?.name ?? "Без проекта", color: p?.color ?? "#8b93a7", minutes: Math.round(minutes) };
    })
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  const topRescheduled: ReportRescheduled[] = alive
    .filter((t) => (t.rescheduleCount ?? 0) > 0)
    .sort((a, b) => (b.rescheduleCount ?? 0) - (a.rescheduleCount ?? 0) || a.priority - b.priority)
    .slice(0, 5)
    .map((t) => ({ id: t.id, title: t.title, count: t.rescheduleCount ?? 0 }));

  return {
    period, from, to, done, overdue,
    focusMin: Math.round(focusMin), trackedMin: Math.round(trackedMin),
    totalMin: Math.round(focusMin + trackedMin), byProject, topRescheduled,
  };
}

/** Короткий дайджест на сегодня для голосовой команды «Что у меня на сегодня?». */
export function buildDigest(tasks: Task[], now = Date.now()): string {
  const start = startOfDay(now);
  const end = start + DAY;
  const alive = tasks.filter((t) => !t.deletedAt && !t.archived);
  const active = alive.filter((t) => t.status !== "done");
  const today = active
    .filter((t) => t.due !== null && t.due >= start && t.due < end)
    .sort((a, b) => (a.due ?? 0) - (b.due ?? 0) || a.priority - b.priority);
  const overdue = active
    .filter((t) => t.due !== null && t.due < start)
    .sort((a, b) => (a.due ?? 0) - (b.due ?? 0) || a.priority - b.priority);
  const doneToday = alive.filter((t) => t.status === "done" && t.completedAt !== null && t.completedAt >= start && t.completedAt < end);

  const count = (n: number) => `${n} ${n === 1 ? "задача" : n >= 2 && n <= 4 ? "задачи" : "задач"}`;
  if (today.length === 0 && overdue.length === 0) {
    return `На сегодня активных задач нет — свободный день. Выполнено сегодня: ${doneToday.length}.`;
  }
  const head = today.length === 0
    ? "На сегодня задач с дедлайном нет."
    : `Сегодня: ${count(today.length)}${overdue.length ? `, просрочено ${overdue.length}` : ""}.`;
  const fmt = (t: Task) => `${t.due && t.hasTime ? fmtTime(t.due) + " — " : ""}${t.title}`;
  const parts = [head];
  if (today.length) {
    parts.push(`Ближайшие: ${today.slice(0, 3).map(fmt).join("; ")}${today.length > 3 ? ` и ещё ${today.length - 3}` : ""}.`);
  }
  if (overdue.length) {
    parts.push(`Просрочено: ${overdue.slice(0, 2).map((t) => t.title).join("; ")}${overdue.length > 2 ? ` и ещё ${overdue.length - 2}` : ""}.`);
  }
  parts.push(`Выполнено сегодня: ${doneToday.length}.`);
  return parts.join(" ");
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  color: string;
  goal: number;
  value: (s: AchStats) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first", title: "Первый шаг", desc: "Завершить первую задачу", icon: "flag", color: "var(--ok)", goal: 1, value: (s) => s.doneTotal },
  { id: "ten", title: "Разгон", desc: "10 завершённых задач", icon: "zap", color: "var(--p2)", goal: 10, value: (s) => s.doneTotal },
  { id: "fifty", title: "Полсотни", desc: "50 завершённых задач", icon: "medal", color: "var(--p3)", goal: 50, value: (s) => s.doneTotal },
  { id: "twohundred", title: "Машина продуктивности", desc: "200 завершённых задач", icon: "trophy", color: "var(--accent)", goal: 200, value: (s) => s.doneTotal },
  { id: "streak3", title: "Три дня подряд", desc: "Streak 3 дня", icon: "flame", color: "var(--p2)", goal: 3, value: (s) => s.streak },
  { id: "streak7", title: "Неделя огня", desc: "Streak 7 дней", icon: "flame", color: "var(--p1)", goal: 7, value: (s) => s.streak },
  { id: "streak30", title: "Месяц дисциплины", desc: "Streak 30 дней", icon: "crown", color: "var(--accent)", goal: 30, value: (s) => s.streak },
  { id: "focus10", title: "Глубокая работа", desc: "10 pomodoro-сессий", icon: "timer", color: "var(--p1)", goal: 10, value: (s) => s.focusSessions },
  { id: "focus50", title: "Монах фокуса", desc: "25 часов в фокусе", icon: "brain", color: "var(--p3)", goal: 25, value: (s) => Math.floor(s.focusHours) },
  { id: "early", title: "Жаворонок", desc: "5 задач до 9 утра", icon: "sunrise", color: "var(--p2)", goal: 5, value: (s) => s.earlyBird },
  { id: "night", title: "Полуночник", desc: "3 задачи после 23:00", icon: "moon", color: "var(--p3)", goal: 3, value: (s) => s.nightOwl },
  { id: "marathon", title: "Марафонский день", desc: "8 задач за один день", icon: "rocket", color: "var(--p1)", goal: 8, value: (s) => s.maxDay },
];