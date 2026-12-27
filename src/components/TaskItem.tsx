import React, { useEffect, useState } from "react";
import { CalendarClock, CalendarArrowUp, CheckSquare, Repeat, Hourglass, ChevronDown, GripVertical, Archive, Trash2, Play, Square, Timer, StickyNote, ArchiveRestore } from "lucide-react";
import type { Subtask, Task } from "../types";
import { PRIORITY_META, STATUS_META } from "../types";
import { useStore, subtaskProgress, isTracking } from "../store";
import { humanDue, fmtMin, fmtDur } from "../utils/date";
import { ProjectChip, Bar } from "./ui";
import { MOVES } from "./Extras";

const CONFETTI_COLORS = ["var(--accent)", "var(--p2)", "var(--p3)", "var(--ok)", "var(--p1)"];

function mapSub(subs: Subtask[], id: string, fn: (s: Subtask) => Subtask): Subtask[] {
  return subs.map((s) => (s.id === id ? fn(s) : { ...s, children: mapSub(s.children, id, fn) }));
}

function SubRow({ sub, depth, taskId }: { sub: Subtask; depth: number; taskId: string }) {
  const { state, dispatch } = useStore();
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return null;
  return (
    <>
      <div className="flex items-center gap-2 py-[3px]" style={{ paddingLeft: depth * 18 }}>
        <button
          className="grid h-[15px] w-[15px] flex-none place-items-center rounded-[5px] border transition-colors"
          style={{ borderColor: sub.done ? "var(--ok)" : "var(--line-2)", background: sub.done ? "var(--ok)" : "transparent" }}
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
  const due = task.due ? humanDue(task.due, task.hasTime) : null;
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

  return (
    <div
      className={`card group relative mb-2 cursor-pointer transition-all hover:-translate-y-[1px] anim-rise ${over ? "drop-hint" : ""}`}
      style={{ animationDelay: `${Math.min(index * 30, 300)}ms`, borderColor: over || selected ? "var(--accent)" : undefined, background: selected ? "color-mix(in srgb, var(--accent) 8%, var(--bg-2))" : undefined, zIndex: moving ? 20 : undefined }}
      aria-selected={selected}
      onMouseLeave={() => setMoving(false)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData("text/task", task.id); e.dataTransfer.effectAllowed = "move"; (e.currentTarget as HTMLElement).classList.add("dragging"); }}
      onDragEnd={(e) => (e.currentTarget as HTMLElement).classList.remove("dragging")}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("text/task")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault(); setOver(false);
        const id = e.dataTransfer.getData("text/task");
        if (id && id !== task.id) dispatch({ type: "task/reorder", dragId: id, overId: task.id });
      }}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || state.selection.length) dispatch({ type: "select", id: task.id });
        else dispatch({ type: "ui", patch: { selectedTaskId: task.id } });
      }}
    >
      <div className="flex items-start gap-3 px-3.5 py-3">
        <span className="mt-1 hidden cursor-grab opacity-0 transition-opacity group-hover:opacity-40 sm:block" title="Перетащить"><GripVertical size={13} /></span>
        <button
          className={`task-check mt-[2px] grid h-[19px] w-[19px] flex-none place-items-center rounded-full border-2 transition-all ${done ? "checked" : ""}`}
          style={{ borderColor: done ? "var(--ok)" : pColor, background: done ? "var(--ok)" : "transparent" }}
          onClick={toggle}
          aria-label={done ? "Вернуть в работу" : "Выполнить"}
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
            {task.status !== "todo" && !done && (
              <span className="chip flex-none" title={STATUS_META[task.status].label} style={{ background: `color-mix(in srgb, ${STATUS_META[task.status].color} 14%, transparent)`, color: STATUS_META[task.status].color }}>
                {task.status === "progress" ? "в работе" : task.status === "review" ? "ревью" : task.status === "waiting" ? "ждёт" : "заблокировано"}
              </span>
            )}
          </div>
          {!compact && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {due && !done && (
                <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium" style={{ color: due.tone === "overdue" ? "var(--danger)" : due.tone === "today" ? "var(--accent-text)" : "var(--muted)" }}>
                  <CalendarClock size={11} />{due.text}
                </span>
              )}
              {project && <ProjectChip project={project} />}
              {task.tags.slice(0, 2).map((t) => <span key={t} className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>#{t}</span>)}
              {task.tags.length > 2 && <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>+{task.tags.length - 2}</span>}
              {task.recurrence && <Repeat size={11} style={{ color: "var(--accent-text)" }} />}
              {task.estimateMin && <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: "var(--faint)" }}><Hourglass size={10} />{fmtMin(task.estimateMin)}</span>}
              {task.notes && <StickyNote size={11} style={{ color: "var(--faint)" }} />}
              {prog.total > 0 && (
                <button className="inline-flex items-center gap-1.5" onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v); }}>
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
          )}
          {expanded && prog.total > 0 && (
            <div className="mt-2 border-t pt-2 anim-fade" style={{ borderColor: "var(--line)" }} onClick={(e) => e.stopPropagation()}>
              {task.subtasks.map((s) => <SubRow key={s.id} sub={s} depth={0} taskId={task.id} />)}
            </div>
          )}
        </div>

        <div className="flex flex-none items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
          {!done && (
            <>
              <div className="relative">
                <button className="icon-btn !h-7 !w-7" title="Перенести" aria-expanded={moving} onClick={() => setMoving((v) => !v)}><CalendarArrowUp size={14} /></button>
                {moving && (
                  <div className="card absolute right-0 top-8 z-30 w-40 p-1" style={{ boxShadow: "var(--shadow)" }}>
                    {MOVES.map((m) => (
                      <button key={String(m.days)} className="btn btn-ghost w-full !justify-start" onClick={() => { setMoving(false); dispatch({ type: "tasks/move", ids: [task.id], days: m.days }); }}>{m.label}</button>
                    ))}
                  </div>
                )}
              </div>
              <button className="icon-btn !h-7 !w-7" title="Выбрать" onClick={() => dispatch({ type: "select", id: task.id })}><CheckSquare size={13} /></button>
              <button className="icon-btn !h-7 !w-7" title={tracking ? "Остановить трекинг" : "Старт трекинга"} style={tracking ? { color: "var(--p1)" } : undefined}
                onClick={() => dispatch({ type: "track/toggle", id: task.id })}>
                {tracking ? <Square size={12} /> : <Play size={12} />}
              </button>
              <button className="icon-btn !h-7 !w-7" title="Фокус на задаче (pomodoro)"
                onClick={() => { dispatch({ type: "pomo/task", taskId: task.id }); dispatch({ type: "pomo", op: "start" }); api.toast("Помодоро: " + task.title, "ok"); }}>
                <Timer size={13} />
              </button>
            </>
          )}
          <button className="icon-btn !h-7 !w-7" title={task.archived ? "Из архива" : "В архив"}
            onClick={() => dispatch({ type: "task/archive", id: task.id, archived: !task.archived })}>
            {task.archived ? <ArchiveRestore size={13} /> : <Archive size={13} />}
          </button>
          <button className="icon-btn !h-7 !w-7 hover:!text-[var(--danger)]" title="Удалить" onClick={() => api.deleteTasks([task.id])}><Trash2 size={13} /></button>
        </div>
      </div>
      <span className="absolute inset-y-3 left-0 w-[3px] rounded-r" style={{ background: pColor, opacity: done ? 0.15 : task.priority === 1 ? 0.9 : 0.45 }} />
    </div>
  );
}