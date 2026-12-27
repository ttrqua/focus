import { useMemo } from "react";
import { CheckCircle2, Inbox, MoveVertical, X } from "lucide-react";
import type { Task } from "../types";
import { STATUS_META } from "../types";
import { useStore, selectTasks } from "../store";
import TaskItem from "../components/TaskItem";
import { Empty } from "../components/ui";
import { startOfDay, DAY } from "../utils/date";

export default function ListView() {
  const { state, dispatch } = useStore();
  const tasks = useMemo(() => selectTasks(state), [state]);

  const groups = useMemo(() => {
    if (["manual", "created", "priority"].includes(state.sort)) {
      return [{ label: "", items: tasks }];
    }
    const today = startOfDay(Date.now());
    const g: Record<string, Task[]> = { over: [], today: [], tomorrow: [], week: [], later: [], nodate: [], done: [] };
    for (const t of tasks) {
      if (t.status === "done") { g.done.push(t); continue; }
      if (t.due === null) { g.nodate.push(t); continue; }
      const d = startOfDay(t.due);
      if (t.due < Date.now() && d < today) g.over.push(t);
      else if (d <= today) g.today.push(t);
      else if (d === today + DAY) g.tomorrow.push(t);
      else if (d < today + 7 * DAY) g.week.push(t);
      else g.later.push(t);
    }
    return [
      { label: "Просрочено", items: g.over, color: "var(--danger)" },
      { label: "Сегодня", items: g.today, color: "var(--accent-text)" },
      { label: "Завтра", items: g.tomorrow },
      { label: "На этой неделе", items: g.week },
      { label: "Позже", items: g.later },
      { label: "Без даты", items: g.nodate },
      { label: "Выполнено", items: g.done, color: "var(--ok)" },
    ].filter((x) => x.items.length > 0);
  }, [tasks, state.sort]);

  if (tasks.length === 0) {
    return (
      <Empty
        icon={state.search ? <Inbox size={26} /> : <CheckCircle2 size={26} />}
        title={state.search ? "Ничего не найдено" : "Задач пока нет"}
        sub={state.search ? `Не нашлось совпадений по «${state.search}». Попробуйте другой запрос.` : state.statusFilter ? `Нет задач со статусом «${STATUS_META[state.statusFilter].label}» в этом разделе.` : "Добавьте задачу через строку выше — можно писать так: «завтра в 15:00 p1 #дом»."}
      />
    );
  }

  let idx = 0;
  return (
    <div className="pb-8">
      {state.statusFilter && (
        <div className="mb-2 flex items-center gap-2">
          <span className="chip" style={{ background: `color-mix(in srgb, ${STATUS_META[state.statusFilter].color} 14%, transparent)`, color: STATUS_META[state.statusFilter].color }}>
            Статус: {STATUS_META[state.statusFilter].label}
            <button className="ml-1 opacity-70 hover:opacity-100" title="Сбросить фильтр статуса" onClick={() => dispatch({ type: "ui", patch: { statusFilter: null } })}><X size={10} /></button>
          </span>
          <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{tasks.length}</span>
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
      <div className="mt-4 flex items-center justify-center gap-1.5 text-[12px]" style={{ color: "var(--faint)" }}>
        <MoveVertical size={11} />Ctrl+щелчок — выбрать несколько · перетаскивание меняет порядок
      </div>
    </div>
  );
}