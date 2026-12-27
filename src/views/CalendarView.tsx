import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useStore } from "../store";
import { startOfDay, atTime, dayKey, DAY } from "../utils/date";
import { PRIORITY_META } from "../types";
import TaskItem from "../components/TaskItem";
import { Empty } from "../components/ui";
import { CalendarDays } from "lucide-react";

const WD = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const MONTHS = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];

export default function CalendarView() {
  const { state, dispatch, api } = useStore();
  const today = startOfDay(Date.now());
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d.getTime(); });
  const [selected, setSelected] = useState(today);
  const [overDay, setOverDay] = useState<number | null>(null);

  const tasks = useMemo(() => {
    let list = state.tasks.filter((t) => !t.deletedAt && !t.archived && t.due !== null);
    if (state.section.kind === "project") list = list.filter((t) => t.projectId === (state.section as { id: string }).id);
    if (state.section.kind === "tag") list = list.filter((t) => t.tags.includes((state.section as { name: string }).name));
    return list;
  }, [state.tasks, state.section]);

  const byDay = useMemo(() => {
    const m = new Map<string, typeof tasks>();
    for (const t of tasks) {
      const k = dayKey(t.due!);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(t);
    }
    return m;
  }, [tasks]);

  const cells = useMemo(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7;
    const start = month - offset * DAY;
    return Array.from({ length: 42 }, (_, i) => start + i * DAY);
  }, [month]);

  const md = new Date(month);
  const selTasks = (byDay.get(dayKey(selected)) ?? []).slice().sort((a, b) => a.priority - b.priority);

  const addOn = (day: number) => {
    const t = api.addTask({ title: "Новая задача", due: atTime(day, 9, 0), projectId: state.section.kind === "project" ? state.section.id : null });
    dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
  };

  return (
    <div className="flex h-full flex-col pb-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="font-display text-[15px] font-bold">{MONTHS[md.getMonth()]} <span style={{ color: "var(--muted)" }}>{md.getFullYear()}</span></span>
        <div className="ml-auto flex items-center gap-1">
          <button className="icon-btn" onClick={() => { const d = new Date(month); d.setMonth(d.getMonth() - 1); setMonth(d.getTime()); }}><ChevronLeft size={16} /></button>
          <button className="btn btn-outline !h-8 !text-[13px]" onClick={() => { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); setMonth(d.getTime()); setSelected(today); }}>Сегодня</button>
          <button className="icon-btn" onClick={() => { const d = new Date(month); d.setMonth(d.getMonth() + 1); setMonth(d.getTime()); }}><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WD.map((d, i) => (
          <div key={d} className="pb-1 text-center font-mono text-[12px] uppercase" style={{ color: i >= 5 ? "var(--p2)" : "var(--faint)" }}>{d}</div>
        ))}
        {cells.map((day) => {
          const d = new Date(day);
          const inMonth = d.getMonth() === md.getMonth();
          const isToday = day === today;
          const isSel = day === selected;
          const items = byDay.get(dayKey(day)) ?? [];
          const active = items.filter((t) => t.status !== "done");
          return (
            <div
              key={day}
              className={`cal-day group relative min-h-[64px] cursor-pointer rounded-lg border p-1 transition-all sm:min-h-[76px] ${overDay === day ? "drag-over" : ""}`}
              style={{
                borderColor: isSel ? "color-mix(in srgb, var(--accent) 60%, transparent)" : "var(--line)",
                background: isToday ? "color-mix(in srgb, var(--accent) 7%, var(--bg-2))" : inMonth ? "var(--bg-2)" : "transparent",
                opacity: inMonth ? 1 : 0.45,
              }}
              onClick={() => setSelected(day)}
              onDragOver={(e) => { if (e.dataTransfer.types.includes("text/task")) { e.preventDefault(); setOverDay(day); } }}
              onDragLeave={() => setOverDay(null)}
              onDrop={(e) => {
                e.preventDefault(); setOverDay(null);
                const id = e.dataTransfer.getData("text/task");
                const t = state.tasks.find((x) => x.id === id);
                if (t && t.due) {
                  const old = new Date(t.due);
                  const due = atTime(day, old.getHours(), old.getMinutes());
                  dispatch({ type: "task/update", id, patch: { due } });
                  if (due !== t.due) api.toast(`Дедлайн перенесён: ${t.title}`, "ok");
                }
              }}
            >
              <div className="flex items-center justify-between px-0.5">
                <span
                  className="grid h-[19px] w-[19px] place-items-center rounded-full font-mono text-[12px] font-semibold"
                  style={isToday ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                >
                  {d.getDate()}
                </span>
                <button className="icon-btn !h-5 !w-5 opacity-0 group-hover:opacity-100" title="Задача на этот день"
                  onClick={(e) => { e.stopPropagation(); addOn(day); }}>
                  <Plus size={10} />
                </button>
              </div>
              <div className="mt-0.5 space-y-[2px]">
                {items.slice(0, 2).map((t) => (
                  <div key={t.id}
                    className="truncate rounded-[4px] px-1 py-[1px] text-[11px] font-medium leading-tight"
                    draggable
                    onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.setData("text/task", t.id); e.dataTransfer.effectAllowed = "move"; }}
                    style={{
                      background: `color-mix(in srgb, ${PRIORITY_META[t.priority].color} ${t.status === "done" ? 7 : 14}%, transparent)`,
                      color: t.status === "done" ? "var(--faint)" : PRIORITY_META[t.priority].color,
                      textDecoration: t.status === "done" ? "line-through" : "none",
                    }}
                    title={`${t.title} · перетащите на другой день`}
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: "ui", patch: { selectedTaskId: t.id } }); }}
                  >
                    {t.title}
                  </div>
                ))}
                {items.length > 2 && <div className="px-1 font-mono text-[11px]" style={{ color: "var(--faint)" }}>+{items.length - 2} ещё</div>}
              </div>
              {active.length > 0 && <span className="absolute bottom-1 right-1 h-1 w-1 rounded-full" style={{ background: "var(--accent)" }} />}
            </div>
          );
        })}
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
        <div className="mb-2 flex items-center gap-2">
          <span className="label" style={{ color: "var(--accent-text)" }}>
            {selected === today ? "Сегодня" : new Date(selected).toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "short" })}
          </span>
          <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{selTasks.length}</span>
          <div className="h-px flex-1" style={{ background: "var(--line)" }} />
          <button className="btn btn-ghost !h-7 !text-[12.5px]" onClick={() => addOn(selected)}><Plus size={11} />На этот день</button>
        </div>
        {selTasks.length === 0
          ? <Empty icon={<CalendarDays size={24} />} title="На этот день ничего нет" sub="Кликните «+» на ячейке или перетащите задачу из списка — дедлайн обновится." />
          : selTasks.map((t, i) => <TaskItem key={t.id} task={t} index={i} />)}
      </div>
    </div>
  );
}