import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, X, Archive, ArchiveRestore, Play, Square, Timer, CornerDownLeft, CalendarClock, Repeat, BellRing, CalendarCheck, SkipForward } from "lucide-react";
import type { Priority, Recurrence, Subtask, Task } from "../types";
import { PRIORITY_META, STATUS_META, STATUS_ORDER, RECURRENCE_LABEL, uid } from "../types";
import { useStore, isTracking } from "../store";
import { fmtDur, fmtDateFull, fmtTime, atTime, startOfDay, endOfDay, DAY } from "../utils/date";
import { Toggle } from "./ui";

const toLocalDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const toLocalTime = (ms: number) => `${String(new Date(ms).getHours()).padStart(2, "0")}:${String(new Date(ms).getMinutes()).padStart(2, "0")}`;
const toLocalDateTime = (ms: number) => `${toLocalDate(ms)}T${toLocalTime(ms)}`;
const parseLocalDate = (v: string): number | null => {
  const [y, m, d] = v.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d).getTime();
};
const parseLocalDateTime = (v: string): number | null => {
  const [d, t] = v.split("T");
  if (!d || !t) return null;
  const [y, mo, da] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);
  if (!y || !mo || !da) return null;
  return new Date(y, mo - 1, da, h || 0, mi || 0).getTime();
};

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
              type="button"
              className="grid h-[16px] w-[16px] flex-none place-items-center rounded-[5px] border transition-colors"
              style={{ borderColor: s.done ? "var(--ok)" : "var(--line-2)", background: s.done ? "var(--ok)" : "transparent" }}
              aria-label={s.done ? `Снять отметку: ${s.title || "подзадача"}` : `Выполнить подзадачу: ${s.title || "без названия"}`}
              aria-pressed={s.done}
              onClick={() => update(s.id, (x) => ({ ...x, done: !x.done }))}
            >
              {s.done && <svg width="9" height="9" viewBox="0 0 12 12"><path d="M2 6.5L4.5 9L10 3" stroke="var(--bg)" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
            </button>
            <input
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
              style={{ color: s.done ? "var(--faint)" : "var(--text)", textDecoration: s.done ? "line-through" : "none" }}
              value={s.title}
              aria-label="Название подзадачи"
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
            <button
              type="button"
              className="icon-btn !h-6 !w-6 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              title="Вложенная подзадача"
              aria-label="Добавить вложенную подзадачу"
              onClick={() => update(s.id, (x) => ({ ...x, children: [...x.children, { id: uid(), title: "", done: false, children: [] }] }))}
            >
              <Plus size={11} />
            </button>
            <button
              type="button"
              className="icon-btn !h-6 !w-6 opacity-0 hover:!text-[var(--danger)] group-hover:opacity-100 focus-visible:opacity-100"
              title="Удалить"
              aria-label="Удалить подзадачу"
              onClick={() => update(s.id, () => null)}
            >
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

const Field = ({ label, children, htmlFor }: { label: string; children: React.ReactNode; htmlFor?: string }) => (
  <div>
    <div className="label mb-1.5">{htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}</div>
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
    due: null,
    hasTime: false, reminderMin: null, reminderAt: null, reminderRepeatMin: null,
    recurrence: null, estimateMin: null,
    // «Сегодня» — это план на сегодня, а не дедлайн.
    planDate: state.section.kind === "today" ? startOfDay(Date.now()) : null,
    startDate: null,
    subtasks: [],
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

  const panelRef = useRef<HTMLElement>(null);
  // Запоминаем элемент, с которого открыли редактор, ещё до autoFocus поля названия.
  const prevFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current) prevFocus.current = document.activeElement as HTMLElement | null;
  wasOpen.current = open;
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = (): HTMLElement[] =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];
    if (panel && !panel.contains(document.activeElement)) panel.focus();
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dispatch({ type: "ui", patch: { selectedTaskId: null, capture: null } });
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("keydown", h);
      const prev = prevFocus.current;
      if (prev && prev.isConnected) prev.focus?.();
    };
  }, [open, dispatch]);

  if (!open || !task) return null;

  const patch = (p: Partial<Task>) => {
    if (isNew) setDraft((d) => ({ ...d, ...p }));
    else dispatch({ type: "task/update", id: task.id, patch: p });
  };
  const close = () => dispatch({ type: "ui", patch: { selectedTaskId: null, capture: null } });
  const today = startOfDay(Date.now());

  const create = () => {
    if (!draft.title.trim()) { api.toast("Введите название задачи", "warn"); return; }
    const minOrder = Math.min(0, ...state.tasks.map((t) => t.order));
    api.addTask({ ...draft, title: draft.title.trim(), order: minOrder - 1 });
    api.toast(`Создано: ${draft.title.trim()}`, "ok");
    close();
  };

  const setRec = (kind: string) => {
    if (kind === "none") patch({ recurrence: null });
    else if (kind === "custom") patch({ recurrence: { kind: "custom", interval: task.recurrence?.interval ?? 3 } });
    else if (kind === "weekly") patch({ recurrence: { kind: "weekly", weekdays: task.recurrence?.weekdays?.length ? task.recurrence.weekdays : [0] } });
    else if (kind === "monthly") patch({ recurrence: { kind: "monthly", monthDay: task.recurrence?.monthDay ?? new Date(task.due ?? Date.now()).getDate() } });
    else patch({ recurrence: { kind: kind as Recurrence["kind"] } });
  };
  const patchRec = (p: Partial<Recurrence>) => {
    if (task.recurrence) patch({ recurrence: { ...task.recurrence, ...p } });
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "").toLowerCase();
    if (t && !task.tags.includes(t)) patch({ tags: [...task.tags, t] });
    setTagInput("");
  };

  const setPlan = (day: number | null) => patch({ planDate: day === null ? null : startOfDay(day) });

  const openEntry = task.entries.find((e) => !e.end);
  const liveSec = task.trackedSec + (openEntry ? Math.round((now - openEntry.start) / 1000) : 0);
  const r = task.recurrence;

  return (
    <>
      <div className="anim-fade fixed inset-0 z-[55] bg-black/40 lg:bg-black/25" style={{ background: "var(--scrim)" }} onClick={close} />
      <aside
        ref={panelRef}
        tabIndex={-1}
        className="glass-drawer anim-drawer fixed inset-y-0 right-0 z-[60] flex w-full max-w-[440px] flex-col outline-none"
        role="dialog"
        aria-modal="true"
        aria-label={isNew ? "Новая задача" : `Задача: ${task.title}`}
      >
        <div className="flex items-center gap-2 border-b px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
          <span className="chip" style={{ background: `color-mix(in srgb, ${STATUS_META[task.status].color} 15%, transparent)`, color: STATUS_META[task.status].color }}>{STATUS_META[task.status].short}</span>
          <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>#{task.id.slice(0, 8)}</span>
          <span className="ml-auto" />
          {!isNew && (
            <>
              <button type="button" className="icon-btn" title={task.archived ? "Из архива" : "В архив"} aria-label={task.archived ? "Вернуть из архива" : "В архив"} onClick={() => dispatch({ type: "task/archive", id: task.id, archived: !task.archived })}>
                {task.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
              </button>
              <button type="button" className="icon-btn hover:!text-[var(--danger)]" title="Удалить (мягкое)" aria-label="Удалить задачу" onClick={() => api.deleteTasks([task.id])}><Trash2 size={15} /></button>
            </>
          )}
          <button type="button" className="icon-btn" onClick={close} aria-label="Закрыть задачу" title="Закрыть"><X size={16} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <textarea
            className="w-full resize-none bg-transparent font-display text-[17px] font-semibold leading-snug outline-none"
            rows={2}
            placeholder="Название задачи…"
            aria-label="Название задачи"
            value={task.title}
            autoFocus={isNew}
            onChange={(e) => patch({ title: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter" && isNew) { e.preventDefault(); create(); } }}
          />

          <Field label="Статус">
            <div className="grid grid-cols-3 gap-1 rounded-[12px] border p-1" style={{ borderColor: "var(--glass-border)", background: "var(--glass-bg-soft)" }}>
              {STATUS_ORDER.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="rounded-[8px] py-1.5 text-[12px] font-bold transition-all"
                  aria-pressed={task.status === s}
                  style={task.status === s ? { background: `color-mix(in srgb, ${STATUS_META[s].color} 18%, transparent)`, color: STATUS_META[s].color } : { color: "var(--muted)" }}
                  onClick={() => (isNew ? patch({ status: s, completedAt: s === "done" ? Date.now() : null }) : api.setStatus(task.id, s))}
                >
                  {STATUS_META[s].label}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Приоритет">
              <div className="flex gap-1">
                {([1, 2, 3, 4] as Priority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="flex-1 rounded-lg border py-1.5 font-mono text-[12.5px] font-bold transition-all"
                    aria-pressed={task.priority === p}
                    aria-label={PRIORITY_META[p].label}
                    style={task.priority === p
                      ? { borderColor: PRIORITY_META[p].color, background: `color-mix(in srgb, ${PRIORITY_META[p].color} 16%, transparent)`, color: PRIORITY_META[p].color }
                      : { borderColor: "var(--line)", color: "var(--muted)" }}
                    onClick={() => patch({ priority: p })}
                  >
                    P{p}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Проект">
              <select className="input" aria-label="Проект" value={task.projectId ?? ""} onChange={(e) => patch({ projectId: e.target.value || null })}>
                <option value="">Без проекта</option>
                {state.projects.filter((p) => !p.archived || p.id === task.projectId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>

          <div className="glass-soft space-y-3 rounded-2xl p-3.5">
            <div className="label flex items-center gap-1.5"><CalendarCheck size={12} />План и дедлайн</div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="План на день" htmlFor="td-plan">
                <input
                  id="td-plan"
                  type="date"
                  className="input"
                  aria-label="План на день"
                  value={task.planDate != null ? toLocalDate(task.planDate) : ""}
                  onChange={(e) => {
                    const ms = e.target.value ? parseLocalDate(e.target.value) : null;
                    patch({ planDate: ms !== null ? startOfDay(ms) : null });
                  }}
                />
              </Field>
              <Field label="Начать с (необязательно)" htmlFor="td-start">
                <input
                  id="td-start"
                  type="date"
                  className="input"
                  aria-label="Начать с"
                  value={task.startDate != null ? toLocalDate(task.startDate) : ""}
                  onChange={(e) => {
                    const ms = e.target.value ? parseLocalDate(e.target.value) : null;
                    patch({ startDate: ms !== null ? startOfDay(ms) : null });
                  }}
                />
              </Field>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className="btn btn-outline !h-8 !text-[12.5px]" aria-pressed={task.planDate != null && startOfDay(task.planDate) === today} onClick={() => setPlan(today)}><CalendarCheck size={12} />В план на сегодня</button>
              <button type="button" className="btn btn-outline !h-8 !text-[12.5px]" aria-pressed={task.planDate != null && startOfDay(task.planDate) === today + DAY} onClick={() => setPlan(today + DAY)}>На завтра</button>
              {task.planDate != null && <button type="button" className="btn btn-ghost !h-8 !text-[12.5px]" onClick={() => setPlan(null)}>Убрать из плана</button>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Дедлайн" htmlFor="td-due">
                <input
                  id="td-due"
                  type="date"
                  className="input"
                  aria-label="Дедлайн"
                  value={task.due ? toLocalDate(task.due) : ""}
                  onChange={(e) => {
                    if (!e.target.value) { patch({ due: null }); return; }
                    const [y, m, d] = e.target.value.split("-").map(Number);
                    const old = task.hasTime && task.due ? new Date(task.due) : null;
                    const base = new Date(y, m - 1, d, old ? old.getHours() : 9, old ? old.getMinutes() : 0).getTime();
                    patch({ due: base });
                  }}
                />
              </Field>
              <Field label="Время дедлайна" htmlFor="td-time">
                <input
                  id="td-time"
                  type="time"
                  className="input"
                  aria-label="Время дедлайна"
                  disabled={!task.due}
                  value={task.due && task.hasTime ? toLocalTime(task.due) : ""}
                  onChange={(e) => {
                    if (!task.due) return;
                    if (!e.target.value) { patch({ hasTime: false, due: atTime(task.due, 9, 0) }); return; }
                    const [h, m] = e.target.value.split(":").map(Number);
                    patch({ due: atTime(task.due, h, m), hasTime: true });
                  }}
                />
              </Field>
            </div>
            <div className="text-[12px]" style={{ color: "var(--faint)" }}>План — когда вы собираетесь делать задачу; дедлайн — крайний срок. Можно поставить план без дедлайна.</div>
          </div>

          <div className="glass-soft space-y-3 rounded-2xl p-3.5">
            <div className="label flex items-center gap-1.5"><BellRing size={12} />Напоминания</div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Относительно дедлайна">
                <select
                  className="input"
                  aria-label="Напоминание относительно дедлайна"
                  value={task.reminderMin ?? ""}
                  disabled={!task.due}
                  onChange={(e) => patch({ reminderMin: e.target.value === "" ? null : Number(e.target.value) })}
                >
                  <option value="">Нет</option>
                  <option value="0">В момент дедлайна</option>
                  <option value="5">За 5 минут</option>
                  <option value="15">За 15 минут</option>
                  <option value="30">За 30 минут</option>
                  <option value="60">За час</option>
                  <option value="1440">За сутки</option>
                </select>
              </Field>
              <Field label="Повторять о просрочке">
                <select
                  className="input"
                  aria-label="Повторять напоминание о просрочке"
                  value={task.reminderRepeatMin ?? ""}
                  disabled={!task.due}
                  onChange={(e) => patch({ reminderRepeatMin: e.target.value === "" ? null : Number(e.target.value) })}
                >
                  <option value="">Не повторять</option>
                  <option value="15">Каждые 15 минут</option>
                  <option value="30">Каждые 30 минут</option>
                  <option value="60">Каждый час</option>
                  <option value="120">Каждые 2 часа</option>
                  <option value="1440">Раз в день</option>
                </select>
              </Field>
            </div>
            <Field label="Точное время (не зависит от дедлайна)">
              <div className="flex flex-wrap gap-1.5">
                <input
                  type="datetime-local"
                  className="input min-w-[190px] flex-1"
                  aria-label="Точное напоминание"
                  value={task.reminderAt ? toLocalDateTime(task.reminderAt) : ""}
                  onChange={(e) => {
                    const ms = e.target.value ? parseLocalDateTime(e.target.value) : null;
                    patch({ reminderAt: ms });
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline !h-10 !px-2.5"
                  title="Напомнить через 15 минут"
                  aria-label="Напомнить через 15 минут"
                  onClick={() => {
                    if (isNew) patch({ reminderAt: Date.now() + 15 * 60_000 });
                    else dispatch({ type: "task/snooze", id: task.id, minutes: 15 });
                  }}
                >
                  <BellRing size={13} />+15 мин
                </button>
                {task.reminderAt && (
                  <button type="button" className="btn btn-ghost !h-10 !px-2.5" title="Убрать точное напоминание" aria-label="Убрать точное напоминание" onClick={() => patch({ reminderAt: null })}>
                    <X size={13} />
                  </button>
                )}
              </div>
            </Field>
            <div className="text-[12px]" style={{ color: "var(--faint)" }}>
              Снуз из карточки или уведомления ставит отдельное напоминание через 15 минут — дедлайн при этом не сдвигается.
              {task.due && task.reminderRepeatMin ? " Пока задача просрочена, напоминание будет повторяться." : ""}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Оценка, мин">
              <input
                type="number"
                min={0}
                step={5}
                className="input"
                aria-label="Оценка в минутах"
                placeholder="—"
                value={task.estimateMin ?? ""}
                onChange={(e) => patch({ estimateMin: e.target.value ? Math.max(0, Number(e.target.value)) : null })}
              />
            </Field>
          </div>

          <Field label="Повторение">
            <div className="flex flex-wrap gap-2">
              <select className="input !w-auto flex-1" aria-label="Повторение" value={r?.kind ?? "none"} onChange={(e) => setRec(e.target.value)}>
                <option value="none">Без повтора</option>
                <option value="daily">Каждый день</option>
                <option value="weekdays">По будням</option>
                <option value="weekly">Еженедельно</option>
                <option value="monthly">Ежемесячно</option>
                <option value="custom">Свой цикл</option>
              </select>
              {r?.kind === "custom" && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={2}
                    className="input !w-[70px]"
                    aria-label="Интервал в днях"
                    value={r.interval ?? 3}
                    onChange={(e) => patchRec({ interval: Math.max(2, Number(e.target.value) || 2) })}
                  />
                  <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>дн.</span>
                </div>
              )}
              {r?.kind === "monthly" && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={31}
                    className="input !w-[70px]"
                    aria-label="День месяца"
                    value={r.monthDay ?? 1}
                    onChange={(e) => patchRec({ monthDay: Math.min(31, Math.max(1, Number(e.target.value) || 1)) })}
                  />
                  <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>число</span>
                </div>
              )}
            </div>
            {r?.kind === "weekly" && (
              <div className="mt-2 flex gap-1">
                {WD.map((d, i) => {
                  const on = r.weekdays?.includes(i);
                  return (
                    <button
                      key={d}
                      type="button"
                      className="flex-1 rounded-md border py-1 font-mono text-[12px] font-semibold transition-all"
                      aria-pressed={!!on}
                      aria-label={"День недели: " + d}
                      style={on ? { borderColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" } : { borderColor: "var(--line)", color: "var(--muted)" }}
                      onClick={() => {
                        const cur = r.weekdays ?? [];
                        const next = on ? cur.filter((x) => x !== i) : [...cur, i].sort();
                        patchRec({ kind: "weekly", weekdays: next.length ? next : [i] });
                      }}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            )}
            {r && (
              <>
                <div className="mt-2.5 flex flex-wrap items-end gap-3">
                  <div className="min-w-[150px] flex-1">
                    <label className="mb-1 block text-[12px]" style={{ color: "var(--muted)" }} htmlFor="td-until">Дата окончания серии (включительно)</label>
                    <input
                      id="td-until"
                      type="date"
                      className="input"
                      aria-label="Дата окончания серии"
                      value={r.until != null ? toLocalDate(r.until) : ""}
                      onChange={(e) => {
                        const ms = e.target.value ? parseLocalDate(e.target.value) : null;
                        patchRec({ until: ms !== null ? endOfDay(ms) : null });
                      }}
                    />
                  </div>
                  <label className="flex items-center gap-2 pb-2 text-[13px]" style={{ color: "var(--muted)" }}>
                    <Toggle checked={!!r.paused} onChange={(v) => patchRec({ paused: v })} label="Серия на паузе" />
                    Пауза серии
                  </label>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: "var(--faint)" }}>
                  <span className="inline-flex items-center gap-1"><Repeat size={10} />{RECURRENCE_LABEL(r)}</span>
                  <span>·</span>
                  <span>{r.paused ? "Следующая не создастся, пока серия на паузе" : r.until != null ? "Последний повтор — не позже даты окончания" : "При завершении автоматически создастся следующая"}</span>
                  {!isNew && r && task.due && !r.paused && (
                    <button
                      type="button"
                      className="btn btn-outline !ml-auto !h-7 !px-2 !text-[12px]"
                      title="Пропустить ближайшее повторение"
                      onClick={() => dispatch({ type: "task/skip", id: task.id })}
                    >
                      <SkipForward size={12} />Пропустить повторение
                    </button>
                  )}
                </div>
              </>
            )}
          </Field>

          <Field label="Теги">
            <div className="flex flex-wrap items-center gap-1.5">
              {task.tags.map((t) => (
                <span key={t} className="chip" style={{ background: "var(--bg-3)", color: "var(--text)" }}>
                  #{t}
                  <button type="button" className="ml-0.5 opacity-60 hover:opacity-100" aria-label={`Убрать тег ${t}`} onClick={() => patch({ tags: task.tags.filter((x) => x !== t) })}><X size={9} /></button>
                </span>
              ))}
              <input
                className="h-6 min-w-[90px] flex-1 bg-transparent font-mono text-[12.5px] outline-none"
                placeholder="+ тег ⏎"
                aria-label="Добавить тег"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }}
                onBlur={addTag}
              />
            </div>
          </Field>

          <Field label="Заметки">
            <textarea className="input min-h-[70px]" aria-label="Заметки к задаче" placeholder="Markdown-заметки, ссылки на файлы…" value={task.notes} onChange={(e) => patch({ notes: e.target.value })} />
          </Field>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label">Подзадачи · любая вложенность</span>
              <button
                type="button"
                className="btn btn-ghost !h-6 !px-2 !text-[12.5px]"
                onClick={() => patch({ subtasks: [...task.subtasks, { id: (focusNext = uid()), title: "", done: false, children: [] }] })}
              >
                <Plus size={11} />Добавить
              </button>
            </div>
            {task.subtasks.length === 0
              ? <div className="rounded-lg border border-dashed px-3 py-3 text-center text-[13px]" style={{ borderColor: "var(--line)", color: "var(--faint)" }}>Разбейте задачу на шаги — прогресс попадёт в SQL-агрегацию</div>
              : <SubEditor subs={task.subtasks} onChange={(s) => patch({ subtasks: s })} />}
          </div>

          {!isNew && (
            <div className="glass-soft rounded-2xl p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: tracking ? "color-mix(in srgb, var(--p1) 15%, transparent)" : "var(--bg-3)", color: tracking ? "var(--p1)" : "var(--muted)" }}>
                  <Timer size={16} style={tracking ? { animation: "pulseDot 1.4s infinite" } : undefined} />
                </div>
                <div className="flex-1">
                  <div className="font-mono text-[16px] font-semibold tabular-nums">{fmtDur(liveSec)}</div>
                  <div className="text-[12px]" style={{ color: "var(--muted)" }}>учтённое время · {task.entries.length} сессий</div>
                </div>
                <button type="button" className={`btn ${tracking ? "btn-danger" : "btn-outline"} !h-8`} aria-pressed={tracking} onClick={() => dispatch({ type: "track/toggle", id: task.id })}>
                  {tracking ? <Square size={12} /> : <Play size={12} />}{tracking ? "Стоп" : "Старт"}
                </button>
                <button
                  type="button"
                  className="btn btn-accent !h-8"
                  title="Помодоро на этой задаче"
                  onClick={() => { dispatch({ type: "pomo/task", taskId: task.id }); dispatch({ type: "pomo", op: "start" }); dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: null } }); }}
                >
                  Фокус
                </button>
              </div>

              {/* Ручная правка времени */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <button type="button" className="btn btn-ghost !h-6 !px-2 !text-[11.5px]" title="Вычесть 5 минут"
                  onClick={() => dispatch({ type: "track/setTotal", id: task.id, seconds: task.trackedSec - 300 })}>−5 мин</button>
                <button type="button" className="btn btn-ghost !h-6 !px-2 !text-[11.5px]" title="Добавить 5 минут"
                  onClick={() => dispatch({ type: "track/setTotal", id: task.id, seconds: task.trackedSec + 300 })}>+5 мин</button>
                <button type="button" className="btn btn-ghost !h-6 !px-2 !text-[11.5px]" title="Добавить ручной интервал на 15 минут"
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
                          <button
                            type="button"
                            className="opacity-0 transition-opacity hover:!text-[var(--danger)] group-hover:opacity-100 focus-visible:opacity-100"
                            title="Удалить интервал"
                            aria-label="Удалить интервал"
                            onClick={() => dispatch({ type: "track/deleteEntry", id: task.id, entryId: e.id })}
                          >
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
          <div className="flex flex-wrap items-center gap-2 border-t px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
            <label className="flex items-center gap-2 text-[13px]" style={{ color: "var(--muted)" }}>
              <Toggle checked={task.hasTime} onChange={(v) => task.due && patch({ hasTime: v })} label="Учитывать время дедлайна" disabled={!task.due} />время дедлайна
            </label>
            <span className="ml-auto" />
            <button type="button" className="btn btn-ghost" onClick={close}>Отмена</button>
            <button type="button" className="btn btn-accent" onClick={create}>Создать<CornerDownLeft size={12} /></button>
          </div>
        )}
      </aside>
    </>
  );
}
