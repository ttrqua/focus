import React, { useMemo } from "react";
import { Menu, Search, Mic, Sun, Moon, Volume2, VolumeX, Plus, List, SquareKanban, CalendarDays, GanttChart, Eye, EyeOff, ArrowUpDown, Command, Filter } from "lucide-react";
import { useStore } from "../store";
import type { SortMode, Status, ViewMode } from "../types";
import { STATUS_META, STATUS_ORDER } from "../types";
import { Kbd } from "./ui";

const VIEWS: { id: ViewMode; icon: React.ReactNode; label: string }[] = [
  { id: "list", icon: <List size={14} />, label: "Список" },
  { id: "kanban", icon: <SquareKanban size={14} />, label: "Доска" },
  { id: "calendar", icon: <CalendarDays size={14} />, label: "Календарь" },
  { id: "timeline", icon: <GanttChart size={14} />, label: "Таймлайн" },
];

export function isTaskSection(kind: string): boolean {
  return ["today", "all", "upcoming", "archive", "project", "tag"].includes(kind);
}

export default function TopBar() {
  const { state, dispatch, api } = useStore();
  const sec = state.section;

  const title = useMemo(() => {
    switch (sec.kind) {
      case "today": return "Сегодня";
      case "all": return "Все задачи";
      case "upcoming": return "План";
      case "archive": return "Архив";
      case "analytics": return "Аналитика";
      case "settings": return "Настройки";
      case "architecture": return "Архитектура";
      case "project": return state.projects.find((p) => p.id === sec.id)?.name ?? "Проект";
      case "tag": return "#" + sec.name;
    }
  }, [sec, state.projects]);

  const subtitle = useMemo(() => {
    switch (sec.kind) {
      case "today": return "Дела на сегодня и просроченные · " + new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
      case "upcoming": return "Всё, что запланировано на следующие дни";
      case "all": return "Все ваши задачи в одном месте";
      case "archive": return "Выполненные и отложенные в архив";
      case "project": return "Задачи этого проекта";
      case "tag": return "Задачи с этим тегом";
      case "analytics": return "Ваш прогресс и достижения";
      case "settings": return "Оформление, таймер, голос и ваши данные";
      case "architecture": return "Справка для разработчика: проект версии на Rust";
    }
  }, [sec]);

  const taskSection = isTaskSection(sec.kind);
  const newTask = () => dispatch({ type: "ui", patch: { selectedTaskId: "new", capture: null } });

  return (
    <header className="relative z-30 flex-none border-b px-4 pb-3 pt-4 lg:px-7" style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 82%, transparent)", backdropFilter: "blur(10px)" }}>
      <div className="flex items-center gap-3">
        <button className="icon-btn lg:hidden" onClick={() => dispatch({ type: "ui", patch: { sidebarOpen: true } })} aria-label="Меню"><Menu size={18} /></button>
        <div className="min-w-0">
          <h1 className="font-display truncate text-[19px] font-bold leading-tight lg:text-[22px]">{title}</h1>
          {subtitle && <div className="mt-0.5 truncate text-[13px]" style={{ color: "var(--muted)" }}>{subtitle}</div>}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            className="icon-btn hidden sm:inline-grid"
            title={state.settings.sound ? "Звук включён" : "Звук выключен"}
            onClick={() => dispatch({ type: "settings", patch: { sound: !state.settings.sound } })}
          >
            {state.settings.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            className="icon-btn"
            title="Светлая или тёмная тема"
            onClick={() => dispatch({ type: "settings", patch: { theme: state.settings.theme === "dark" ? "light" : "dark" } })}
          >
            {state.settings.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            className="icon-btn"
            title="Голосовой ввод (V)"
            style={{ color: "var(--accent-text)", background: "color-mix(in srgb, var(--accent) 12%, transparent)" }}
            onClick={() => dispatch({ type: "ui", patch: { voiceOpen: true } })}
          >
            <Mic size={16} />
          </button>
          <button className="btn btn-outline hidden !h-10 gap-2 md:inline-flex" onClick={() => dispatch({ type: "ui", patch: { paletteOpen: true, paletteMode: "all" } })}>
            <Command size={13} />
            <span className="text-[13.5px]" style={{ color: "var(--muted)" }}>Команды</span>
            <Kbd>Ctrl K</Kbd>
          </button>
          <button className="btn btn-accent !h-10" onClick={newTask}>
            <Plus size={14} />
            <span className="hidden sm:inline">Задача</span>
            <span className="kbd hidden !border-black/20 !bg-black/10 sm:inline" style={{ color: "var(--accent-ink)" }}>N</span>
          </button>
        </div>
      </div>

      {taskSection && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[160px] flex-1 sm:max-w-[260px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
            <input
              className="input !h-10 !pl-8 text-[14px]"
              placeholder="Поиск по задачам…"
              value={state.search}
              onChange={(e) => dispatch({ type: "ui", patch: { search: e.target.value } })}
            />
          </div>
          <div className="flex rounded-[10px] border p-[3px]" style={{ borderColor: "var(--line)", background: "var(--bg-2)" }}>
            {VIEWS.filter((v) => state.settings.extraViews || v.id === "list" || v.id === "calendar").map((v) => (
              <button
                key={v.id}
                onClick={() => api.setView(v.id)}
                className="flex h-[32px] items-center gap-1.5 rounded-[7px] px-2.5 text-[13px] font-semibold transition-all"
                style={(state.view === v.id || (v.id === "list" && !state.settings.extraViews && state.view !== "calendar")) ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                title={v.label}
              >
                {v.icon}
                <span>{v.label}</span>
              </button>
            ))}
          </div>
          <div className="relative">
            <Filter size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: state.statusFilter ? "var(--accent-text)" : "var(--faint)" }} />
            <select
              className="input !h-10 !pl-7 text-[13.5px]"
              value={state.statusFilter ?? ""}
              onChange={(e) => dispatch({ type: "ui", patch: { statusFilter: (e.target.value || null) as Status | null } })}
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
              className="input !h-10 !pl-7 text-[13.5px]"
              value={state.sort}
              onChange={(e) => dispatch({ type: "ui", patch: { sort: e.target.value as SortMode } })}
              title="Сортировка"
            >
              <option value="smart">Умная</option>
              <option value="priority">Приоритет</option>
              <option value="due">Дедлайн</option>
              <option value="created">Создана</option>
              <option value="manual">Вручную</option>
            </select>
          </div>
          <button
            className="icon-btn !h-10 !w-10"
            title={state.showDone ? "Скрыть выполненные" : "Показать выполненные"}
            style={!state.showDone ? { color: "var(--accent-text)" } : undefined}
            onClick={() => dispatch({ type: "ui", patch: { showDone: !state.showDone } })}
          >
            {state.showDone ? <Eye size={15} /> : <EyeOff size={15} />}
          </button>
        </div>
      )}
    </header>
  );
}