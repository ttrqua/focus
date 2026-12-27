import React, { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, X, Archive, ArchiveRestore, Play, Square, Timer, CornerDownLeft, CalendarClock, Repeat } from "lucide-react";
import type { Priority, Recurrence, Subtask, Task } from "../types";
import { PRIORITY_META, STATUS_META, STATUS_ORDER, uid } from "../types";
import { useStore, isTracking } from "../store";
import { fmtDur, fmtDateFull, fmtTime, atTime, startOfDay } from "../utils/date";
import { Toggle } from "./ui";

const toLocalDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const toLocalTime = (ms: number) => `${String(new Date(ms).getHours()).padStart(2, "0")}:${String(new Date(ms).getMinutes()).padStart(2, "0")}`;

function editSubs(subs: Subtask[], id: string, fn: (s: Subtask) => Subtask | null): Subtask[] {
  const out: Subtask[] = [];
  for (const s of subs) {
    if (s.id === id) {
      const r = fn(s);
      if (r) out.push(r);
    } else out.push({ ...s, children: editSubs(s.children, id, fn) });
  }
  return out;
}

let focusNext: string | null = null;

function SubEditor({ subs, onChange, depth = 0 }: { subs: Subtask[]; onChange: (s: Subtask[]) => void; depth?: number }) {
  const update = (id: string, fn: (s: Subtask) => Subtask | null) => onChange(editSubs(subs, id, fn));
  return (
    <div className={depth > 0 ? "ml-4 border-l pl-3" : ""} style={depth > 0 ? { borderColor: "var(--line)" } : undefined}>
      {subs.map((s) => (
        <div key={s.id} className="mb-1">
          <div className="group flex items-center gap-2">
            <button
              className="grid h-[16px] w-[16px] flex-none place-items-center rounded-[5px] border transition-colors"
              style={{ borderColor: s.done ? "var(--ok)" : "var(--line-2)", background: s.done ? "var(--ok)" : "transparent" }}
              onClick={() => update(s.id, (x) => ({ ...x, done: !x.done }))}
            >
              {s.done && <svg width="9" height="9" viewBox="0 0 12 12"><path d="M2 6.5L4.5 9L10 3" stroke="var(--bg)" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
            </button>
            <input
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
              style={{ color: s.done ? "var(--faint)" : "var(--text)", textDecoration: s.done ? "line-through" : "none" }}
              value={s.title}
              placeholder="Подзадача… (Enter — следующая)"
              ref={(el) => { if (el && focusNext === s.id) { focusNext = null; el.focus(); } }}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                focusNext = uid();
                const at = subs.findIndex((x) => x.id === s.id) + 1;
                onChange([...subs.slice(0, at), { id: focusNext, title: "", done: false, children: [] }, ...subs.slice(at)]);
              }}
              onChange={(e) => update(s.id, (x) => ({ ...x, title: e.target.value }))}
            />
            <button className="icon-btn !h-6 !w-6 opacity-0 group-hover:opacity-100" title="Вложенная подзадача"
              onClick={() => update(s.id, (x) => ({ ...x, children: [...x.children, { id: uid(), title: "", done: false, children: [] }] }))}>
              <Plus size={11} />
            </button>
            <button className="icon-btn !h-6 !w-6 opacity-0 group-hover:opacity-100 hover:!text-[var(--danger)]" title="Удалить"
              onClick={() => update(s.id, () => null)}>
              <X size={11} />
            </button>
          </div>
          {s.children.length > 0 && <SubEditor subs={s.children} depth={depth + 1} onChange={(ch) => update(s.id, (x) => ({ ...x, children: ch }))} />}
        </div>
      ))}
    </div>
  );
}

const WD = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <div className="label mb-1.5">{label}</div>
    {children}
  </div>
);

