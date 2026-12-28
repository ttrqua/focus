import React, { useEffect, useState } from "react";
import {
  CalendarClock, CalendarArrowUp, CalendarCheck, CheckSquare, Repeat, Hourglass, ChevronDown, GripVertical, Archive,
  Trash2, Play, Square, Timer, StickyNote, ArchiveRestore, BellRing, SkipForward, Flag,
} from "lucide-react";
import type { Subtask, Task } from "../types";
import { PRIORITY_META, STATUS_META, RECURRENCE_LABEL } from "../types";
import { useStore, subtaskProgress, isTracking } from "../store";
import { humanDue, fmtMin, fmtDur, startOfDay, fmtDate, DAY } from "../utils/date";
import { ProjectChip, Bar } from "./ui";
import { MOVES } from "./Extras";

const CONFETTI_COLORS = ["var(--accent)", "var(--p2)", "var(--p3)", "var(--ok)", "var(--p1)"];

function mapSub(subs: Subtask[], id: string, fn: (s: Subtask) => Subtask): Subtask[] {
  return subs.map((s) => (s.id === id ? fn(s) : { ...s, children: mapSub(s.children, id, fn) }));
}

type Tone = "overdue" | "today" | "soon" | "normal";
function planInfo(plan: number, today: number): { text: string; tone: Tone } {
  const p = startOfDay(plan);
  if (p < today) return { text: "план просрочен", tone: "overdue" };
  if (p === today) return { text: "в плане на сегодня", tone: "today" };
  if (p === today + DAY) return { text: "в плане на завтра", tone: "soon" };
  return { text: "план: " + fmtDate(p), tone: "normal" };
}

const toneColor = (tone: Tone): string =>
  tone === "overdue" ? "var(--danger)" : tone === "today" ? "var(--accent-text)" : tone === "soon" ? "var(--p3)" : "var(--muted)";

function SubRow({ sub, depth, taskId }: { sub: Subtask; depth: number; taskId: string }) {
  const { state, dispatch } = useStore();
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return null;
  return (
    <>
      <div className="flex items-center gap-2 py-[3px]" style={{ paddingLeft: depth * 18 }}>
        <button
          type="button"
          className="grid h-[15px] w-[15px] flex-none place-items-center rounded-[5px] border transition-colors"
          style={{ borderColor: sub.done ? "var(--ok)" : "var(--line-2)", background: sub.done ? "var(--ok)" : "transparent" }}
          aria-label={sub.done ? `Снять отметку: ${sub.title}` : `Выполнить подзадачу: ${sub.title}`}
          aria-pressed={sub.done}
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: "task/update", id: taskId, patch: { subtasks: mapSub(task.subtasks, sub.id, (s) => ({ ...s, done: !s.done })) } });
          }}
        >
          {sub.done && <svg width="9" height="9" viewBox="0 0 12 12"><path d="M2 6.5L4.5 9L10 3" stroke="var(--bg)" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
        </button>
        <span className="text-[13.5px]" style={{ color: sub.done ? "var(--faint)" : "var(--muted)", textDecoration: sub.done ? "line-through" : "none" }}>{sub.title}</span>
      </div>
      {sub.children.map((c) => <SubRow key={c.id} sub={c} depth={depth + 1} taskId={taskId} />)}
    </>
  );
}

