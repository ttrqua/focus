import { useMemo } from "react";
import { CheckCircle2, Inbox, MoveVertical, X } from "lucide-react";
import type { Task } from "../types";
import { PRIORITY_META, STATUS_META } from "../types";
import { useStore, selectTasks, activeFilterCount } from "../store";
import TaskItem from "../components/TaskItem";
import { Empty } from "../components/ui";
import { startOfDay, DAY } from "../utils/date";

interface Group {
  label: string;
  items: Task[];
  color?: string;
}

export default function ListView() {
  const { state, dispatch } = useStore();
  const tasks = useMemo(() => selectTasks(state), [state]);

  const groups = useMemo<Group[]>(() => {
    if (["manual", "created", "priority"].includes(state.sort) || state.section.kind === "someday") {
      return [{ label: state.section.kind === "someday" ? "Когда-нибудь" : "", items: tasks }];
    }
    const today = startOfDay(Date.now());
    const now = Date.now();
    const g: Record<string, Task[]> = { over: [], today: [], tomorrow: [], week: [], later: [], someday: [], done: [] };
    for (const t of tasks) {
      if (t.status === "done") { g.done.push(t); continue; }
      const dueDay = t.due !== null ? startOfDay(t.due) : null;
      const planDay = t.planDate != null ? startOfDay(t.planDate) : null;
      // Дедлайн в прошлом (или сегодняшний час уже прошёл) — просрочено.
      if (dueDay !== null && dueDay <= today && t.due! < now) { g.over.push(t); continue; }
      const days = [dueDay, planDay].filter((d): d is number => d !== null);
      if (!days.length) { g.someday.push(t); continue; }
      const first = Math.min(...days);
      if (first <= today) g.today.push(t);
      else if (first <= today + DAY) g.tomorrow.push(t);
      else if (first < today + 7 * DAY) g.week.push(t);
      else g.later.push(t);
    }
    return [
      { label: "Просрочено", items: g.over, color: "var(--danger)" },
      { label: "Сегодня", items: g.today, color: "var(--accent-text)" },
      { label: "Завтра", items: g.tomorrow },
      { label: "На этой неделе", items: g.week },
      { label: "Позже", items: g.later },
      { label: "Когда-нибудь", items: g.someday },
      { label: "Выполнено", items: g.done, color: "var(--ok)" },
    ].filter((x) => x.items.length > 0);
  }, [tasks, state.sort, state.section.kind]);

  const chips: { key: string; text: string; color?: string; title?: string; clear: Partial<typeof state> }[] = [];
  if (state.statusFilter) {
    const m = STATUS_META[state.statusFilter];
    chips.push({
      key: "status",
      text: "Статус: " + m.label,
      color: m.color,
      title: "Сбросить фильтр статуса",
      clear: { statusFilter: null },
    });
  }
  if (state.priorityFilter) {
    const m = PRIORITY_META[state.priorityFilter];
    chips.push({ key: "prio", text: "Приоритет: " + m.label, color: m.color, title: "Сбросить фильтр приоритета", clear: { priorityFilter: null } });
  }
  if (state.projectFilter) {
    const name = state.projectFilter === "none" ? "Без проекта" : state.projects.find((p) => p.id === state.projectFilter)?.name ?? "Проект";
    chips.push({ key: "project", text: "Проект: " + name, title: "Сбросить фильтр проекта", clear: { projectFilter: null } });
  }
  if (state.tagFilter) chips.push({ key: "tag", text: "Тег: #" + state.tagFilter, title: "Сбросить фильтр тега", clear: { tagFilter: null } });
  if (state.overdueOnly) chips.push({ key: "overdue", text: "Только просроченные", color: "var(--danger)", title: "Снять фильтр просроченных", clear: { overdueOnly: false } });
  if (state.noDateOnly) chips.push({ key: "nodate", text: "Без даты и плана", title: "Снять фильтр «без даты»", clear: { noDateOnly: false } });
  const filterCount = activeFilterCount(state);

  if (tasks.length === 0) {
    const hasQuery = !!state.search.trim();
    return (
      <Empty
        icon={hasQuery ? <Inbox size={26} /> : <CheckCircle2 size={26} />}
        title={hasQuery ? "Ничего не найдено" : filterCount > 0 ? "Под фильтры ничего не подходит" : state.section.kind === "someday" ? "Бэклог пуст" : "Задач пока нет"}
        sub={
          hasQuery
            ? `По запросу «${state.search.trim()}» ничего нет. Поиск идёт по всем разделам: названию, заметкам, тегам и проекту.`
            : filterCount > 0
            ? "Сбросьте часть фильтров вверху — или сохраните этот набор как умный список."
            : "Добавьте задачу через строку выше — можно писать так: «завтра в 15:00 p1 #дом»."
        }
      />
    );
  }

  let idx = 0;
  return (
    <div className="pb-8">
      {chips.length > 0 && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5" aria-label="Активные фильтры">
          {chips.map((c) => (
            <span
              key={c.key}
              className="chip"
              style={{ background: c.color ? `color-mix(in srgb, ${c.color} 14%, transparent)` : "var(--bg-3)", color: c.color ?? "var(--text)" }}
            >
              {c.text}
              <button
                type="button"
                className="ml-1 grid h-4 w-4 place-items-center rounded-full opacity-70 hover:opacity-100"
                title={c.title}
                aria-label={c.title}
                onClick={() => dispatch({ type: "ui", patch: c.clear })}
              >
                <X size={10} />
              </button>
            </span>
          ))}
          {filterCount > 1 && (
            <button
              type="button"
              className="btn btn-ghost !h-7 !px-2 !text-[12px]"
              onClick={() =>
                dispatch({ type: "ui", patch: { statusFilter: null, priorityFilter: null, projectFilter: null, tagFilter: null, overdueOnly: false, noDateOnly: false } })
              }
            >
              Сбросить все
            </button>
          )}
          <span className="ml-auto font-mono text-[12px]" style={{ color: "var(--faint)" }}>Найдено: {tasks.length}</span>
        </div>
      )}
      {groups.map((g) => (
        <div key={g.label || "flat"} className="mb-1">
          {g.label && (
            <div className="mb-2 mt-4 flex items-center gap-2.5 first:mt-0">
              <span className="label" style={{ color: g.color ?? "var(--faint)" }}>{g.label}</span>
              <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{g.items.length}</span>
              <div className="h-px flex-1" style={{ background: "var(--line)" }} />
            </div>
          )}
          {g.items.map((t) => <TaskItem key={t.id} task={t} index={idx++} />)}
        </div>
      ))}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-center text-[12px]" style={{ color: "var(--faint)" }}>
        <MoveVertical size={11} />Ctrl+щелчок — выбрать несколько · перетаскивание меняет порядок · наведите на задачу, чтобы увидеть детали и действия
      </div>
    </div>
  );
}
