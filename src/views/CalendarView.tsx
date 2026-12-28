import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Clock } from "lucide-react";
import { useStore } from "../store";
import { startOfDay, atTime, dayKey, DAY, fmtTime } from "../utils/date";
import { PRIORITY_META } from "../types";
import type { Task } from "../types";
import TaskItem from "../components/TaskItem";
import { Empty } from "../components/ui";

const WD = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const MONTHS = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const GRID_START_H = 8;
const GRID_HOURS = 14; // 08:00–22:00
const HOUR_PX = 52;
const PX_PER_MIN = HOUR_PX / 60;

type Mode = "month" | "week" | "day";

export default function CalendarView() {
  const { state, dispatch, api } = useStore();
  const today = useMemo(() => startOfDay(Date.now()), []);
  const [mode, setMode] = useState<Mode>("month");
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d.getTime(); });
  const [selected, setSelected] = useState(today);
  const [overDay, setOverDay] = useState<number | null>(null);
  const [now] = useState(() => Date.now());

  const tasks = useMemo(() => {
    let list = state.tasks.filter((t) => !t.deletedAt && !t.archived && t.due !== null);
    if (state.section.kind === "project") list = list.filter((t) => t.projectId === (state.section as { id: string }).id);
    if (state.section.kind === "tag") list = list.filter((t) => t.tags.includes((state.section as { name: string }).name));
    return list;
  }, [state.tasks, state.section]);

  const byDay = useMemo(() => {
    const m = new Map<string, Task[]>();
    for (const t of tasks) {
      const k = dayKey(t.due!);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(t);
    }
    return m;
  }, [tasks]);

  const dayTasks = (day: number): Task[] => {
    const list = (byDay.get(dayKey(day)) ?? []).slice();
    return list.sort((a, b) => Number(b.hasTime) - Number(a.hasTime) || (a.due ?? 0) - (b.due ?? 0) || a.priority - b.priority);
  };

  const cells = useMemo(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7;
    const start = month - offset * DAY;
    return Array.from({ length: 42 }, (_, i) => start + i * DAY);
  }, [month]);

  const weekStart = useMemo(() => selected - ((new Date(selected).getDay() + 6) % 7) * DAY, [selected]);

  const md = new Date(month);
  const selTasks = dayTasks(selected);

  const addOn = (day: number, hour = 9) => {
    const t = api.addTask({ title: "Новая задача", due: atTime(day, hour, 0), hasTime: mode === "day", projectId: state.section.kind === "project" ? state.section.id : null });
    dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
  };

  const shift = (dir: -1 | 1) => {
    if (mode === "month") {
      const d = new Date(month);
      d.setMonth(d.getMonth() + dir);
      setMonth(d.getTime());
    } else if (mode === "week") {
      setSelected((s) => s + dir * 7 * DAY);
      setMonth((m) => { const d = new Date(m); d.setMonth(d.getMonth() + dir); return d.getTime(); });
    } else {
      setSelected((s) => s + dir * DAY);
    }
  };

  const goToday = () => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    setMonth(d.getTime());
    setSelected(today);
  };

  const dropOnDay = (day: number, id: string) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    const old = t.due !== null && t.hasTime ? new Date(t.due) : { getHours: () => 18, getMinutes: () => 0 };
    const due = atTime(day, old.getHours(), old.getMinutes());
    if (t.due === null || dayKey(due) !== dayKey(t.due)) {
      dispatch({ type: "task/update", id, patch: { due } });
      api.toast(`Дедлайн перенесён: ${t.title}`, "ok");
    }
  };

  const rangeTitle = (() => {
    if (mode === "month") return `${MONTHS[md.getMonth()]} ${md.getFullYear()}`;
    if (mode === "week") {
      const end = weekStart + 6 * DAY;
      const a = new Date(weekStart);
      const b = new Date(end);
      return `${a.getDate()} ${MONTHS[a.getMonth()].slice(0, 3).toLowerCase()} — ${b.getDate()} ${MONTHS[b.getMonth()].slice(0, 3).toLowerCase()} ${b.getFullYear()}`;
    }
    const d = new Date(selected);
    return `${d.getDate()} ${MONTHS_FULL_LOCAL[d.getMonth()]} ${d.getFullYear()}`;
  })();

  const stepLabel = mode === "month" ? "месяц" : mode === "week" ? "неделю" : "день";

  return (
    <div className="flex h-full min-h-0 flex-col pb-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="seg" role="group" aria-label="Вид календаря">
          {(["month", "week", "day"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              className="seg-btn !h-8 !px-2.5"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m === "month" ? "Месяц" : m === "week" ? "Неделя" : "День"}
            </button>
          ))}
        </div>
        <span className="font-display text-[15px] font-bold">{rangeTitle}</span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="icon-btn" aria-label={`Предыдущий ${stepLabel}`} title={`Предыдущий ${stepLabel}`} onClick={() => shift(-1)}><ChevronLeft size={16} /></button>
          <button type="button" className="btn btn-outline !h-8 !text-[13px]" onClick={goToday}>Сегодня</button>
          <button type="button" className="icon-btn" aria-label={`Следующий ${stepLabel}`} title={`Следующий ${stepLabel}`} onClick={() => shift(1)}><ChevronRight size={16} /></button>
        </div>
      </div>

      {mode === "month" && (
        <>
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
                    background: isToday ? "color-mix(in srgb, var(--accent) 7%, var(--glass-bg-strong))" : inMonth ? "var(--glass-bg-strong)" : "transparent",
                    opacity: inMonth ? 1 : 0.45,
                  }}
                  onClick={() => setSelected(day)}
                  onDragOver={(e) => { if (e.dataTransfer.types.includes("text/task")) { e.preventDefault(); setOverDay(day); } }}
                  onDragLeave={() => setOverDay(null)}
                  onDrop={(e) => {
                    e.preventDefault(); setOverDay(null);
                    dropOnDay(day, e.dataTransfer.getData("text/task"));
                  }}
                >
                  <div className="flex items-center justify-between px-0.5">
                    <span
                      className="grid h-[19px] w-[19px] place-items-center rounded-full font-mono text-[12px] font-semibold"
                      style={isToday ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                    >
                      {d.getDate()}
                    </span>
                    <button
                      type="button"
                      className="icon-btn !h-5 !w-5 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
                      title="Задача на этот день"
                      aria-label={`Добавить задачу на ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`}
                      onClick={(e) => { e.stopPropagation(); addOn(day); }}
                    >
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
                        title={`${t.title}${t.hasTime ? " · " + fmtTime(t.due!) : ""} · перетащите на другой день`}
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
              <button type="button" className="btn btn-ghost !h-7 !text-[12.5px]" onClick={() => setMode("day")}><Clock size={11} />Расписание дня</button>
              <button type="button" className="btn btn-ghost !h-7 !text-[12.5px]" onClick={() => addOn(selected)}><Plus size={11} />На этот день</button>
            </div>
            {selTasks.length === 0
              ? <Empty icon={<CalendarDays size={24} />} title="На этот день ничего нет" sub="Кликните «+» на ячейке или перетащите задачу из списка — дедлайн обновится." />
              : selTasks.map((t, i) => <TaskItem key={t.id} task={t} index={i} />)}
          </div>
        </>
      )}

      {mode === "week" && (
        <div className="grid min-h-0 flex-1 grid-cols-7 gap-1.5 overflow-y-auto pb-2">
          {Array.from({ length: 7 }, (_, i) => weekStart + i * DAY).map((day, i) => {
            const d = new Date(day);
            const isToday = day === today;
            const isSel = day === selected;
            const items = dayTasks(day);
            return (
              <div
                key={day}
                className={`cal-week-col flex min-h-[220px] flex-col rounded-xl border p-1.5 transition-all ${overDay === day ? "drag-over" : ""}`}
                style={{
                  borderColor: isSel ? "color-mix(in srgb, var(--accent) 55%, transparent)" : isToday ? "color-mix(in srgb, var(--accent) 28%, transparent)" : "var(--line)",
                  background: isToday ? "color-mix(in srgb, var(--accent) 7%, var(--glass-bg-strong))" : "var(--glass-bg-strong)",
                }}
                onDragOver={(e) => { if (e.dataTransfer.types.includes("text/task")) { e.preventDefault(); setOverDay(day); } }}
                onDragLeave={() => setOverDay(null)}
                onDrop={(e) => { e.preventDefault(); setOverDay(null); dropOnDay(day, e.dataTransfer.getData("text/task")); }}
              >
                <button
                  type="button"
                  className="mb-1 flex w-full items-center justify-between rounded-lg px-1 py-0.5 text-left"
                  title="Открыть день"
                  aria-label={`Открыть ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`}
                  onClick={() => { setSelected(day); setMode("day"); }}
                >
                  <span className="font-mono text-[11px] uppercase" style={{ color: i >= 5 ? "var(--p2)" : "var(--faint)" }}>{WD[i]}</span>
                  <span
                    className="grid h-[21px] min-w-[21px] place-items-center rounded-full px-1 font-mono text-[12.5px] font-bold"
                    style={isToday ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: isSel ? "var(--accent-text)" : "var(--text)" }}
                  >
                    {d.getDate()}
                  </span>
                </button>
                <div className="flex-1 space-y-1">
                  {items.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      draggable
                      onDragStart={(e) => { e.dataTransfer.setData("text/task", t.id); e.dataTransfer.effectAllowed = "move"; }}
                      className="block w-full rounded-lg px-1.5 py-1 text-left text-[11.5px] font-medium leading-tight transition-transform hover:scale-[1.02]"
                      style={{
                        background: `color-mix(in srgb, ${PRIORITY_META[t.priority].color} ${t.status === "done" ? 7 : 15}%, transparent)`,
                        color: t.status === "done" ? "var(--faint)" : "var(--text)",
                        textDecoration: t.status === "done" ? "line-through" : "none",
                        borderLeft: `2px solid ${PRIORITY_META[t.priority].color}`,
                      }}
                      title={`${t.title} · открыть задачу`}
                      onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}
                    >
                      {t.hasTime && <span className="mr-1 font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>{fmtTime(t.due!)}</span>}
                      {t.title}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="icon-btn mt-1 !h-6 !w-full !justify-center !text-[12px]"
                  aria-label={`Добавить задачу на ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`}
                  title="Добавить задачу"
                  onClick={() => addOn(day)}
                >
                  <Plus size={11} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {mode === "day" && <DayTimeline
        day={selected}
        today={today}
        now={now}
        tasks={dayTasks(selected)}
        onAdd={(h) => addOn(selected, h)}
        onOpen={(id) => dispatch({ type: "ui", patch: { selectedTaskId: id } })}
      />}
    </div>
  );
}

const MONTHS_FULL_LOCAL = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

function DayTimeline({
  day, today, now, tasks, onAdd, onOpen,
}: {
  day: number;
  today: number;
  now: number;
  tasks: Task[];
  onAdd: (hour: number) => void;
  onOpen: (id: string) => void;
}) {
  const gridStart = atTime(day, GRID_START_H, 0);
  const gridHeight = GRID_HOURS * HOUR_PX;
  const timed = tasks.filter((t) => t.hasTime && t.due !== null);
  const allDay = tasks.filter((t) => !t.hasTime || t.due === null);
  const nowOffset = (now - gridStart) / 60_000 * PX_PER_MIN;
  const showNow = day === today && nowOffset >= 0 && nowOffset <= gridHeight;
  const toTop = (due: number) => Math.max(0, Math.min(gridHeight - 22, (due - gridStart) / 60_000 * PX_PER_MIN));
  const toHeight = (t: Task) => Math.max(24, Math.min(gridHeight, (t.estimateMin ?? 30) * PX_PER_MIN));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
      <div className="glass-soft flex flex-none flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-2">
        <span className="label mr-1">Весь день</span>
        {allDay.length === 0 && <span className="text-[12px]" style={{ color: "var(--faint)" }}>задач без времени нет</span>}
        {allDay.map((t) => (
          <button
            key={t.id}
            type="button"
            className="chip"
            style={{
              background: `color-mix(in srgb, ${PRIORITY_META[t.priority].color} 14%, transparent)`,
              color: t.status === "done" ? "var(--faint)" : "var(--text)",
              textDecoration: t.status === "done" ? "line-through" : "none",
            }}
            title="Открыть задачу"
            onClick={() => onOpen(t.id)}
          >
            {t.title}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="relative" style={{ height: gridHeight, marginLeft: 46 }}>
          {Array.from({ length: GRID_HOURS + 1 }, (_, i) => (
            <div key={i} className="cal-hour-line absolute left-0 right-0" style={{ top: i * HOUR_PX }}>
              <span className="absolute -left-[44px] -top-2 w-[38px] text-right font-mono text-[11px]" style={{ color: "var(--faint)" }}>
                {String(GRID_START_H + i).padStart(2, "0")}:00
              </span>
            </div>
          ))}
          {Array.from({ length: GRID_HOURS }, (_, i) => (
            <button
              key={"slot" + i}
              type="button"
              className="absolute left-0 right-0 cursor-copy"
              style={{ top: i * HOUR_PX, height: HOUR_PX }}
              title={`Добавить задачу на ${String(GRID_START_H + i).padStart(2, "0")}:00`}
              aria-label={`Добавить задачу на ${String(GRID_START_H + i).padStart(2, "0")}:00`}
              onClick={() => onAdd(GRID_START_H + i)}
            />
          ))}
          {showNow && (
            <div className="pointer-events-none absolute left-0 right-0 z-10" style={{ top: nowOffset }}>
              <div className="h-[2px]" style={{ background: "var(--danger)" }} />
              <span className="absolute -left-[42px] -top-[7px] rounded px-1 font-mono text-[10px] font-bold" style={{ background: "var(--danger)", color: "var(--bg)" }}>{fmtTime(now)}</span>
            </div>
          )}
          {timed.map((t) => {
            const top = toTop(t.due!);
            const height = toHeight(t);
            const color = PRIORITY_META[t.priority].color;
            const end = new Date(t.due! + (t.estimateMin ?? 30) * 60_000);
            return (
              <button
                key={t.id}
                type="button"
                className="plan-block text-left"
                style={{
                  top,
                  height,
                  borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
                  background: `color-mix(in srgb, ${color} ${t.status === "done" ? 9 : 18}%, var(--glass-bg-strong))`,
                  color: t.status === "done" ? "var(--faint)" : "var(--text)",
                  textDecoration: t.status === "done" ? "line-through" : "none",
                }}
                title={`${fmtTime(t.due!)}–${fmtTime(end.getTime())} · ${t.title}${t.estimateMin ? " · оценка " + t.estimateMin + " мин" : ""}`}
                aria-label={`${fmtTime(t.due!)} ${t.title}`}
                onClick={() => onOpen(t.id)}
              >
                <span className="mr-1.5 font-mono text-[10.5px] opacity-80">{fmtTime(t.due!)}–{fmtTime(end.getTime())}</span>
                {t.title}
                {t.estimateMin ? <span className="ml-1.5 font-mono text-[10.5px] opacity-70">· {t.estimateMin} мин</span> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