export default function TaskItem({ task, index = 0, compact = false }: { task: Task; index?: number; compact?: boolean }) {
  const { state, dispatch, api } = useStore();
  const [confetti, setConfetti] = useState<number[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [over, setOver] = useState(false);
  const [now, setNow] = useState(Date.now());
  const tracking = isTracking(task);
  const [moving, setMoving] = useState(false);
  const selected = state.selection.includes(task.id);

  useEffect(() => {
    if (!tracking) return;
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, [tracking]);

  const done = task.status === "done";
  const project = state.projects.find((p) => p.id === task.projectId);
  const prog = subtaskProgress(task.subtasks);
  const today = startOfDay(Date.now());
  const due = task.due ? humanDue(task.due, task.hasTime) : null;
  const plan = task.planDate != null && !done ? planInfo(task.planDate, today) : null;
  const plannedToday = task.planDate != null && startOfDay(task.planDate) === today;
  const openEntry = task.entries.find((e) => !e.end);
  const liveSec = task.trackedSec + (openEntry ? Math.round((now - openEntry.start) / 1000) : 0);
  const pColor = PRIORITY_META[task.priority].color;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!done) {
      setConfetti(Array.from({ length: 10 }, (_, i) => i));
      setTimeout(() => setConfetti([]), 700);
    }
    api.toggleTask(task.id);
  };

  const togglePlanToday = () => {
    setMoving(false);
    dispatch({ type: "task/plan", ids: [task.id], planDate: plannedToday ? null : today });
  };

  const snooze = () => {
    setMoving(false);
    dispatch({ type: "task/snooze", id: task.id, minutes: 15 });
  };

  const hasMore =
    task.tags.length > 0 || !!task.recurrence || !!task.estimateMin || !!task.notes ||
    prog.total > 0 || liveSec > 0 || !!task.reminderAt || (task.status !== "todo" && task.status !== "waiting" && task.status !== "blocked");

  return (
    <div
      className={`card task-card group relative mb-2 cursor-pointer transition-all hover:-translate-y-[1px] anim-rise ${over ? "drop-hint" : ""}`}
      style={{
        animationDelay: `${Math.min(index * 30, 300)}ms`,
        borderColor: over || selected ? "var(--accent)" : undefined,
        background: selected ? "color-mix(in srgb, var(--accent) 8%, var(--glass-bg, var(--bg-2)))" : undefined,
        zIndex: moving ? 20 : undefined,
      }}
      onMouseLeave={() => setMoving(false)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/task", task.id);
        e.dataTransfer.effectAllowed = "move";
        (e.currentTarget as HTMLElement).classList.add("dragging");
      }}
      onDragEnd={(e) => (e.currentTarget as HTMLElement).classList.remove("dragging")}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("text/task")) {
          e.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData("text/task");
        if (id && id !== task.id) dispatch({ type: "task/reorder", dragId: id, overId: task.id });
      }}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || state.selection.length) dispatch({ type: "select", id: task.id });
        else dispatch({ type: "ui", patch: { selectedTaskId: task.id } });
      }}
    >
      <div className="flex items-start gap-3 px-3.5 py-3">
        <span className="mt-1.5 hidden cursor-grab opacity-0 transition-opacity group-hover:opacity-40 group-focus-within:opacity-40 sm:block" title="Перетащить" aria-hidden="true">
          <GripVertical size={13} />
        </span>
        <button
          type="button"
          className={`task-check mt-[2px] grid h-[19px] w-[19px] flex-none place-items-center rounded-full border-2 transition-all ${done ? "checked" : ""}`}
          style={{ borderColor: done ? "var(--ok)" : pColor, background: done ? "var(--ok)" : "transparent" }}
          onClick={toggle}
          aria-label={done ? `Вернуть в работу: ${task.title}` : `Выполнить: ${task.title}`}
          aria-pressed={done}
        >
          {done && <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6.5L4.5 9L10 3" stroke="var(--bg)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          {confetti.map((i) => (
            <span key={i} className="confetti-bit" style={{
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              ["--dx" as string]: `${Math.cos((i / 10) * Math.PI * 2) * (26 + (i % 3) * 9)}px`,
              ["--dy" as string]: `${Math.sin((i / 10) * Math.PI * 2) * (26 + (i % 4) * 7)}px`,
              ["--rot" as string]: `${i * 53}deg`,
            }} />
          ))}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[15px] font-medium leading-snug" style={{ color: done ? "var(--faint)" : "var(--text)", textDecoration: done ? "line-through" : "none" }}>
              {task.title}
            </span>
            {!done && task.priority <= 2 && (
              <span
                className="chip flex-none gap-1"
                style={{ background: `color-mix(in srgb, ${pColor} 14%, transparent)`, color: pColor }}
                title={PRIORITY_META[task.priority].label}
                role="img"
                aria-label={`Приоритет: ${PRIORITY_META[task.priority].label}`}
              >
                <Flag size={10} style={{ fill: pColor, fillOpacity: 0.35 }} />P{task.priority}
              </span>
            )}
            {!done && (task.status === "waiting" || task.status === "blocked") && (
              <span
                className="chip flex-none"
                style={{ background: `color-mix(in srgb, ${STATUS_META[task.status].color} 14%, transparent)`, color: STATUS_META[task.status].color }}
              >
                {STATUS_META[task.status].label.toLowerCase()}
              </span>
            )}
          </div>

          {!compact && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {due && !done && (
                <span
                  className="inline-flex items-center gap-1 font-mono text-[12px] font-medium"
                  style={{ color: toneColor(due.tone) }}
                  title="Дедлайн — крайний срок"
                >
                  <CalendarClock size={11} />{due.text}
                </span>
              )}
              {plan && (
                <span
                  className="inline-flex items-center gap-1 font-mono text-[12px] font-medium"
                  style={{ color: toneColor(plan.tone) }}
                  title="План — день, когда вы собираетесь делать задачу (не дедлайн)"
                >
                  <CalendarCheck size={11} />{plan.text}
                </span>
              )}
              {project && <ProjectChip project={project} />}
              {!done && !due && !plan && (
                <span className="text-[12px]" style={{ color: "var(--faint)" }}>когда-нибудь</span>
              )}
            </div>
          )}

          {!compact && hasMore && (
            <div className={`task-more ${expanded ? "open" : ""}`}>
              <div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {task.status !== "todo" && task.status !== "waiting" && task.status !== "blocked" && task.status !== "done" && (
                    <span
                      className="chip"
                      style={{ background: `color-mix(in srgb, ${STATUS_META[task.status].color} 14%, transparent)`, color: STATUS_META[task.status].color }}
                    >
                      {STATUS_META[task.status].label}
                    </span>
                  )}
                  {task.tags.slice(0, 3).map((t) => (
                    <span key={t} className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>#{t}</span>
                  ))}
                  {task.tags.length > 3 && <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>+{task.tags.length - 3}</span>}
                  {task.recurrence && (
                    <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: "var(--accent-text)" }} title={RECURRENCE_LABEL(task.recurrence)} role="img" aria-label={`Повторение: ${RECURRENCE_LABEL(task.recurrence)}`}>
                      <Repeat size={11} />
                    </span>
                  )}
                  {task.estimateMin ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: "var(--faint)" }}>
                      <Hourglass size={10} />{fmtMin(task.estimateMin)}
                    </span>
                  ) : null}
                  {task.notes && <StickyNote size={11} style={{ color: "var(--faint)" }} role="img" aria-label="Есть заметки" />}
                  {task.reminderAt && (
                    <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: "var(--accent-text)" }} title="Запланировано напоминание">
                      <BellRing size={10} />
                    </span>
                  )}
                  {prog.total > 0 && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5"
                      aria-expanded={expanded}
                      aria-label={`Подзадачи: выполнено ${prog.done} из ${prog.total}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpanded((v) => !v);
                      }}
                    >
                      <Bar value={prog.done / prog.total} className="!h-[4px] w-10" />
                      <span className="font-mono text-[12px]" style={{ color: "var(--muted)" }}>{prog.done}/{prog.total}</span>
                      <ChevronDown size={11} style={{ color: "var(--faint)", transform: expanded ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
                    </button>
                  )}
                  {liveSec > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: tracking ? "var(--p1)" : "var(--faint)" }}>
                      <Timer size={10} style={tracking ? { animation: "pulseDot 1.4s infinite" } : undefined} />{fmtDur(liveSec)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {expanded && prog.total > 0 && (
            <div className="anim-fade mt-2 border-t pt-2" style={{ borderColor: "var(--line)" }} onClick={(e) => e.stopPropagation()}>
              {task.subtasks.map((s) => <SubRow key={s.id} sub={s} depth={0} taskId={task.id} />)}
            </div>
          )}
        </div>

        <div
          className={`task-actions flex flex-none items-center gap-0.5 ${moving ? "open" : ""}`}
          onClick={(e) => e.stopPropagation()}
          role="group"
          aria-label={`Действия с задачей «${task.title}»`}
        >
          {!done && (
            <>
              <div className="relative">
                <button
                  type="button"
                  className="icon-btn !h-7 !w-7"
                  title="Перенести"
                  aria-label="Перенести или запланировать"
                  aria-haspopup="menu"
                  aria-expanded={moving}
                  onClick={() => setMoving((v) => !v)}
                >
                  <CalendarArrowUp size={14} />
                </button>
                {moving && (
                  <div className="card anim-pop absolute right-0 top-8 z-30 w-56 p-1" style={{ boxShadow: "var(--shadow)" }} role="menu" aria-label="Перенос и план">
                    <button type="button" role="menuitem" className="btn btn-ghost w-full !justify-start !text-[13px]" onClick={togglePlanToday}>
                      <CalendarCheck size={13} />{plannedToday ? "Убрать из плана на сегодня" : "В план на сегодня"}
                    </button>
                    <div className="my-1 h-px" style={{ background: "var(--line)" }} />
                    {MOVES.map((m) => (
                      <button
                        key={String(m.days)}
                        type="button"
                        role="menuitem"
                        className="btn btn-ghost w-full !justify-start !text-[13px]"
                        onClick={() => {
                          setMoving(false);
                          dispatch({ type: "tasks/move", ids: [task.id], days: m.days });
                        }}
                      >
                        {m.label}
                      </button>
                    ))}
                    {task.recurrence && (
                      <>
                        <div className="my-1 h-px" style={{ background: "var(--line)" }} />
                        <button
                          type="button"
                          role="menuitem"
                          className="btn btn-ghost w-full !justify-start !text-[13px]"
                          onClick={() => {
                            setMoving(false);
                            dispatch({ type: "task/skip", id: task.id });
                          }}
                        >
                          <SkipForward size={13} />Пропустить повторение
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              <button type="button" className="icon-btn !h-7 !w-7" title="Напомнить через 15 минут" aria-label="Напомнить через 15 минут" onClick={snooze}>
                <BellRing size={13} />
              </button>
              <button
                type="button"
                className="icon-btn !h-7 !w-7"
                title="Выбрать"
                aria-label="Выбрать задачу"
                aria-pressed={selected}
                onClick={() => dispatch({ type: "select", id: task.id })}
              >
                <CheckSquare size={13} />
              </button>
              <button
                type="button"
                className="icon-btn !h-7 !w-7"
                title={tracking ? "Остановить трекинг" : "Старт трекинга"}
                aria-label={tracking ? "Остановить трекинг" : "Старт трекинга"}
                aria-pressed={tracking}
                style={tracking ? { color: "var(--p1)" } : undefined}
                onClick={() => dispatch({ type: "track/toggle", id: task.id })}
              >
                {tracking ? <Square size={12} /> : <Play size={12} />}
              </button>
              <button
                type="button"
                className="icon-btn !h-7 !w-7"
                title="Фокус на задаче (помодоро)"
                aria-label="Фокус на задаче (помодоро)"
                onClick={() => {
                  dispatch({ type: "pomo/task", taskId: task.id });
                  dispatch({ type: "pomo", op: "start" });
                  api.toast("Помодоро: " + task.title, "ok");
                }}
              >
                <Timer size={13} />
              </button>
            </>
          )}
          <button
            type="button"
            className="icon-btn !h-7 !w-7"
            title={task.archived ? "Из архива" : "В архив"}
            aria-label={task.archived ? "Вернуть из архива" : "В архив"}
            onClick={() => dispatch({ type: "task/archive", id: task.id, archived: !task.archived })}
          >
            {task.archived ? <ArchiveRestore size={13} /> : <Archive size={13} />}
          </button>
          <button
            type="button"
            className="icon-btn !h-7 !w-7 hover:!text-[var(--danger)]"
            title="Удалить"
            aria-label="Удалить задачу"
            onClick={() => api.deleteTasks([task.id])}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      <span className="absolute inset-y-3 left-0 w-[3px] rounded-r" style={{ background: pColor, opacity: done ? 0.15 : task.priority === 1 ? 0.9 : 0.45 }} />
    </div>
  );
}
