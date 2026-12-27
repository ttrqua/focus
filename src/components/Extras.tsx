import { useState } from "react";
import { AlertTriangle, Check, Trash2, X, Briefcase, Home, Heart, BookOpen, Folder } from "lucide-react";
import { useStore } from "../store";
import { Modal, CloseBtn } from "./ui";

export type MoveOption = { days: number | null; label: string };

export const MOVES: MoveOption[] = [
  { days: 0, label: "Сегодня" },
  { days: 1, label: "Завтра" },
  { days: 7, label: "Через неделю" },
  { days: null, label: "Без срока" },
];
const COLORS = ["#3b6ef6", "#15915f", "#dc3545", "#8b5cf6", "#c2700a", "#0891b2", "#db2777", "#6b7590"];
const ICONS = { folder: Folder, briefcase: Briefcase, home: Home, heart: Heart, book: BookOpen };

export function BulkBar() {
  const { state, dispatch, api } = useStore();
  const ids = state.selection;
  if (!ids.length) return null;
  return (
    <div role="toolbar" aria-label="Действия с выбранными" className="card fixed bottom-4 left-1/2 z-[50] flex w-max max-w-[95vw] -translate-x-1/2 flex-wrap items-center gap-2 p-3" style={{ boxShadow: "var(--shadow)" }}>
      <b className="text-[14px]">Выбрано: {ids.length}</b>
      <button className="btn btn-accent" onClick={() => dispatch({ type: "tasks/done", ids })}><Check size={15} />Готово</button>
      {MOVES.map((m) => <button key={String(m.days)} className="btn btn-outline" onClick={() => dispatch({ type: "tasks/move", ids, days: m.days })}>{m.label}</button>)}
      <select className="input !w-[160px]" value="" aria-label="Переместить в проект"
        onChange={(e) => dispatch({ type: "tasks/patch", ids, patch: { projectId: e.target.value === "none" ? null : e.target.value } })}>
        <option value="" disabled>В проект…</option>
        <option value="none">Без проекта</option>
        {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button className="btn btn-danger" onClick={() => { api.deleteTasks(ids); dispatch({ type: "ui", patch: { selection: [] } }); }}><Trash2 size={15} />Удалить</button>
      <button className="icon-btn" aria-label="Снять выделение" onClick={() => dispatch({ type: "ui", patch: { selection: [] } })}><X size={16} /></button>
    </div>
  );
}

/** Переименование и оформление проекта или тега. */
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
  const close = () => dispatch({ type: "ui", patch: { editor: null } });
  const save = () => {
    const clean = name.trim();
    if (!clean) return;
    if (target.kind === "project") dispatch({ type: "project/update", id: target.id, patch: { name: clean, color, icon } });
    else {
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
  return (
    <Modal open onClose={close} width={420}>
      <div className="space-y-4 p-5">
        <div className="flex items-center"><h2 className="flex-1 text-[17px] font-extrabold">{target.kind === "project" ? "Проект" : "Тег"}</h2><CloseBtn onClick={close} /></div>
        <input autoFocus className="input" aria-label="Название" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") save(); }} />
        {target.kind === "project" && (
          <>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => <button key={c} aria-label={"Цвет " + c} className="h-8 w-8 rounded-full" style={{ background: c, outline: color === c ? "3px solid var(--text)" : "none", outlineOffset: 2 }} onClick={() => setColor(c)} />)}
            </div>
            <div className="flex gap-2">
              {Object.entries(ICONS).map(([id, Icon]) => <button key={id} aria-label={"Значок " + id} className="icon-btn" style={icon === id ? { background: "var(--bg-3)", color } : undefined} onClick={() => setIcon(id)}><Icon size={18} /></button>)}
            </div>
          </>
        )}
        <div className="flex gap-2">
          <button className="btn btn-danger" onClick={remove}><Trash2 size={15} />Удалить</button>
          <span className="flex-1" />
          <button className="btn btn-accent" onClick={save}>Сохранить</button>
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
        ? <button className="btn btn-accent" onClick={() => api.createBackup(false, true)}>Скачать копию</button>
        : <button className="btn btn-accent" onClick={() => void api.folderAction("unlock")}>Разрешить</button>}
    </div>
  );
}