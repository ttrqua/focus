import type { FocusSession, Task } from "../types";
import { dayKey, startOfDay, DAY } from "./date";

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