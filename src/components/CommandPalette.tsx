import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CalendarCheck, Layers, CalendarDays, BarChart3, Settings, Code2, Plus, Flame, Play, Pause, Trash2, Download, Moon, Sun, DatabaseBackup, Mic, ArrowRight, Flag, LayoutDashboard, Inbox, FileText } from "lucide-react";
import { useStore } from "../store";
import { fuzzyScore } from "../parser";
import { Modal, Kbd, PriorityFlag } from "./ui";
import { download, toJSON, toCSV, toMarkdown } from "../utils/io";
import { PRIORITY_META } from "../types";

interface Cmd { id: string; label: string; hint: string; icon: React.ReactNode; run: () => void }

export default function CommandPalette() {
  const { state, dispatch, api } = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const open = state.paletteOpen;

  useEffect(() => { if (open) { setQ(""); setSel(0); } }, [open]);

  const close = () => dispatch({ type: "ui", patch: { paletteOpen: false } });

  const cmds = useMemo<Cmd[]>(() => {
    const c: Cmd[] = [
      { id: "overview", label: "Открыть обзор: план, разбор и загрузка дня", hint: "перейти", icon: <LayoutDashboard size={14} />, run: () => api.navigate({ kind: "overview" }) },
      { id: "today", label: "Показать на сегодня", hint: "перейти", icon: <CalendarCheck size={14} />, run: () => api.navigate({ kind: "today" }) },
      { id: "all", label: "Показать все задачи", hint: "перейти", icon: <Layers size={14} />, run: () => api.navigate({ kind: "all" }) },
      { id: "upcoming", label: "Показать план", hint: "перейти", icon: <CalendarDays size={14} />, run: () => api.navigate({ kind: "upcoming" }) },
      { id: "someday", label: "Показать «Когда-нибудь» (бэклог)", hint: "перейти", icon: <Inbox size={14} />, run: () => api.navigate({ kind: "someday" }) },
      { id: "notes", label: "Открыть заметки", hint: "перейти", icon: <FileText size={14} />, run: () => api.navigate({ kind: "notes" }) },
      { id: "analytics", label: "Открыть аналитику", hint: "перейти", icon: <BarChart3 size={14} />, run: () => api.navigate({ kind: "analytics" }) },
      { id: "settings", label: "Открыть настройки", hint: "перейти", icon: <Settings size={14} />, run: () => api.navigate({ kind: "settings" }) },
      { id: "arch", label: "Архитектура версии на Rust", hint: "документация", icon: <Code2 size={14} />, run: () => api.navigate({ kind: "architecture" }) },
      { id: "new", label: "Новая задача", hint: "N", icon: <Plus size={14} />, run: () => dispatch({ type: "ui", patch: { selectedTaskId: "new" } }) },
      { id: "voice", label: "Голосовой ввод", hint: "V", icon: <Mic size={14} />, run: () => dispatch({ type: "ui", patch: { voiceOpen: true } }) },
      { id: "focus", label: "Включить фокус", hint: "pomodoro overlay", icon: <Flame size={14} />, run: () => api.runCommand({ type: "focus_on" }) },
      { id: "pomo", label: state.pomo.running ? "Пауза помодоро" : "Старт помодоро", hint: `${state.settings.focusMin}/${state.settings.breakMin}`, icon: state.pomo.running ? <Pause size={14} /> : <Play size={14} />, run: () => dispatch({ type: "pomo", op: state.pomo.running ? "pause" : "start" }) },
      { id: "next", label: "Следующая задача", hint: "взять в работу", icon: <ArrowRight size={14} />, run: () => api.runCommand({ type: "next_task" }) },
      { id: "del-done", label: "Удалить выполненные", hint: "soft delete + undo", icon: <Trash2 size={14} />, run: () => api.runCommand({ type: "delete_done" }) },
      { id: "backup", label: "Создать резервную копию", hint: "скачать файл", icon: <DatabaseBackup size={14} />, run: () => api.createBackup(false, true) },
      { id: "exp-json", label: "Экспорт JSON", hint: "все данные", icon: <Download size={14} />, run: () => { download("fokus-export.json", toJSON(state), "application/json"); api.toast("Экспорт JSON готов", "ok"); } },
      { id: "exp-csv", label: "Экспорт CSV", hint: "задачи", icon: <Download size={14} />, run: () => { download("fokus-tasks.csv", toCSV(state.tasks, state.projects), "text/csv"); api.toast("Экспорт CSV готов", "ok"); } },
      { id: "exp-md", label: "Экспорт Markdown", hint: "чек-лист", icon: <Download size={14} />, run: () => { download("fokus-tasks.md", toMarkdown(state.tasks, state.projects), "text/markdown"); api.toast("Экспорт Markdown готов", "ok"); } },
      { id: "theme", label: state.settings.theme === "dark" ? "Светлая тема" : "Тёмная тема", hint: "переключить", icon: state.settings.theme === "dark" ? <Sun size={14} /> : <Moon size={14} />, run: () => dispatch({ type: "settings", patch: { theme: state.settings.theme === "dark" ? "light" : "dark" } }) },
    ];
    return c;
  }, [state, api, dispatch]);

  const cmdResults = useMemo(() => {
    const pool = cmds.map((c) => ({ c, score: fuzzyScore(q, c.label + " " + c.hint) }));
    return pool.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.c).slice(0, q.trim() ? 9 : 30);
  }, [q, cmds]);

  const taskResults = useMemo(() => {
    if (state.paletteMode === "commands" || !q.trim()) return [];
    return state.tasks
      .filter((t) => !t.deletedAt)
      .map((t) => ({ t, score: fuzzyScore(q, t.title + " " + t.tags.join(" ")) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.t);
  }, [q, state.tasks, state.paletteMode]);

  const noteResults = useMemo(() => {
    if (state.paletteMode === "commands" || !q.trim()) return [];
    return state.notes
      .filter((n) => !n.deletedAt)
      .map((n) => ({
        n,
        score: fuzzyScore(q, [n.title, n.context ?? "", ...(n.tags ?? []), n.content].join(" ")),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.n);
  }, [q, state.notes, state.paletteMode]);

  const total = cmdResults.length + taskResults.length + noteResults.length;

  const runIdx = (i: number) => {
    if (i < cmdResults.length) { cmdResults[i].run(); }
    else if (i < cmdResults.length + taskResults.length) {
      const t = taskResults[i - cmdResults.length];
      if (t) dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
    } else {
      const n = noteResults[i - cmdResults.length - taskResults.length];
      if (n) {
        api.navigate({ kind: "notes" });
        dispatch({ type: "ui", patch: { selectedNoteId: n.id } });
      }
    }
    close();
  };

  return (
    <Modal open={open} onClose={close} width={600} top label="Палитра команд">
      <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: "var(--line)" }}>
        <Search size={16} style={{ color: "var(--accent-text)" }} />
        <input
          autoFocus
          className="flex-1 bg-transparent text-[14px] outline-none"
          placeholder={state.paletteMode === "commands" ? "Команда…" : "Команда, задача или заметка…"}
          aria-label="Поиск команд, задач и заметок"
          value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (s + 1) % Math.max(1, total)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (s - 1 + Math.max(1, total)) % Math.max(1, total)); }
            if (e.key === "Enter" && total > 0) runIdx(Math.min(sel, total - 1));
          }}
        />
        <Kbd>esc</Kbd>
      </div>
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-2">
        {cmdResults.length > 0 && <div className="px-2 pb-1 pt-1 label">Команды</div>}
        {cmdResults.map((c, i) => (
          <button key={c.id}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14.5px] transition-colors"
            style={sel === i ? { background: "color-mix(in srgb, var(--accent) 12%, transparent)" } : undefined}
            onMouseEnter={() => setSel(i)}
            onClick={() => runIdx(i)}
          >
            <span style={{ color: sel === i ? "var(--accent-text)" : "var(--muted)" }}>{c.icon}</span>
            <span className="flex-1">{c.label}</span>
            <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{c.hint}</span>
          </button>
        ))}
        {taskResults.length > 0 && <div className="px-2 pb-1 pt-2 label">Задачи</div>}
        {taskResults.map((t, i) => {
          const idx = cmdResults.length + i;
          return (
            <button key={t.id}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14.5px]"
              style={sel === idx ? { background: "color-mix(in srgb, var(--accent) 12%, transparent)" } : undefined}
              onMouseEnter={() => setSel(idx)}
              onClick={() => runIdx(idx)}
            >
              <PriorityFlag p={t.priority} />
              <span className="flex-1 truncate" style={{ textDecoration: t.status === "done" ? "line-through" : "none", color: t.status === "done" ? "var(--faint)" : "var(--text)" }}>{t.title}</span>
              <span className="font-mono text-[12px]" style={{ color: PRIORITY_META[t.priority].color }}>P{t.priority}</span>
            </button>
          );
        })}
        {noteResults.length > 0 && <div className="px-2 pb-1 pt-2 label">Заметки</div>}
        {noteResults.map((n, i) => {
          const idx = cmdResults.length + taskResults.length + i;
          return (
            <button key={n.id}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14.5px]"
              style={sel === idx ? { background: "color-mix(in srgb, var(--accent) 12%, transparent)" } : undefined}
              onMouseEnter={() => setSel(idx)}
              onClick={() => runIdx(idx)}
            >
              <FileText size={14} style={{ color: "var(--accent-text)" }} />
              <span className="flex-1 truncate">{n.title || "Без названия"}</span>
              {n.context && <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>@{n.context}</span>}
            </button>
          );
        })}
        {total === 0 && <div className="px-3 py-8 text-center text-[14px]" style={{ color: "var(--muted)" }}>Ничего не найдено по «{q}»</div>}
      </div>
      <div className="flex items-center gap-3 border-t px-4 py-2 text-[12px]" style={{ borderColor: "var(--line)", color: "var(--faint)" }}>
        <span className="flex items-center gap-1"><Kbd>↑↓</Kbd> навигация</span>
        <span className="flex items-center gap-1"><Kbd>⏎</Kbd> выбрать</span>
        <span className="ml-auto flex items-center gap-1"><Flag size={10} />быстрые действия</span>
      </div>
    </Modal>
  );
}