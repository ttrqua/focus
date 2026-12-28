import type { AppState, FocusSession, Project, Subtask, Task } from "./types";
import { uid } from "./types";
import { atTime, startOfDay, DAY } from "./utils/date";

const mulberry32 = (a: number) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const SEED_PROJECTS: Project[] = [
  { id: "pr-work", name: "Работа", color: "#4da3ff", icon: "briefcase" },
  { id: "pr-home", name: "Дом", color: "#3ecf8e", icon: "home" },
  { id: "pr-health", name: "Здоровье", color: "#ff5d6c", icon: "heart" },
  { id: "pr-study", name: "Учёба", color: "#a78bfa", icon: "book" },
];

const st = (title: string, done = false, children: Subtask[] = []): Subtask => ({ id: uid(), title, done, children });

const HISTORY_TITLES = [
  "Разобрать входящие", "Ревью pull request", "Обновить зависимости крейтов", "Созвон с командой",
  "Прогнать cargo test", "Написать заметки встречи", "Прогулка 40 минут", "Растяжка и мобильность",
  "Прочитать 20 страниц", "Разобрать почту", "Уборка на кухне", "Оплатить счета",
  "Продукты на неделю", "Починить скрипт бэкапа", "Обновить снапшот-тесты", "Зарядка утром",
  "Спланировать день", "Свести расходы", "Выучить 10 карточек", "Позвонить родителям",
];

