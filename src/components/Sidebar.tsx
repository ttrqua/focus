import React, { useMemo, useState } from "react";
import { CalendarCheck, CalendarDays, Layers, Archive, Plus, BarChart3, Settings, Flame, Play, Pause, Maximize2, HardDrive, Pencil, X, FileText } from "lucide-react";
import { useStore } from "../store";
import type { Section } from "../types";
import { uid } from "../types";
import { fmtClock, startOfDay, DAY } from "../utils/date";
import { Bar, ProjectIcon } from "./ui";
import { computeStreak } from "../utils/analytics";
import { playClick } from "../utils/sound";

const PROJECT_COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6", "#f45bb5"];

export default function Sidebar() {
  const { state, dispatch, api } = useStore();
  const [addingProject, setAddingProject] = useState(false);
  const [prName, setPrName] = useState("");
  const today = startOfDay(Date.now());

  const counts = useMemo(() => {
    const alive = state.tasks.filter((t) => !t.deletedAt && !t.archived);
    return {
      today: alive.filter((t) => t.status !== "done" && t.due !== null && t.due < today + DAY).length,
      all: alive.filter((t) => t.status !== "done").length,
      upcoming: alive.filter((t) => t.status !== "done" && t.due !== null && t.due >= today + DAY).length,
      archive: state.tasks.filter((t) => !t.deletedAt && (t.archived || t.status === "done")).length,
    };
  }, [state.tasks, today]);

  const tags = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of state.tasks) if (!t.deletedAt && !t.archived) for (const tag of t.tags) map.set(tag, (map.get(tag) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  }, [state.tasks]);

  const streak = useMemo(() => computeStreak(state.tasks), [state.tasks]);
  const isActive = (s: Section) => JSON.stringify(state.section) === JSON.stringify(s);
  const nav = (s: Section) => { playClick(); api.navigate(s); };

  const NavBtn = ({ s, icon, label, count }: { s: Section; icon: React.ReactNode; label: string; count?: number }) => (
    <button
      onClick={() => nav(s)}
      className={`nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold ${isActive(s) ? "active" : ""}`}
      style={isActive(s) ? { background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--text)" } : { color: "var(--muted)" }}
    >
      <span style={isActive(s) ? { color: "var(--accent-text)" } : undefined}>{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{count}</span>}
    </button>
  );

  const addProject = () => {
    const name = prName.trim();
    if (!name) { setAddingProject(false); return; }
    const p = { id: uid(), name, color: PROJECT_COLORS[state.projects.length % PROJECT_COLORS.length], icon: "folder" };
    dispatch({ type: "project/add", project: p });
    setPrName(""); setAddingProject(false);
    api.navigate({ kind: "project", id: p.id });
    api.toast(`Проект «${name}» создан`, "ok");
  };

  const pomoTask = state.tasks.find((t) => t.id === state.pomo.taskId);

  return (
    <>
      {state.sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden anim-fade" onClick={() => dispatch({ type: "ui", patch: { sidebarOpen: false } })} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r transition-transform lg:static lg:translate-x-0 ${state.sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "var(--bg-2)", borderColor: "var(--line)" }}
      >
        {/* Логотип */}
        <div className="flex items-center gap-3 px-5 pb-4 pt-5">
          <div className="grid h-9 w-9 flex-none place-items-center rounded-xl font-display text-[15px] font-bold" style={{ background: "var(--accent)", color: "var(--accent-ink)", boxShadow: "0 4px 20px -4px color-mix(in srgb, var(--accent) 70%, transparent)" }}>
            Ф
          </div>
          <div className="min-w-0">
            <div className="font-display text-[14px] font-bold tracking-wide">ФОКУС</div>
            <div className="font-mono text-[11px]" style={{ color: "var(--faint)" }}>ваши задачи и фокус</div>
          </div>
          <button className="icon-btn ml-auto lg:hidden" onClick={() => dispatch({ type: "ui", patch: { sidebarOpen: false } })}><X size={15} /></button>
        </div>

        <div className="px-4 pb-3">
          <button className="btn btn-accent w-full !h-11" onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: "new", sidebarOpen: false } })}>
            <Plus size={17} />Новая задача
          </button>
        </div>

        {/* Streak */}
        {state.settings.gamification && <div className="mx-4 mb-3 flex items-center gap-2.5 rounded-xl border px-3 py-2.5" style={{ borderColor: "color-mix(in srgb, var(--p2) 30%, transparent)", background: "color-mix(in srgb, var(--p2) 8%, transparent)" }}>
          <Flame size={17} style={{ color: "var(--p2)", fill: "color-mix(in srgb, var(--p2) 30%, transparent)" }} />
          <div className="flex-1">
            <div className="text-[13.5px] font-bold leading-none">{streak} {streak % 10 === 1 && streak % 100 !== 11 ? "день" : [2, 3, 4].includes(streak % 10) && ![12, 13, 14].includes(streak % 100) ? "дня" : "дней"} подряд</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>с выполненными задачами</div>
          </div>
          <span className="font-display text-[16px] font-bold" style={{ color: "var(--p2)" }}>{streak}</span>
        </div>}

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
          <NavBtn s={{ kind: "today" }} icon={<CalendarCheck size={16} />} label="Сегодня" count={counts.today} />
          <NavBtn s={{ kind: "upcoming" }} icon={<CalendarDays size={16} />} label="Предстоящие" count={counts.upcoming} />
          <NavBtn s={{ kind: "all" }} icon={<Layers size={16} />} label="Все задачи" count={counts.all} />
          <NavBtn s={{ kind: "archive" }} icon={<Archive size={16} />} label="Архив" count={counts.archive} />

          <div className="flex items-center justify-between px-3 pb-1 pt-5">
            <span className="label">Проекты</span>
            <button className="icon-btn !h-6 !w-6" onClick={() => setAddingProject((v) => !v)} aria-label="Новый проект"><Plus size={13} /></button>
          </div>
          {addingProject && (
            <div className="px-1 pb-1 anim-pop">
              <input autoFocus className="input !h-8 text-[14px]" placeholder="Название проекта…" value={prName}
                onChange={(e) => setPrName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") addProject(); if (e.key === "Escape") setAddingProject(false); }}
                onBlur={addProject} />
            </div>
          )}
          {state.projects.map((p) => {
            const items = state.tasks.filter((t) => t.projectId === p.id && !t.deletedAt && !t.archived);
            const done = items.filter((t) => t.status === "done").length;
            const active = state.section.kind === "project" && state.section.id === p.id;
            return (
              <div key={p.id} className="group relative">
                <button
                  onClick={() => nav({ kind: "project", id: p.id })}
                  className={`nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold ${active ? "active" : ""}`}
                  style={active ? { background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--text)" } : { color: "var(--muted)" }}
                >
                  <ProjectIcon project={p} />
                  <span className="flex-1 truncate text-left">{p.name}</span>
                  <span className="font-mono text-[12px] group-hover:opacity-0" style={{ color: "var(--faint)" }}>{items.length - done}</span>
                </button>
                <button
                  className="icon-btn absolute right-1.5 top-1.5 !h-7 !w-7 opacity-0 focus:opacity-100 group-hover:opacity-100"
                  onClick={() => dispatch({ type: "ui", patch: { editor: { kind: "project", id: p.id } } })}
                  aria-label={`Изменить проект ${p.name}`}
                ><Pencil size={13} /></button>
                <div className="px-3 pb-1"><Bar value={items.length ? done / items.length : 0} color={p.color} className="!h-[3px]" /></div>
              </div>
            );
          })}

          {tags.length > 0 && (
            <>
              <div className="px-3 pb-1.5 pt-5"><span className="label">Теги</span></div>
              <div className="flex flex-wrap gap-1.5 px-3">
                {state.section.kind === "tag" && (
                  <button className="btn btn-ghost !h-7 w-full !text-[13px]" onClick={() => dispatch({ type: "ui", patch: { editor: { kind: "tag", name: (state.section as { name: string }).name } } })}>
                    <Pencil size={13} />Переименовать тег
                  </button>
                )}
                {tags.map(([tag, n]) => (
                  <button key={tag} onClick={() => nav({ kind: "tag", name: tag })}
                    className="chip transition-transform hover:scale-105 cursor-pointer"
                    style={state.section.kind === "tag" && state.section.name === tag
                      ? { background: "var(--accent)", color: "var(--accent-ink)" }
                      : { background: "var(--bg-3)", color: "var(--muted)" }}>
                    #{tag}<span style={{ opacity: 0.6 }}>{n}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="px-3 pb-1 pt-5"><span className="label">Ещё</span></div>
          <div className="space-y-0.5">
            <NavBtn s={{ kind: "analytics" }} icon={<BarChart3 size={16} />} label="Аналитика" />
            <NavBtn s={{ kind: "settings" }} icon={<Settings size={16} />} label="Настройки" />
          </div>
        </nav>

        {/* Pomodoro mini */}
        <div className="mx-3 mb-3 rounded-xl border p-3" style={{ borderColor: "var(--line)", background: "var(--bg-3)" }}>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: state.pomo.phase === "focus" ? "var(--p1)" : "var(--ok)", animation: state.pomo.running ? "pulseDot 1.6s infinite" : "none" }} />
            <span className="text-[12.5px] font-semibold" style={{ color: "var(--muted)" }}>
              {state.pomo.phase === "focus" ? "Фокус" : state.pomo.phase === "break" ? "Перерыв" : "Длинный перерыв"}
            </span>
            <span className="ml-auto font-mono text-[17px] font-semibold tabular-nums">{fmtClock(state.pomo.remaining)}</span>
          </div>
          {pomoTask && <div className="mt-1 truncate text-[12px]" style={{ color: "var(--faint)" }}>→ {pomoTask.title}</div>}
          <div className="mt-2 flex items-center gap-1.5">
            <button className="btn btn-accent !h-7 flex-1 !text-[13px]" onClick={() => dispatch({ type: "pomo", op: state.pomo.running ? "pause" : "start" })}>
              {state.pomo.running ? <Pause size={12} /> : <Play size={12} />}
              {state.pomo.running ? "Пауза" : "Старт"}
            </button>
            <button className="icon-btn !h-7 !w-7" title="Режим фокуса" onClick={() => dispatch({ type: "ui", patch: { focusMode: true } })}><Maximize2 size={13} /></button>
            <button
  className="nav-item" // используй тот же класс, что у других пунктов
  onClick={() => api.navigate({ kind: "notes" })}
  style={state.section.kind === "notes" ? { background: "var(--bg-3)", color: "var(--text)" } : undefined}
>
  <FileText size={16} />
  Заметки
  {state.notes.length > 0 && <span className="ml-auto text-[11px] opacity-60">{state.notes.length}</span>}
</button>
            <div className="ml-1 flex gap-1">
              {Array.from({ length: state.settings.cyclesBeforeLong }).map((_, i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i < state.pomo.cycle % state.settings.cyclesBeforeLong ? "var(--accent)" : "color-mix(in srgb, var(--text) 15%, transparent)" }} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t px-5 py-3" style={{ borderColor: "var(--line)" }}>
          <HardDrive size={14} style={{ color: "var(--faint)" }} />
          <span className="text-[12px]" style={{ color: "var(--faint)" }}>Задачи хранятся на этом компьютере</span>
        </div>
      </aside>
    </>
  );
}