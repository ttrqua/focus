import { useState } from "react";
import { AlertTriangle, Check, Trash2, X, Briefcase, Home, Heart, BookOpen, Folder, CalendarClock, ArrowUp, ArrowDown } from "lucide-react";
import type { Priority, Status } from "../types";
import { PRIORITY_META, STATUS_META, STATUS_ORDER } from "../types";
import { useStore } from "../store";
import { startOfDay, addDays, endOfDay } from "../utils/date";
import { Modal, CloseBtn, Toggle } from "./ui";

export type MoveOption = { days: number | null; label: string };

export const MOVES: MoveOption[] = [
  { days: 0, label: "Сегодня" },
  { days: 1, label: "Завтра" },
  { days: 7, label: "Через неделю" },
  { days: null, label: "Без срока" },
];
const COLORS = ["#2f62e8", "#15915f", "#d9480f", "#7c3aed", "#b45309", "#0891b2", "#be185d", "#64748b"];
const ICONS = { folder: Folder, briefcase: Briefcase, home: Home, heart: Heart, book: BookOpen };
const toLocalDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const parseLocalDate = (v: string) => {
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

export function BulkBar() {
  const { state, dispatch, api } = useStore();
  const ids = state.selection;
  const [tag, setTag] = useState("");
  const [removeTag, setRemoveTag] = useState("");
  if (!ids.length) return null;

  const selectedTasks = state.tasks.filter((t) => ids.includes(t.id));
  const tagsAmong = [...new Set(selectedTasks.flatMap((t) => t.tags))].sort();
  const today = startOfDay(Date.now());

  return (
    <div
      role="toolbar"
      aria-label="Действия с выбранными"
      className="glass-sheet anim-rise fixed bottom-4 left-1/2 z-[50] flex w-max max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 p-3"
    >
      <b className="px-1 text-[14px]">Выбрано: {ids.length}</b>
      <button type="button" className="btn btn-accent !h-9 !text-[13px]" onClick={() => dispatch({ type: "tasks/done", ids })}>
        <Check size={14} />Готово
      </button>
      <select
        className="input !h-9 !w-auto text-[13px]"
        value=""
        aria-label="Массово сменить статус"
        title="Сменить статус"
        onChange={(e) => {
          if (e.target.value) dispatch({ type: "tasks/status", ids, status: e.target.value as Status });
        }}
      >
        <option value="">Статус…</option>
        {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
      </select>
      <select
        className="input !h-9 !w-auto text-[13px]"
        value=""
        aria-label="Массово сменить приоритет"
        title="Сменить приоритет"
        onChange={(e) => {
          if (e.target.value) dispatch({ type: "tasks/patch", ids, patch: { priority: Number(e.target.value) as Priority } });
        }}
      >
        <option value="">Приоритет…</option>
        {([1, 2, 3, 4] as Priority[]).map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
      </select>
      <select
        className="input !h-9 !w-auto text-[13px]"
        value=""
        aria-label="Массово перенести"
        title="Перенести"
        onChange={(e) => {
          const v = e.target.value;
          if (v === "today") dispatch({ type: "tasks/move", ids, days: 0 });
          else if (v === "tomorrow") dispatch({ type: "tasks/move", ids, days: 1 });
          else if (v === "week") dispatch({ type: "tasks/move", ids, days: 7 });
          else if (v === "none") dispatch({ type: "tasks/move", ids, days: null });
        }}
      >
        <option value="">Перенести…</option>
        <option value="today">Сегодня</option>
        <option value="tomorrow">Завтра</option>
        <option value="week">Через неделю</option>
        <option value="none">Без срока</option>
      </select>
      <select
        className="input !h-9 !w-auto text-[13px]"
        value=""
        aria-label="Массово запланировать на день"
        title="Поставить в план"
        onChange={(e) => {
          const v = e.target.value;
          if (v === "today") dispatch({ type: "task/plan", ids, planDate: today });
          else if (v === "tomorrow") dispatch({ type: "task/plan", ids, planDate: addDays(today, 1) });
          else if (v === "none") dispatch({ type: "task/plan", ids, planDate: null });
        }}
      >
        <option value="">В план…</option>
        <option value="today">На сегодня</option>
        <option value="tomorrow">На завтра</option>
        <option value="none">Убрать из плана</option>
      </select>
      <select
        className="input !h-9 !w-[150px] text-[13px]"
        value=""
        aria-label="Массово переместить в проект"
        title="Переместить в проект"
        onChange={(e) => {
          if (e.target.value) dispatch({ type: "tasks/patch", ids, patch: { projectId: e.target.value === "none" ? null : e.target.value } });
        }}
      >
        <option value="" disabled>В проект…</option>
        <option value="none">Без проекта</option>
        {state.projects.filter((p) => !p.archived).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <input
        className="input !h-9 !w-[110px] text-[13px]"
        placeholder="+ тег ⏎"
        aria-label="Добавить тег выбранным"
        value={tag}
        onChange={(e) => setTag(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && tag.trim()) {
            e.preventDefault();
            dispatch({ type: "tasks/tags", ids, add: tag.trim() });
            setTag("");
          }
        }}
      />
      {tagsAmong.length > 0 && (
        <select
          className="input !h-9 !w-auto text-[13px]"
          value={removeTag}
          aria-label="Снять тег с выбранных"
          title="Снять тег"
          onChange={(e) => {
            setRemoveTag(e.target.value);
            if (e.target.value) {
              dispatch({ type: "tasks/tags", ids, remove: e.target.value });
              setRemoveTag("");
            }
          }}
        >
          <option value="">Снять тег…</option>
          {tagsAmong.map((t) => <option key={t} value={t}>#{t}</option>)}
        </select>
      )}
      <select
        className="input !h-9 !w-auto text-[13px]"
        value=""
        aria-label="Массово поставить напоминание"
        title="Напоминание"
        onChange={(e) => {
          const v = e.target.value;
          if (v === "15") dispatch({ type: "tasks/patch", ids, patch: { reminderAt: Date.now() + 15 * 60_000, reminderMin: null } });
          else if (v === "60") dispatch({ type: "tasks/patch", ids, patch: { reminderAt: Date.now() + 60 * 60_000, reminderMin: null } });
          else if (v === "none") dispatch({ type: "tasks/patch", ids, patch: { reminderAt: null, reminderRepeatMin: null } });
        }}
      >
        <option value="">Напомнить…</option>
        <option value="15">Через 15 минут</option>
        <option value="60">Через час</option>
        <option value="none">Убрать напоминание</option>
      </select>
      <button type="button" className="btn btn-danger !h-9 !text-[13px]" onClick={() => { api.deleteTasks(ids); dispatch({ type: "ui", patch: { selection: [] } }); }}>
        <Trash2 size={14} />Удалить
      </button>
      <button type="button" className="icon-btn !h-9 !w-9" aria-label="Снять выделение" title="Снять выделение" onClick={() => dispatch({ type: "ui", patch: { selection: [] } })}>
        <X size={16} />
      </button>
    </div>
  );
}

/** Переименование, оформление, цель и срок проекта; переименование тега. */
export function Editor() {
  const { state } = useStore();
  const target = state.editor;
  if (!target) return null;
  return <EditorForm key={target.kind === "project" ? target.id : target.name} />;
}

function EditorForm() {
  const { state, dispatch } = useStore();
  const target = state.editor!;
  const project = target.kind === "project" ? state.projects.find((p) => p.id === target.id) : undefined;
  const [name, setName] = useState(target.kind === "tag" ? target.name : project?.name ?? "");
  const [color, setColor] = useState(project?.color ?? COLORS[0]);
  const [icon, setIcon] = useState(project?.icon ?? "folder");
  const [description, setDescription] = useState(project?.description ?? "");
  const [goal, setGoal] = useState(project?.goal ?? "");
  const [deadline, setDeadline] = useState(project?.deadline ? toLocalDate(project.deadline) : "");
  const [archived, setArchived] = useState(!!project?.archived);
  const close = () => dispatch({ type: "ui", patch: { editor: null } });

  const save = () => {
    const clean = name.trim();
    if (!clean) return;
    if (target.kind === "project") {
      dispatch({
        type: "project/update",
        id: target.id,
        patch: {
          name: clean,
          color,
          icon,
          description: description.trim(),
          goal: goal.trim(),
          deadline: deadline ? endOfDay(parseLocalDate(deadline)) : null,
          archived,
        },
      });
    } else {
      const tag = clean.replace(/^#/, "").toLowerCase().replace(/\s+/g, "-");
      if (tag !== target.name) dispatch({ type: "tag/rename", from: target.name, to: tag });
    }
    close();
  };
  const remove = () => {
    if (target.kind === "project") dispatch({ type: "project/delete", id: target.id });
    else dispatch({ type: "tag/rename", from: target.name, to: null });
    close();
  };
  const ordered = state.projects.slice().sort((x, y) => (x.order ?? 1e12) - (y.order ?? 1e12));
  const pos = project ? ordered.findIndex((p) => p.id === project.id) : -1;
  const move = (dir: -1 | 1) => {
    if (project) dispatch({ type: "project/move", id: project.id, dir });
  };

  return (
    <Modal open onClose={close} width={460} label={target.kind === "project" ? "Проект" : "Тег"}>
      <div className="space-y-3 overflow-y-auto p-5">
        <div className="flex items-center">
          <h2 className="flex-1 text-[17px] font-extrabold">{target.kind === "project" ? "Проект" : "Тег"}</h2>
          <CloseBtn onClick={close} />
        </div>
        <input
          autoFocus
          className="input"
          aria-label="Название"
          placeholder="Название"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") save(); }}
        />
        {target.kind === "project" && (
          <>
            <div>
              <label className="label mb-1 block" htmlFor="ed-goal">Цель проекта</label>
              <input id="ed-goal" className="input" placeholder="Например: запустить сайт к марту" value={goal} onChange={(e) => setGoal(e.target.value)} />
            </div>
            <div>
              <label className="label mb-1 block" htmlFor="ed-desc">Описание</label>
              <textarea id="ed-desc" className="input min-h-[64px]" placeholder="Зачем этот проект и что в нём важно…" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 items-end gap-3">
              <div>
                <label className="label mb-1 block" htmlFor="ed-deadline">Срок проекта</label>
                <input id="ed-deadline" type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <div className="flex items-center gap-3 pb-1">
                <Toggle checked={archived} onChange={setArchived} label="В архиве" />
                <span className="text-[13.5px]">В архиве</span>
                {project && (
                  <span className="ml-auto flex gap-1">
                    <button type="button" className="icon-btn !h-8 !w-8 border" style={{ borderColor: "var(--line)" }} disabled={pos <= 0} aria-label="Выше в списке" title="Выше в списке" onClick={() => move(-1)}><ArrowUp size={13} /></button>
                    <button type="button" className="icon-btn !h-8 !w-8 border" style={{ borderColor: "var(--line)" }} disabled={pos < 0 || pos >= ordered.length - 1} aria-label="Ниже в списке" title="Ниже в списке" onClick={() => move(1)}><ArrowDown size={13} /></button>
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="label mb-1.5">Цвет</div>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={"Цвет " + c}
                    aria-pressed={color === c}
                    className="h-8 w-8 rounded-full"
                    style={{ background: c, outline: color === c ? "3px solid var(--text)" : "none", outlineOffset: 2 }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="label mb-1.5">Значок</div>
              <div className="flex gap-2">
                {Object.entries(ICONS).map(([id, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={"Значок " + id}
                    aria-pressed={icon === id}
                    className="icon-btn border"
                    style={icon === id ? { background: "var(--bg-3)", color: "var(--text)", borderColor: "var(--line-2)" } : { borderColor: "var(--line)" }}
                    onClick={() => setIcon(id)}
                  >
                    <Icon size={18} />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        <div className="flex gap-2 pt-1">
          <button type="button" className="btn btn-danger" onClick={remove}><Trash2 size={15} />Удалить</button>
          <span className="flex-1" />
          <button type="button" className="btn btn-accent" onClick={save}>Сохранить</button>
        </div>
      </div>
    </Modal>
  );
}

/** Важные проблемы с сохранностью данных — видны всегда. */
export function Alerts() {
  const { state, api } = useStore();
  const locked = state.folder.status === "locked";
  if (!state.saveError && !locked) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 px-5 py-2 text-[14px] font-bold" style={{ background: "color-mix(in srgb, var(--warn) 14%, var(--bg-2))" }}>
      <AlertTriangle size={17} style={{ color: "var(--warn)" }} />
      <span className="flex-1">{state.saveError ? "Изменения не сохраняются: хранилище переполнено или недоступно." : `Копии в папку «${state.folder.name}» приостановлены: нужно разрешить доступ.`}</span>
      {state.saveError
        ? <button type="button" className="btn btn-accent" onClick={() => api.createBackup(false, true)}><CalendarClock size={14} />Скачать копию</button>
        : <button type="button" className="btn btn-accent" onClick={() => void api.folderAction("unlock")}>Разрешить</button>}
    </div>
  );
}