export function buildSeed(now = Date.now()): Pick<AppState, "tasks" | "projects" | "sessions"> {
  const today = startOfDay(now);
  const rnd = mulberry32(20240917);
  let order = 0;

  const T = (p: Partial<Task> & { title: string }): Task => ({
    id: uid(), notes: "", status: "todo", priority: 4, projectId: null, tags: [],
    due: null, hasTime: false, reminderMin: null, recurrence: null, estimateMin: null,
    subtasks: [], createdAt: now - Math.floor(rnd() * 6 * DAY), completedAt: null,
    archived: false, deletedAt: null, order: order++, trackedSec: 0, entries: [],
    ...p,
  });

  const active: Task[] = [
    T({
      title: "Подготовить релиз v0.9.2", projectId: "pr-work", priority: 1, status: "progress",
      due: atTime(today, 18, 0), hasTime: true, reminderMin: 30, estimateMin: 120, tags: ["релиз"],
      trackedSec: 2760, notes: "Чек-лист релиза в docs/release.md. Не забыть про подпись артефактов и бамп версии в tauri.conf.json.",
      subtasks: [
        st("Собрать changelog", true),
        st("cargo clippy -- -D warnings", true),
        st("Прогнать тесты", false, [st("proptest: парсер дат", true), st("insta: снапшоты команд")]),
        st("Подписать артефакты"),
      ],
    }),
    T({ title: "Оплатить интернет", projectId: "pr-home", priority: 1, due: atTime(today - DAY, 12, 0), hasTime: true, reminderMin: 60, tags: ["счета"], estimateMin: 5 }),
    T({ title: "Ответить на письмо от бухгалтера", projectId: "pr-work", priority: 2, due: atTime(today, 15, 0), hasTime: true, estimateMin: 15, tags: ["админ"] }),
    T({ title: "Ревью PR #142: миграции FTS5", projectId: "pr-work", priority: 2, status: "review", due: atTime(today, 17, 0), hasTime: true, estimateMin: 40, tags: ["код"], trackedSec: 1180 }),
    T({
      title: "Купить продукты к ужину", projectId: "pr-home", priority: 3, due: atTime(today, 19, 30), hasTime: true, estimateMin: 40,
      subtasks: [st("Овощи и зелень"), st("Рыба на гриль", true), st("Хлеб"), st("Кофе в зёрнах")],
    }),
    T({ title: "Тренировка: интервалы 6×400 м", projectId: "pr-health", priority: 3, due: atTime(today, 20, 0), hasTime: true, estimateMin: 45, recurrence: { kind: "weekly", weekdays: [0, 2, 4] } }),
    T({ title: "Полить растения", projectId: "pr-home", priority: 4, due: atTime(today, 8, 0), hasTime: true, recurrence: { kind: "custom", interval: 3 } }),
    T({ title: "Разобрать бэклог спринта", projectId: "pr-work", priority: 2, due: atTime(today + DAY, 10, 0), hasTime: true, estimateMin: 60, tags: ["планирование"] }),
    T({ title: "Ежедневный лог стендапа", projectId: "pr-work", priority: 4, due: atTime(today + DAY, 9, 30), hasTime: true, estimateMin: 10, recurrence: { kind: "daily" }, tags: ["команда"] }),
    T({ title: "Записаться к стоматологу", projectId: "pr-health", priority: 2, due: atTime(today + 2 * DAY, 9, 0), estimateMin: 10 }),
    T({
      title: "Прочитать главу 7 «Programming Rust»", projectId: "pr-study", priority: 4, status: "progress",
      due: atTime(today + 3 * DAY, 21, 0), estimateMin: 90, tags: ["чтение"], trackedSec: 1500,
      subtasks: [st("§7.1–7.3: трейты и дженерики", true), st("§7.4: итераторы"), st("Упражнения в конце главы")],
    }),
    T({ title: "Свести бюджет месяца", projectId: "pr-home", priority: 3, due: atTime(today + 5 * DAY, 12, 0), estimateMin: 60, tags: ["финансы"], subtasks: [st("Выгрузить CSV из банка"), st("Разнести по категориям"), st("Проверить подписки")] }),
    T({ title: "Спланировать поход на выходные", projectId: "pr-home", priority: 4, due: atTime(today + 4 * DAY, 18, 0), tags: ["отдых"], notes: "Маршрут вдоль реки, ~14 км. Проверить прогноз и взять термос." }),
    T({ title: "Вынести старую мебель на площадку", projectId: "pr-home", priority: 4, tags: ["дом"] }),
    T({ title: "Настроить grammar.pest для «через N недель»", projectId: "pr-study", priority: 3, status: "todo", tags: ["rust", "парсер"], estimateMin: 50 }),
    T({ title: "Утренняя пробежка 5 км", projectId: "pr-health", priority: 3, status: "done", completedAt: atTime(today, 7, 40), due: atTime(today, 7, 30), hasTime: true, trackedSec: 1740 }),
    T({ title: "Код-ревью мелкого фикса кэша", projectId: "pr-work", priority: 3, status: "done", completedAt: atTime(today, 11, 20), trackedSec: 900 }),
  ];

  // История за 16 недель для heatmap / streak / графиков
  const history: Task[] = [];
  const sessions: FocusSession[] = [];
  for (let back = 1; back <= 112; back++) {
    const day = today - back * DAY;
    const dow = new Date(day).getDay();
    const weekend = dow === 0 || dow === 6;
    let count = Math.floor(rnd() * (weekend ? 3 : 5));
    if (rnd() < (weekend ? 0.35 : 0.12)) count = 0;
    if (back <= 6 && count === 0) count = 1; // текущий streak
    for (let i = 0; i < count; i++) {
      const pr = SEED_PROJECTS[Math.floor(rnd() * SEED_PROJECTS.length)];
      const done = day + (8 + Math.floor(rnd() * 13)) * 3_600_000 + Math.floor(rnd() * 3_600_000);
      history.push(T({
        title: HISTORY_TITLES[Math.floor(rnd() * HISTORY_TITLES.length)],
        projectId: pr.id, status: "done", completedAt: done, createdAt: day - DAY,
        priority: (1 + Math.floor(rnd() * 4)) as Task["priority"],
        trackedSec: Math.floor(rnd() * 3000),
      }));
    }
    const fs = Math.floor(rnd() * (weekend ? 2 : 4));
    for (let i = 0; i < fs; i++) {
      sessions.push({
        id: uid(), taskId: null, taskTitle: HISTORY_TITLES[Math.floor(rnd() * HISTORY_TITLES.length)],
        start: day + (9 + i * 2) * 3_600_000, minutes: 25, kind: "focus",
      });
    }
  }

  return {
    tasks: [...active, ...history].map((t) => ({ ...t, demo: true })),
    projects: SEED_PROJECTS,
    sessions: sessions.map((x) => ({ ...x, demo: true })),
  };
}

export const DEFAULT_SETTINGS: AppState["settings"] = {
  theme: "light", accent: "blue", glass: true, sound: true, notifications: true,
  whisperModel: "base", whisperLang: "ru", voiceFallback: true,
  focusMin: 25, breakMin: 5, longBreakMin: 15, cyclesBeforeLong: 4,
  autoBackup: true, backupEveryH: 24, backupKeep: 20, weekStart: 1, extraViews: true, gamification: false, handsFree: false,
  wakeSilenceSec: 5, dayCapacityMin: 240,
};