export default function TaskDrawer() {
  const { state, dispatch, api } = useStore();
  const isNew = state.selectedTaskId === "new";
  const existing = state.tasks.find((t) => t.id === state.selectedTaskId);
  const open = isNew || !!existing;

  const blank = useMemo<Task>(() => ({
    id: uid(), title: "", notes: "", status: "todo", priority: 4,
    projectId: state.section.kind === "project" ? state.section.id : null,
    tags: state.section.kind === "tag" ? [state.section.name] : [],
    due: state.section.kind === "today" ? atTime(startOfDay(Date.now()), 18, 0) : null,
    hasTime: false, reminderMin: null, recurrence: null, estimateMin: null, subtasks: [],
    createdAt: Date.now(), completedAt: null, archived: false, deletedAt: null,
    order: -Date.now(), trackedSec: 0, entries: [], rescheduleCount: 0,
    ...(state.capture ?? {}),
  }), [state.selectedTaskId, state.capture]); // eslint-disable-line react-hooks/exhaustive-deps

  const [draft, setDraft] = useState<Task>(blank);
  useEffect(() => { if (isNew) setDraft(blank); }, [isNew, blank]);

  const task = isNew ? draft : existing;
  const [tagInput, setTagInput] = useState("");
  const [now, setNow] = useState(Date.now());
  const tracking = task ? isTracking(task) : false;

  useEffect(() => {
    if (!tracking) return;
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, [tracking]);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") dispatch({ type: "ui", patch: { selectedTaskId: null, capture: null } }); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, dispatch]);

  if (!open || !task) return null;

  const patch = (p: Partial<Task>) => {
    if (isNew) setDraft((d) => ({ ...d, ...p }));
    else dispatch({ type: "task/update", id: task.id, patch: p });
  };
  const close = () => dispatch({ type: "ui", patch: { selectedTaskId: null, capture: null } });

  const create = () => {
    if (!draft.title.trim()) { api.toast("Введите название задачи", "warn"); return; }
    const minOrder = Math.min(0, ...state.tasks.map((t) => t.order));
    api.addTask({ ...draft, title: draft.title.trim(), order: minOrder - 1 });
    api.toast(`Создано: ${draft.title.trim()}`, "ok");
    close();
  };

  const setRec = (kind: string) => {
    if (kind === "none") patch({ recurrence: null });
    else if (kind === "custom") patch({ recurrence: { kind: "custom", interval: (task.recurrence?.interval ?? 3) } });
    else patch({ recurrence: { kind: kind as Recurrence["kind"], weekdays: kind === "weekly" ? [0] : undefined } });
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "").toLowerCase();
    if (t && !task.tags.includes(t)) patch({ tags: [...task.tags, t] });
    setTagInput("");
  };

  const openEntry = task.entries.find((e) => !e.end);
  const liveSec = task.trackedSec + (openEntry ? Math.round((now - openEntry.start) / 1000) : 0);

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-black/40 anim-fade lg:bg-black/25" onClick={close} />
      <aside className="anim-drawer fixed inset-y-0 right-0 z-[60] flex w-full max-w-[440px] flex-col border-l" style={{ background: "var(--bg-2)", borderColor: "var(--line)", boxShadow: "var(--shadow)" }}>
        <div className="flex items-center gap-2 border-b px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
          <span className="chip" style={{ background: `color-mix(in srgb, ${STATUS_META[task.status].color} 15%, transparent)`, color: STATUS_META[task.status].color }}>{STATUS_META[task.status].short}</span>
          <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>#{task.id.slice(0, 8)}</span>
          <span className="ml-auto" />
          {!isNew && (
            <>
              <button className="icon-btn" title={task.archived ? "Из архива" : "В архив"} onClick={() => dispatch({ type: "task/archive", id: task.id, archived: !task.archived })}>
                {task.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
              </button>
              <button className="icon-btn hover:!text-[var(--danger)]" title="Удалить (мягкое)" onClick={() => api.deleteTasks([task.id])}><Trash2 size={15} /></button>
            </>
          )}
          <button className="icon-btn" onClick={close}><X size={16} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <textarea
            className="w-full resize-none bg-transparent font-display text-[17px] font-semibold leading-snug outline-none"
            rows={2}
            placeholder="Название задачи…"
            value={task.title}
            autoFocus={isNew}
            onChange={(e) => patch({ title: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter" && isNew) { e.preventDefault(); create(); } }}
          />

          <Field label="Статус">
            <div className="grid grid-cols-3 gap-1 rounded-[10px] border p-1" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
              {STATUS_ORDER.map((s) => (
                <button key={s} className="rounded-[7px] py-1.5 text-[12px] font-bold transition-all"
                  style={task.status === s ? { background: `color-mix(in srgb, ${STATUS_META[s].color} 18%, transparent)`, color: STATUS_META[s].color } : { color: "var(--faint)" }}
                  onClick={() => (isNew ? patch({ status: s, completedAt: s === "done" ? Date.now() : null }) : api.setStatus(task.id, s))}>
                  {STATUS_META[s].label}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Приоритет">
              <div className="flex gap-1">
                {([1, 2, 3, 4] as Priority[]).map((p) => (
                  <button key={p} className="flex-1 rounded-lg border py-1.5 font-mono text-[12.5px] font-bold transition-all"
                    style={task.priority === p
                      ? { borderColor: PRIORITY_META[p].color, background: `color-mix(in srgb, ${PRIORITY_META[p].color} 16%, transparent)`, color: PRIORITY_META[p].color }
                      : { borderColor: "var(--line)", color: "var(--faint)" }}
                    onClick={() => patch({ priority: p })}>
                    P{p}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Проект">
              <select className="input" value={task.projectId ?? ""} onChange={(e) => patch({ projectId: e.target.value || null })}>
                <option value="">Без проекта</option>
                {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Дедлайн">
              <input type="date" className="input" value={task.due ? toLocalDate(task.due) : ""}
                onChange={(e) => {
                  if (!e.target.value) { patch({ due: null, hasTime: false }); return; }
                  const [y, m, d] = e.target.value.split("-").map(Number);
                  const base = new Date(y, m - 1, d, task.hasTime && task.due ? new Date(task.due).getHours() : 9, task.hasTime && task.due ? new Date(task.due).getMinutes() : 0).getTime();
                  patch({ due: base });
                }} />
            </Field>
            <Field label="Время">
              <input type="time" className="input" disabled={!task.due} value={task.due && task.hasTime ? toLocalTime(task.due) : ""}
                onChange={(e) => {
                  if (!task.due) return;
                  if (!e.target.value) { patch({ hasTime: false, due: atTime(task.due, 9, 0) }); return; }
                  const [h, m] = e.target.value.split(":").map(Number);
                  patch({ due: atTime(task.due, h, m), hasTime: true });
                }} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Напоминание">
              <select className="input" value={task.reminderMin ?? ""} disabled={!task.due}
                onChange={(e) => patch({ reminderMin: e.target.value === "" ? null : Number(e.target.value) })}>
                <option value="">Нет</option>
                <option value="0">В момент дедлайна</option>
                <option value="5">За 5 минут</option>
                <option value="15">За 15 минут</option>
                <option value="30">За 30 минут</option>
                <option value="60">За час</option>
                <option value="1440">За сутки</option>
              </select>
            </Field>
            <Field label="Оценка, мин">
              <input type="number" min={0} step={5} className="input" placeholder="—" value={task.estimateMin ?? ""}
                onChange={(e) => patch({ estimateMin: e.target.value ? Math.max(0, Number(e.target.value)) : null })} />
            </Field>
          </div>

          <Field label="Повторение">
            <div className="flex gap-2">
              <select className="input flex-1" value={task.recurrence?.kind ?? "none"} onChange={(e) => setRec(e.target.value)}>
                <option value="none">Без повтора</option>
                <option value="daily">Каждый день</option>
                <option value="weekdays">По будням</option>
                <option value="weekly">Еженедельно</option>
                <option value="custom">Свой цикл</option>
              </select>
              {task.recurrence?.kind === "custom" && (
                <div className="flex items-center gap-1.5">
                  <input type="number" min={2} className="input !w-[64px]" value={task.recurrence.interval ?? 3}
                    onChange={(e) => patch({ recurrence: { kind: "custom", interval: Math.max(2, Number(e.target.value) || 2) } })} />
                  <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>дн.</span>
                </div>
              )}
            </div>
            {task.recurrence?.kind === "weekly" && (
              <div className="mt-2 flex gap-1">
                {WD.map((d, i) => {
                  const on = task.recurrence?.weekdays?.includes(i);
                  return (
                    <button key={d} className="flex-1 rounded-md border py-1 font-mono text-[12px] font-semibold transition-all"
                      style={on ? { borderColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" } : { borderColor: "var(--line)", color: "var(--faint)" }}
                      onClick={() => {
                        const cur = task.recurrence?.weekdays ?? [];
                        const next = on ? cur.filter((x) => x !== i) : [...cur, i].sort();
                        patch({ recurrence: { kind: "weekly", weekdays: next.length ? next : [i] } });
                      }}>
                      {d}
                    </button>
                  );
                })}
              </div>
            )}
            {task.recurrence && <div className="mt-1.5 flex items-center gap-1 text-[12px]" style={{ color: "var(--faint)" }}><Repeat size={10} />При завершении автоматически создастся следующая</div>}
          </Field>

          <Field label="Теги">
            <div className="flex flex-wrap items-center gap-1.5">
              {task.tags.map((t) => (
                <span key={t} className="chip" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
                  #{t}
                  <button className="ml-0.5 opacity-60 hover:opacity-100" onClick={() => patch({ tags: task.tags.filter((x) => x !== t) })}><X size={9} /></button>
                </span>
              ))}
              <input
                className="h-6 min-w-[90px] flex-1 bg-transparent font-mono text-[12.5px] outline-none"
                placeholder="+ тег ⏎"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }}
                onBlur={addTag}
              />
            </div>
          </Field>

          <Field label="Заметки">
            <textarea className="input min-h-[70px]" placeholder="Markdown-заметки, ссылки на файлы…" value={task.notes} onChange={(e) => patch({ notes: e.target.value })} />
          </Field>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label">Подзадачи · любая вложенность</span>
              <button className="btn btn-ghost !h-6 !px-2 !text-[12.5px]" onClick={() => patch({ subtasks: [...task.subtasks, { id: (focusNext = uid()), title: "", done: false, children: [] }] })}>
                <Plus size={11} />Добавить
              </button>
            </div>
            {task.subtasks.length === 0
              ? <div className="rounded-lg border border-dashed px-3 py-3 text-center text-[13px]" style={{ borderColor: "var(--line)", color: "var(--faint)" }}>Разбейте задачу на шаги — прогресс попадёт в SQL-агрегацию</div>
              : <SubEditor subs={task.subtasks} onChange={(s) => patch({ subtasks: s })} />}
          </div>

           {!isNew && (
            <div className="card !bg-[var(--bg)] p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: tracking ? "color-mix(in srgb, var(--p1) 15%, transparent)" : "var(--bg-3)", color: tracking ? "var(--p1)" : "var(--muted)" }}>
                  <Timer size={16} style={tracking ? { animation: "pulseDot 1.4s infinite" } : undefined} />
                </div>
                <div className="flex-1">
                  <div className="font-mono text-[16px] font-semibold tabular-nums">{fmtDur(liveSec)}</div>
                  <div className="text-[12px]" style={{ color: "var(--faint)" }}>учтённое время · {task.entries.length} сессий</div>
                </div>
                <button className={`btn ${tracking ? "btn-danger" : "btn-outline"} !h-8`} onClick={() => dispatch({ type: "track/toggle", id: task.id })}>
                  {tracking ? <Square size={12} /> : <Play size={12} />}{tracking ? "Стоп" : "Старт"}
                </button>
                <button className="btn btn-accent !h-8" title="Помодоро на этой задаче"
                  onClick={() => { dispatch({ type: "pomo/task", taskId: task.id }); dispatch({ type: "pomo", op: "start" }); dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: null } }); }}>
                  Фокус
                </button>
              </div>

              {/* Ручная правка времени */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <button className="btn btn-ghost !h-6 !px-2 !text-[11.5px]" title="Вычесть 5 минут"
                  onClick={() => dispatch({ type: "track/setTotal", id: task.id, seconds: task.trackedSec - 300 })}>−5 мин</button>
                <button className="btn btn-ghost !h-6 !px-2 !text-[11.5px]" title="Добавить 5 минут"
                  onClick={() => dispatch({ type: "track/setTotal", id: task.id, seconds: task.trackedSec + 300 })}>+5 мин</button>
                <button className="btn btn-ghost !h-6 !px-2 !text-[11.5px]" title="Добавить ручной интервал на 15 минут"
                  onClick={() => {
                    const end = Date.now();
                    dispatch({ type: "track/addEntry", id: task.id, start: end - 15 * 60_000, end });
                  }}>+15 мин вручную</button>
              </div>

              {task.entries.length > 0 && (
                <div className="mt-3 space-y-1 border-t pt-2.5" style={{ borderColor: "var(--line)" }}>
                  {task.entries.slice().reverse().slice(0, 8).map((e) => (
                    <div key={e.id} className="group flex items-center justify-between gap-2 font-mono text-[12px]" style={{ color: "var(--muted)" }}>
                      <span>{fmtTime(e.start)} → {e.end ? fmtTime(e.end) : "сейчас"}</span>
                      <div className="flex items-center gap-1.5">
                        <span>{fmtDur(Math.max(1, ((e.end ?? now) - e.start) / 1000))}</span>
                        {e.end && (
                          <button className="opacity-0 transition-opacity hover:!text-[var(--danger)] group-hover:opacity-100"
                            title="Удалить интервал"
                            onClick={() => dispatch({ type: "track/deleteEntry", id: task.id, entryId: e.id })}>
                            <X size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!isNew && (
            <div className="flex items-center gap-2 text-[12px]" style={{ color: "var(--faint)" }}>
              <CalendarClock size={11} />Создана {fmtDateFull(task.createdAt)}
              {task.completedAt && <span>· завершена {fmtDateFull(task.completedAt)}</span>}
            </div>
          )}
        </div>

        {isNew && (
          <div className="flex items-center gap-2 border-t px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
            <label className="flex items-center gap-2 text-[13px]" style={{ color: "var(--muted)" }}>
              <Toggle checked={task.hasTime} onChange={(v) => task.due && patch({ hasTime: v })} />время
            </label>
            <span className="ml-auto" />
            <button className="btn btn-ghost" onClick={close}>Отмена</button>
            <button className="btn btn-accent" onClick={create}>Создать<CornerDownLeft size={12} /></button>
          </div>
        )}
      </aside>
    </>
  );
}