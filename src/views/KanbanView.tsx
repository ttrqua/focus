import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Plus, CalendarClock, Repeat, Timer } from "lucide-react";
import type { Status, Task } from "../types";
import { STATUS_META, STATUS_ORDER, PRIORITY_META } from "../types";
import { useStore, selectTasks, subtaskProgress, isTracking } from "../store";
import { humanDue } from "../utils/date";
import { Bar } from "../components/ui";
import { playClick } from "../utils/sound";

function KCard({ task, index }: { task: Task; index: number }) {
  const { state, dispatch } = useStore();
  const project = state.projects.find((p) => p.id === task.projectId);
  const prog = subtaskProgress(task.subtasks);
  const due = task.due ? humanDue(task.due, task.hasTime) : null;
  const done = task.status === "done";
  return (
    <div
      className="card group mb-2 cursor-grab p-3 transition-all hover:-translate-y-[2px] hover:shadow-lg active:cursor-grabbing anim-rise"
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData("text/task", task.id); e.dataTransfer.effectAllowed = "move"; (e.currentTarget as HTMLElement).classList.add("dragging"); }}
      onDragEnd={(e) => (e.currentTarget as HTMLElement).classList.remove("dragging")}
      onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: task.id } })}
    >
      <div className="flex items-start gap-2">
        <span className="mt-[5px] h-2 w-2 flex-none rounded-full" style={{ background: PRIORITY_META[task.priority].color }} title={PRIORITY_META[task.priority].label} />
        <span className="min-w-0 flex-1 text-[14px] font-medium leading-snug" style={{ color: done ? "var(--faint)" : "var(--text)", textDecoration: done ? "line-through" : "none" }}>
          {task.title}
        </span>
        {isTracking(task) && <Timer size={12} className="mt-0.5 flex-none" style={{ color: "var(--p1)", animation: "pulseDot 1.4s infinite" }} />}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        {due && !done && (
          <span className="inline-flex items-center gap-1 font-mono text-[12px]" style={{ color: due.tone === "overdue" ? "var(--danger)" : "var(--muted)" }}>
            <CalendarClock size={10} />{due.text}
          </span>
        )}
        {task.recurrence && <Repeat size={10} style={{ color: "var(--accent-text)" }} />}
        {project && <span className="chip project-chip" style={{ "--pc": project.color } as CSSProperties}>{project.name}</span>}
        {task.tags.slice(0, 1).map((t) => <span key={t} className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>#{t}</span>)}
      </div>
      {prog.total > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <Bar value={prog.done / prog.total} className="flex-1 !h-[4px]" />
          <span className="font-mono text-[11px]" style={{ color: "var(--faint)" }}>{prog.done}/{prog.total}</span>
        </div>
      )}
    </div>
  );
}

export default function KanbanView() {
  const { state, dispatch, api } = useStore();
  const tasks = useMemo(() => selectTasks(state), [state]);
  const [overCol, setOverCol] = useState<Status | null>(null);

  const addIn = (status: Status) => {
    const minOrder = Math.min(0, ...state.tasks.map((t) => t.order));
    const t = api.addTask({
      title: "Новая задача", status,
      projectId: state.section.kind === "project" ? state.section.id : null,
      order: minOrder - 1,
      completedAt: status === "done" ? Date.now() : null,
    });
    dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
  };

  return (
    <div className="flex h-full gap-3 overflow-x-auto pb-4">
      {STATUS_ORDER.map((status) => {
        const items = tasks.filter((t) => t.status === status);
        const meta = STATUS_META[status];
        return (
          <div
            key={status}
            className={`kanban-col flex h-full w-[262px] flex-none flex-col rounded-2xl border p-2.5 transition-colors lg:flex-1 lg:w-auto ${overCol === status ? "drag-over" : ""}`}
            style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg-2) 60%, transparent)" }}
            onDragOver={(e) => { if (e.dataTransfer.types.includes("text/task")) { e.preventDefault(); setOverCol(status); } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverCol(null); }}
            onDrop={(e) => {
              e.preventDefault(); setOverCol(null);
              const id = e.dataTransfer.getData("text/task");
              const t = state.tasks.find((x) => x.id === id);
              if (t && t.status !== status) { api.setStatus(id, status); playClick(); }
            }}
          >
            <div className="mb-2.5 flex items-center gap-2 px-1.5 pt-1">
              <span className="h-2.5 w-2.5 rounded-[4px]" style={{ background: meta.color, boxShadow: `0 0 10px color-mix(in srgb, ${meta.color} 60%, transparent)` }} />
              <span className="text-[13.5px] font-bold">{meta.label}</span>
              <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{items.length}</span>
              <button className="icon-btn ml-auto !h-6 !w-6" onClick={() => addIn(status)} title="Добавить в колонку"><Plus size={13} /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-0.5 pb-2">
              {items.map((t, i) => <KCard key={t.id} task={t} index={i} />)}
              {items.length === 0 && (
                <div className="grid h-24 place-items-center rounded-xl border border-dashed text-[12.5px]" style={{ borderColor: "var(--line)", color: "var(--faint)" }}>
                  Перетащите сюда
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}