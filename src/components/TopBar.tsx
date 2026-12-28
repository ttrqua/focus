import React, { useMemo, useState } from "react";
import {
  Menu, Search, X, Mic, Sun, Moon, Volume2, VolumeX, Plus, List, SquareKanban, CalendarDays, GanttChart,
  Eye, EyeOff, ArrowUpDown, Command, SlidersHorizontal, Bookmark, Trash2, Flag, CalendarX,
} from "lucide-react";
import { useStore, activeFilterCount } from "../store";
import type { AppState, Priority, SortMode, Status, ViewMode } from "../types";
import { STATUS_META, STATUS_ORDER, PRIORITY_META, uid } from "../types";
import { Kbd } from "./ui";

const VIEWS: { id: ViewMode; icon: React.ReactNode; label: string }[] = [
  { id: "list", icon: <List size={14} />, label: "Список" },
  { id: "kanban", icon: <SquareKanban size={14} />, label: "Доска" },
  { id: "calendar", icon: <CalendarDays size={14} />, label: "Календарь" },
  { id: "timeline", icon: <GanttChart size={14} />, label: "Таймлайн" },
];

export function isTaskSection(kind: string): boolean {
  return ["today", "all", "upcoming", "archive", "project", "tag", "someday"].includes(kind);
}

export default function TopBar() {
  const { state, dispatch, api } = useStore();
  const sec = state.section;
  const [panel, setPanel] = useState(false);
  const [saveName, setSaveName] = useState<string | null>(null);

  const title = useMemo(() => {
    switch (sec.kind) {
      case "overview": return "Обзор";
      case "today": return "Сегодня";
      case "all": return "Все задачи";
      case "upcoming": return "План";
      case "someday": return "Когда-нибудь";
      case "archive": return "Архив";
      case "analytics": return "Аналитика";
      case "settings": return "Настройки";
      case "architecture": return "Архитектура";
      case "notes": return "Заметки";
      case "project": return state.projects.find((p) => p.id === sec.id)?.name ?? "Проект";
      case "tag": return "#" + sec.name;
    }
  }, [sec, state.projects]);

  const subtitle = useMemo(() => {
    switch (sec.kind) {
      case "overview": return "Утренний план, загрузка дня, вечерний разбор и итоги недели";
      case "today": return "План на сегодня и просроченное · " + new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
      case "upcoming": return "Запланировано на следующие дни и ближайшие дедлайны";
      case "someday": return "Бэклог без даты и плана — когда-нибудь руки дойдут";
      case "all": return "Все ваши задачи в одном месте";
      case "archive": return "Выполненные и отложенные в архив";
      case "project": return state.projects.find((p) => p.id === sec.id)?.goal || "Задачи этого проекта";
      case "tag": return "Задачи с этим тегом";
      case "notes": return "Свободные заметки, привязанные к проектам и контексту";
      case "analytics": return "Ваш прогресс и достижения";
      case "settings": return "Оформление, таймер, голос и ваши данные";
      case "architecture": return "Справка для разработчика: проект версии на Rust";
    }
  }, [sec, state.projects]);

  const taskSection = isTaskSection(sec.kind);
  const filterCount = activeFilterCount(state);
  const newTask = () => dispatch({ type: "ui", patch: { selectedTaskId: "new", capture: null } });
  const patch = (p: Partial<AppState>) => dispatch({ type: "ui", patch: p });

  const tags = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of state.tasks) if (!t.deletedAt && !t.archived) for (const tag of t.tags) m.set(tag, (m.get(tag) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [state.tasks]);

  const clearFilters = () =>
    patch({ statusFilter: null, priorityFilter: null, projectFilter: null, tagFilter: null, overdueOnly: false, noDateOnly: false });

  const saveFilter = () => {
    const name = (saveName ?? "").trim();
    if (!name) return;
    dispatch({
      type: "savedFilter/add",
      filter: {
        id: uid(),
        name: name.slice(0, 40),
        status: state.statusFilter,
        priority: state.priorityFilter,
        projectId: state.projectFilter,
        tag: state.tagFilter,
        overdue: state.overdueOnly,
        noDate: state.noDateOnly,
        search: state.search.trim(),
      },
    });
    setSaveName(null);
  };

  const applyFilter = (f: AppState["savedFilters"][number]) =>
    dispatch({
      type: "ui",
      patch: {
        section: { kind: "all" },
        statusFilter: f.status,
        priorityFilter: f.priority,
        projectFilter: f.projectId,
        tagFilter: f.tag,
        overdueOnly: f.overdue,
        noDateOnly: f.noDate,
        search: f.search,
        sidebarOpen: false,
        paletteOpen: false,
      },
    });

  return (
    <header className="glass-bar relative z-30 flex-none px-4 pb-3 pt-3 lg:px-7">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="icon-btn lg:hidden"
          onClick={() => patch({ sidebarOpen: true })}
          aria-label="Открыть меню"
          aria-controls="app-sidebar"
          aria-expanded={state.sidebarOpen}
          title="Меню"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display truncate text-[19px] font-bold leading-tight lg:text-[22px]">{title}</h1>
          {subtitle && <div className="mt-0.5 truncate text-[13px]" style={{ color: "var(--muted)" }}>{subtitle}</div>}
        </div>
        <div className="flex flex-none items-center gap-1.5">
          <button
            type="button"
            className="icon-btn hidden sm:inline-grid"
            title={state.settings.sound ? "Звук включён" : "Звук выключен"}
            aria-label={state.settings.sound ? "Выключить звук" : "Включить звук"}
            aria-pressed={state.settings.sound}
            onClick={() => dispatch({ type: "settings", patch: { sound: !state.settings.sound } })}
          >
            {state.settings.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            title={state.settings.theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
            aria-label={state.settings.theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
            onClick={() => dispatch({ type: "settings", patch: { theme: state.settings.theme === "dark" ? "light" : "dark" } })}
          >
            {state.settings.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Голосовой ввод (V)"
            aria-label="Голосовой ввод (V)"
            style={{ color: "var(--accent-text)", background: "color-mix(in srgb, var(--accent) 12%, transparent)" }}
            onClick={() => patch({ voiceOpen: true })}
          >
            <Mic size={16} />
          </button>
          <button
            type="button"
            className="btn btn-outline hidden !h-10 !gap-2 !px-2.5 sm:inline-flex md:!px-3"
            title="Палитра команд (Ctrl+K)"
            aria-label="Палитра команд (Ctrl+K)"
            onClick={() => patch({ paletteOpen: true, paletteMode: "all" })}
          >
            <Command size={14} />
            <span className="hidden text-[13.5px] md:inline" style={{ color: "var(--muted)" }}>Команды</span>
            <span className="hidden lg:inline-flex"><Kbd>Ctrl K</Kbd></span>
          </button>
          <button type="button" className="btn btn-accent !h-10" onClick={newTask} aria-label="Новая задача (N)" title="Новая задача (N)">
            <Plus size={14} />
            <span className="hidden sm:inline">Задача</span>
            <span className="kbd hidden !border-black/20 !bg-black/10 lg:inline-flex" style={{ color: "var(--accent-ink)" }}>N</span>
          </button>
        </div>
      </div>

      {taskSection && (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[170px] flex-1 sm:max-w-[300px]">
              <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
              <input
                className="input !h-10 !pl-8 !pr-8 text-[14px]"
                type="search"
                aria-label="Поиск по всем задачам"
                placeholder="Поиск везде: задачи, проект, тег…"
                value={state.search}
                onChange={(e) => patch({ search: e.target.value })}
              />
              {state.search && (
                <button
                  type="button"
                  className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg"
                  aria-label="Очистить поиск"
                  title="Очистить поиск"
                  onClick={() => patch({ search: "" })}
                >
                  <X size={13} style={{ color: "var(--muted)" }} />
                </button>
              )}
            </div>

            {sec.kind !== "someday" && (
              <div className="seg" role="group" aria-label="Вид задач">
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => api.setView(v.id)}
                    className="seg-btn"
                    aria-pressed={state.view === v.id}
                    title={v.label}
                    aria-label={"Вид: " + v.label}
                  >
                    {v.icon}
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="relative">
              <Flag size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: state.statusFilter ? "var(--accent-text)" : "var(--faint)" }} />
              <select
                className="input !h-10 !w-auto !pl-7 text-[13.5px]"
                value={state.statusFilter ?? ""}
                aria-label="Фильтр по статусу"
                onChange={(e) => patch({ statusFilter: (e.target.value || null) as Status | null })}
                title="Фильтр по статусу"
                style={state.statusFilter ? { borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)", color: "var(--accent-text)" } : undefined}
              >
                <option value="">Все статусы</option>
                {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
              </select>
            </div>

            <div className="relative">
              <ArrowUpDown size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
              <select
                className="input !h-10 !w-auto !pl-7 text-[13.5px]"
                value={state.sort}
                aria-label="Сортировка"
                onChange={(e) => patch({ sort: e.target.value as SortMode })}
                title="Сортировка"
              >
                <option value="smart">Умная</option>
                <option value="priority">Приоритет</option>
                <option value="due">Срок или план</option>
                <option value="created">Создана</option>
                <option value="manual">Вручную</option>
              </select>
            </div>

            <button
              type="button"
              className={`btn !h-10 !px-2.5 ${filterCount > 0 || panel ? "btn-accent" : "btn-outline"}`}
              onClick={() => setPanel((v) => !v)}
              aria-expanded={panel}
              aria-controls={panel ? "filter-panel" : undefined}
              aria-label={`Фильтры${filterCount ? `, активно: ${filterCount}` : ""}`}
              title="Приоритет, проект, тег, просрочка, без даты"
            >
              <SlidersHorizontal size={14} />
              <span className="hidden sm:inline">Фильтры</span>
              {filterCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full px-1 font-mono text-[11px] font-bold" style={{ background: "var(--accent)", color: "var(--accent-ink)" }}>
                  {filterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="icon-btn !h-10 !w-10"
              title={state.showDone ? "Скрыть выполненные" : "Показать выполненные"}
              aria-label={state.showDone ? "Скрыть выполненные" : "Показать выполненные"}
              aria-pressed={!state.showDone}
              style={state.showDone ? undefined : { color: "var(--accent-text)" }}
              onClick={() => patch({ showDone: !state.showDone })}
            >
              {state.showDone ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>
          </div>

          {panel && (
            <div
              id="filter-panel"
              className="glass-soft anim-rise mt-2 flex flex-wrap items-center gap-2 rounded-2xl p-2.5"
              role="region"
              aria-label="Дополнительные фильтры"
            >
              <select
                className="input !h-9 !w-auto text-[13px]"
                value={state.priorityFilter ?? ""}
                aria-label="Фильтр по приоритету"
                title="Фильтр по приоритету"
                onChange={(e) => patch({ priorityFilter: e.target.value ? (Number(e.target.value) as Priority) : null })}
              >
                <option value="">Любой приоритет</option>
                {([1, 2, 3, 4] as Priority[]).map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
              </select>
              <select
                className="input !h-9 !w-auto text-[13px]"
                value={state.projectFilter ?? ""}
                aria-label="Фильтр по проекту"
                title="Фильтр по проекту"
                onChange={(e) => patch({ projectFilter: e.target.value || null })}
              >
                <option value="">Все проекты</option>
                <option value="none">Без проекта</option>
                {state.projects.filter((p) => !p.archived).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select
                className="input !h-9 !w-auto text-[13px]"
                value={state.tagFilter ?? ""}
                aria-label="Фильтр по тегу"
                title="Фильтр по тегу"
                onChange={(e) => patch({ tagFilter: e.target.value || null })}
              >
                <option value="">Все теги</option>
                {tags.map((t) => <option key={t} value={t}>#{t}</option>)}
              </select>
              <button
                type="button"
                className={`btn !h-9 !text-[13px] ${state.overdueOnly ? "btn-accent" : "btn-outline"}`}
                aria-pressed={state.overdueOnly}
                onClick={() => patch({ overdueOnly: !state.overdueOnly })}
              >
                <Flag size={12} />Просроченные
              </button>
              <button
                type="button"
                className={`btn !h-9 !text-[13px] ${state.noDateOnly ? "btn-accent" : "btn-outline"}`}
                aria-pressed={state.noDateOnly}
                onClick={() => patch({ noDateOnly: !state.noDateOnly })}
              >
                <CalendarX size={12} />Без даты
              </button>
              {filterCount > 0 && (
                <>
                  <button type="button" className="btn btn-ghost !h-9 !text-[13px]" onClick={clearFilters}>
                    <X size={12} />Сбросить
                  </button>
                  {saveName === null ? (
                    <button type="button" className="btn btn-outline !h-9 !text-[13px]" onClick={() => setSaveName("")}>
                      <Bookmark size={12} />Сохранить как список
                    </button>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <input
                        autoFocus
                        className="input !h-9 !w-[160px] text-[13px]"
                        placeholder="Название списка…"
                        aria-label="Название умного списка"
                        value={saveName}
                        onChange={(e) => setSaveName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveFilter();
                          if (e.key === "Escape") setSaveName(null);
                        }}
                      />
                      <button type="button" className="btn btn-accent !h-9 !text-[13px]" onClick={saveFilter}>Сохранить</button>
                      <button type="button" className="icon-btn !h-9 !w-9" aria-label="Отменить сохранение" onClick={() => setSaveName(null)}><X size={13} /></button>
                    </span>
                  )}
                </>
              )}
            </div>
          )}

          {state.savedFilters.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Сохранённые фильтры">
              <span className="label mr-1 flex items-center gap-1"><Bookmark size={11} />Списки</span>
              {state.savedFilters.map((f) => (
                <span key={f.id} className="chip inline-flex items-center gap-0.5" style={{ background: "var(--bg-3)", color: "var(--text)" }}>
                  <button type="button" className="rounded-md px-1 text-left hover:underline" title="Открыть сохранённый фильтр" onClick={() => applyFilter(f)}>
                    {f.name}
                  </button>
                  <button
                    type="button"
                    className="grid h-5 w-5 place-items-center rounded-full opacity-70 hover:opacity-100"
                    aria-label={`Удалить список ${f.name}`}
                    title="Удалить список"
                    onClick={() => dispatch({ type: "savedFilter/delete", id: f.id })}
                  >
                    <Trash2 size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {state.search.trim() && (
            <div className="mt-1.5 text-[12px]" style={{ color: "var(--muted)" }} aria-live="polite">
              Глобальный поиск по всем задачам и разделам: «{state.search.trim()}»
            </div>
          )}
        </>
      )}
    </header>
  );
}
