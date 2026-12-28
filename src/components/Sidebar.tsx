import React, { useMemo, useState } from "react";
import {
  LayoutDashboard, CalendarCheck, CalendarDays, Inbox, Layers, Archive, Plus, BarChart3, Settings, Flame,
  Play, Pause, Maximize2, HardDrive, Pencil, X, FileText, Search, ChevronDown, ChevronUp,
} from "lucide-react";
import { useStore } from "../store";
import type { Section } from "../types";
import { uid } from "../types";
import { fmtClock, startOfDay, DAY } from "../utils/date";
import { Bar, ProjectIcon } from "./ui";
import { computeStreak } from "../utils/analytics";
import { playClick } from "../utils/sound";

const PROJECT_COLORS = ["#2f62e8", "#15915f", "#d9480f", "#7c3aed", "#b45309", "#0891b2", "#be185d", "#64748b"];

export default function Sidebar() {
  const { state, dispatch, api } = useStore();
  const [addingProject, setAddingProject] = useState(false);
  const [prName, setPrName] = useState("");
  const [allTags, setAllTags] = useState(false);
  const [tagQuery, setTagQuery] = useState("");
  const [archivedOpen, setArchivedOpen] = useState(false);
  const today = startOfDay(Date.now());

  const counts = useMemo(() => {
    const alive = state.tasks.filter((t) => !t.deletedAt && !t.archived);
    const active = alive.filter((t) => t.status !== "done");
    return {
      today: active.filter((t) => (t.planDate != null && t.planDate < today + DAY) || (t.due !== null && t.due < today + DAY)).length,
      upcoming: active.filter((t) => (t.due !== null && t.due >= today + DAY) || (t.planDate != null && t.planDate >= today + DAY)).length,
      someday: active.filter((t) => t.due === null && t.planDate === null).length,
      all: active.length,
      archive: state.tasks.filter((t) => !t.deletedAt && (t.archived || t.status === "done")).length,
      notes: state.notes.filter((n) => !n.deletedAt).length,
    };
  }, [state.tasks, state.notes, today]);

  const tags = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of state.tasks) if (!t.deletedAt && !t.archived) for (const tag of t.tags) map.set(tag, (map.get(tag) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [state.tasks]);

  const activeTag = state.section.kind === "tag" ? state.section.name : null;
  const q = tagQuery.trim().toLowerCase().replace(/^#/, "");
  const visibleTags = useMemo(() => {
    if (!allTags) {
      const top = tags.slice(0, 5);
      // Активный тег не теряем, даже если он не попал в топ-5.
      if (activeTag && !top.some(([t]) => t === activeTag) && tags.some(([t]) => t === activeTag)) top.push([activeTag, tags.find(([t]) => t === activeTag)![1]]);
      return top;
    }
    const list = q ? tags.filter(([t]) => t.includes(q)) : tags;
    return list.slice(0, 80);
  }, [tags, allTags, q, activeTag]);

  const projects = useMemo(
    () => state.projects.filter((p) => !p.archived).slice().sort((a, b) => (a.order ?? 1e12) - (b.order ?? 1e12)),
    [state.projects]
  );
  const archivedProjects = useMemo(() => state.projects.filter((p) => p.archived), [state.projects]);

  const streak = useMemo(() => computeStreak(state.tasks), [state.tasks]);
  const isActive = (s: Section) => JSON.stringify(state.section) === JSON.stringify(s);
  const nav = (s: Section) => {
    playClick();
    api.navigate(s);
  };

  const NavBtn = ({ s, icon, label, count }: { s: Section; icon: React.ReactNode; label: string; count?: number }) => (
    <button
      type="button"
      onClick={() => nav(s)}
      className={`nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold ${isActive(s) ? "active" : ""}`}
      style={{ color: "var(--muted)" }}
      aria-current={isActive(s) ? "page" : undefined}
    >
      <span style={isActive(s) ? { color: "var(--accent-text)" } : undefined}>{icon}</span>
      <span className="flex-1 truncate text-left">{label}</span>
      {count !== undefined && count > 0 && <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{count}</span>}
    </button>
  );

  const addProject = () => {
    const name = prName.trim();
    if (!name) {
      setAddingProject(false);
      return;
    }
    const order = state.projects.reduce((m, p) => Math.max(m, p.order ?? -1), -1) + 1;
    const p = {
      id: uid(),
      name,
      color: PROJECT_COLORS[state.projects.length % PROJECT_COLORS.length],
      icon: "folder",
      description: "",
      goal: "",
      deadline: null,
      archived: false,
      order,
      createdAt: Date.now(),
    };
    dispatch({ type: "project/add", project: p });
    setPrName("");
    setAddingProject(false);
    api.navigate({ kind: "project", id: p.id });
    api.toast(`Проект «${name}» создан`, "ok");
  };

  const pomoTask = state.tasks.find((t) => t.id === state.pomo.taskId);

  const renderProject = (p: (typeof state.projects)[number]) => {
    const items = state.tasks.filter((t) => t.projectId === p.id && !t.deletedAt && !t.archived);
    const done = items.filter((t) => t.status === "done").length;
    const active = state.section.kind === "project" && state.section.id === p.id;
    return (
      <div key={p.id} className="group relative">
        <button
          type="button"
          onClick={() => nav({ kind: "project", id: p.id })}
          className={`nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold ${active ? "active" : ""}`}
          style={{ color: "var(--muted)" }}
          aria-current={active ? "page" : undefined}
        >
          <ProjectIcon project={p} />
          <span className="flex-1 truncate text-left">{p.name}</span>
          <span className="font-mono text-[12px] transition-opacity group-hover:opacity-0 group-focus-within:opacity-0" style={{ color: "var(--faint)" }}>{items.length - done}</span>
        </button>
        <button
          type="button"
          className="icon-btn absolute right-1.5 top-1.5 !h-7 !w-7 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
          onClick={() => dispatch({ type: "ui", patch: { editor: { kind: "project", id: p.id } } })}
          aria-label={`Изменить проект ${p.name}`}
          title="Изменить проект"
        >
          <Pencil size={13} />
        </button>
        <div className="px-3 pb-1"><Bar value={items.length ? done / items.length : 0} color={p.color} className="!h-[3px]" /></div>
      </div>
    );
  };

  return (
    <>
      {state.sidebarOpen && (
        <div className="glass-scrim anim-fade fixed inset-0 z-40 lg:hidden" onClick={() => dispatch({ type: "ui", patch: { sidebarOpen: false } })} />
      )}
      <aside
        id="app-sidebar"
        className={`glass-drawer fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col transition-transform lg:static lg:translate-x-0 lg:visible ${state.sidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"}`}
        aria-label="Боковая навигация"
      >
        <div className="flex items-center gap-3 px-5 pb-4 pt-5">
          <div className="grid h-9 w-9 flex-none place-items-center rounded-xl font-display text-[15px] font-bold" style={{ background: "var(--accent)", color: "var(--accent-ink)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.38), 0 6px 18px -10px color-mix(in srgb, var(--accent) 60%, transparent)" }}>
            Ф
          </div>
          <div className="min-w-0">
            <div className="font-display text-[14px] font-bold tracking-wide">ФОКУС</div>
            <div className="font-mono text-[11px]" style={{ color: "var(--faint)" }}>ваши задачи и фокус</div>
          </div>
          <button
            type="button"
            className="icon-btn ml-auto lg:hidden"
            onClick={() => dispatch({ type: "ui", patch: { sidebarOpen: false } })}
            aria-label="Закрыть меню"
            title="Закрыть меню"
          >
            <X size={15} />
          </button>
        </div>

        <div className="px-4 pb-3">
          <button type="button" className="btn btn-accent w-full !h-11" onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: "new", sidebarOpen: false } })}>
            <Plus size={17} />Новая задача
          </button>
        </div>

        {state.settings.gamification && (
          <div className="mx-4 mb-3 flex items-center gap-2.5 rounded-xl border px-3 py-2.5" style={{ borderColor: "color-mix(in srgb, var(--p2) 30%, transparent)", background: "color-mix(in srgb, var(--p2) 8%, transparent)" }}>
            <Flame size={17} style={{ color: "var(--p2)", fill: "color-mix(in srgb, var(--p2) 30%, transparent)" }} />
            <div className="flex-1">
              <div className="text-[13.5px] font-bold leading-none">
                {streak} {streak % 10 === 1 && streak % 100 !== 11 ? "день" : [2, 3, 4].includes(streak % 10) && ![12, 13, 14].includes(streak % 100) ? "дня" : "дней"} подряд
              </div>
              <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>с выполненными задачами</div>
            </div>
            <span className="font-display text-[16px] font-bold" style={{ color: "var(--p2)" }}>{streak}</span>
          </div>
        )}

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-3" aria-label="Разделы">
          <NavBtn s={{ kind: "overview" }} icon={<LayoutDashboard size={16} />} label="Обзор" />
          <NavBtn s={{ kind: "today" }} icon={<CalendarCheck size={16} />} label="Сегодня" count={counts.today} />
          <NavBtn s={{ kind: "upcoming" }} icon={<CalendarDays size={16} />} label="План" count={counts.upcoming} />
          <NavBtn s={{ kind: "someday" }} icon={<Inbox size={16} />} label="Когда-нибудь" count={counts.someday} />
          <NavBtn s={{ kind: "all" }} icon={<Layers size={16} />} label="Все задачи" count={counts.all} />
          <NavBtn s={{ kind: "archive" }} icon={<Archive size={16} />} label="Архив" count={counts.archive} />
          <div className="mx-3 my-2 h-px" style={{ background: "var(--line)" }} />
          <NavBtn s={{ kind: "notes" }} icon={<FileText size={16} />} label="Заметки" count={counts.notes} />
          <NavBtn s={{ kind: "analytics" }} icon={<BarChart3 size={16} />} label="Аналитика" />
          <NavBtn s={{ kind: "settings" }} icon={<Settings size={16} />} label="Настройки" />

          <div className="flex items-center justify-between px-3 pb-1 pt-5">
            <span className="label">Проекты</span>
            <button type="button" className="icon-btn !h-6 !w-6" onClick={() => setAddingProject((v) => !v)} aria-label="Новый проект" title="Новый проект"><Plus size={13} /></button>
          </div>
          {addingProject && (
            <div className="anim-pop px-1 pb-1">
              <input
                autoFocus
                className="input !h-8 text-[14px]"
                placeholder="Название проекта…"
                aria-label="Название нового проекта"
                value={prName}
                onChange={(e) => setPrName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addProject();
                  if (e.key === "Escape") setAddingProject(false);
                }}
                onBlur={addProject}
              />
            </div>
          )}
          {projects.map(renderProject)}
          {projects.length === 0 && !addingProject && (
            <div className="px-3 py-1 text-[12.5px]" style={{ color: "var(--faint)" }}>Пока нет проектов</div>
          )}
          {archivedProjects.length > 0 && (
            <>
              <button
                type="button"
                className="btn btn-ghost mt-1 w-full !h-7 !justify-start !px-3 !text-[12.5px]"
                onClick={() => setArchivedOpen((v) => !v)}
                aria-expanded={archivedOpen}
              >
                {archivedOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}Архивные проекты · {archivedProjects.length}
              </button>
              {archivedOpen && archivedProjects.map(renderProject)}
            </>
          )}

          {tags.length > 0 && (
            <>
              <div className="flex items-center justify-between px-3 pb-1.5 pt-5">
                <span className="label">Теги</span>
                {activeTag && (
                  <button
                    type="button"
                    className="icon-btn !h-6 !w-6"
                    title="Переименовать тег"
                    aria-label={`Переименовать тег ${activeTag}`}
                    onClick={() => dispatch({ type: "ui", patch: { editor: { kind: "tag", name: activeTag } } })}
                  >
                    <Pencil size={12} />
                  </button>
                )}
              </div>
              {activeTag && (
                <button
                  type="button"
                  className="btn btn-ghost mb-1.5 !h-7 w-full !justify-start !px-3 !text-[13px]"
                  onClick={() => dispatch({ type: "ui", patch: { editor: { kind: "tag", name: activeTag } } })}
                >
                  <Pencil size={13} />Переименовать тег
                </button>
              )}
              {allTags && (
                <div className="relative mb-1.5 px-1">
                  <Search size={12} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
                  <input
                    className="input !h-8 !pl-7 text-[13px]"
                    placeholder="Поиск по тегам…"
                    aria-label="Поиск по тегам"
                    value={tagQuery}
                    onChange={(e) => setTagQuery(e.target.value)}
                  />
                </div>
              )}
              <div className="flex flex-wrap gap-1.5 px-3">
                {visibleTags.map(([tag, n]) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => nav({ kind: "tag", name: tag })}
                    className="chip cursor-pointer transition-transform hover:scale-105"
                    aria-current={activeTag === tag ? "page" : undefined}
                    style={
                      activeTag === tag
                        ? { background: "var(--accent)", color: "var(--accent-ink)" }
                        : { background: "var(--bg-3)", color: "var(--muted)" }
                    }
                  >
                    #{tag}<span style={{ opacity: 0.65 }}>{n}</span>
                  </button>
                ))}
                {allTags && visibleTags.length === 0 && (
                  <span className="px-1 py-1 text-[12.5px]" style={{ color: "var(--faint)" }}>Нет тегов по запросу</span>
                )}
              </div>
              {tags.length > 5 && (
                <button
                  type="button"
                  className="btn btn-ghost mt-1.5 !h-7 w-full !justify-start !px-3 !text-[12.5px]"
                  onClick={() => { setAllTags((v) => !v); setTagQuery(""); }}
                  aria-expanded={allTags}
                >
                  {allTags ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  {allTags ? "Свернуть теги" : `Все теги · ${tags.length}`}
                </button>
              )}
            </>
          )}
        </nav>

        {/* Pomodoro mini — только таймер и управление */}
        <div className="glass-soft mx-3 mb-3 rounded-2xl p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: state.pomo.phase === "focus" ? "var(--p1)" : "var(--ok)", animation: state.pomo.running ? "pulseDot 1.6s infinite" : "none" }} />
            <span className="text-[12.5px] font-semibold" style={{ color: "var(--muted)" }}>
              {state.pomo.phase === "focus" ? "Фокус" : state.pomo.phase === "break" ? "Перерыв" : "Длинный перерыв"}
            </span>
            <span className="ml-auto font-mono text-[17px] font-semibold tabular-nums">{fmtClock(state.pomo.remaining)}</span>
          </div>
          {pomoTask && <div className="mt-1 truncate text-[12px]" style={{ color: "var(--faint)" }}>→ {pomoTask.title}</div>}
          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              className="btn btn-accent !h-7 flex-1 !text-[13px]"
              aria-label={state.pomo.running ? "Пауза помодоро" : "Старт помодоро"}
              onClick={() => dispatch({ type: "pomo", op: state.pomo.running ? "pause" : "start" })}
            >
              {state.pomo.running ? <Pause size={12} /> : <Play size={12} />}
              {state.pomo.running ? "Пауза" : "Старт"}
            </button>
            <button type="button" className="icon-btn !h-7 !w-7" title="Режим фокуса" aria-label="Режим фокуса" onClick={() => dispatch({ type: "ui", patch: { focusMode: true } })}><Maximize2 size={13} /></button>
            <div className="ml-1 flex gap-1" role="group" aria-label="Циклы до длинного перерыва">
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
