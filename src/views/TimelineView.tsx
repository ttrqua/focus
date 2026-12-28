import { useMemo, useState, type DragEvent } from "react";
import { useStore } from "../store";
import { startOfDay, DAY, fmtWeekday, atTime } from "../utils/date";
import { PRIORITY_META } from "../types";
import { ProjectIcon } from "../components/ui";

const DAYS = 14;
const COL = 68;

export default function TimelineView() {
  const { state, dispatch, api } = useStore();
  const [overDay, setOverDay] = useState<number | null>(null);
  const today = startOfDay(Date.now());
  const start = today - 2 * DAY;
  const end = start + DAYS * DAY;

  const moveTo = (id: string, day: number) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t || t.due === null) return;
    const old = new Date(t.due);
    const due = atTime(day, t.hasTime ? old.getHours() : 9, t.hasTime ? old.getMinutes() : 0);
    if (due === t.due) return;
    dispatch({ type: "task/update", id, patch: { due } });
    api.toast(`Дедлайн перенесён: ${t.title}`, "ok");
  };
  const dragProps = (day: number) => ({
    onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes("text/task")) { e.preventDefault(); setOverDay(day); } },
    onDragLeave: () => setOverDay((d) => (d === day ? null : d)),
    onDrop: (e: DragEvent) => { e.preventDefault(); setOverDay(null); const id = e.dataTransfer.getData("text/task"); if (id) moveTo(id, day); },
  });

  const rows = useMemo(() => {
    let list = state.tasks.filter((t) => !t.deletedAt && !t.archived && t.due !== null && t.status !== "done");
    if (state.section.kind === "project") list = list.filter((t) => t.projectId === (state.section as { id: string }).id);
    if (state.section.kind === "tag") list = list.filter((t) => t.tags.includes((state.section as { name: string }).name));
    list = list.filter((t) => t.due! >= start - DAY && t.due! < end + DAY);
    const groups = [
      ...state.projects.map((p) => ({ project: p, items: list.filter((t) => t.projectId === p.id) })),
      { project: null, items: list.filter((t) => !t.projectId) },
    ];
    return groups.filter((g) => g.items.length > 0).map((g) => ({
      ...g,
      items: g.items.slice().sort((a, b) => a.due! - b.due!),
    }));
  }, [state.tasks, state.projects, state.section, start, end]);

  const days = Array.from({ length: DAYS }, (_, i) => start + i * DAY);
  const todayX = ((today - start) / DAY) * COL + COL / 2;

  return (
    <div className="flex h-full flex-col pb-4">
      <div className="mb-2 flex items-center gap-2 text-[12.5px]" style={{ color: "var(--muted)" }}>
        <span className="h-2 w-2 rounded-full" style={{ background: "var(--accent)" }} />
        ближайшие 14 дней · полоса — от создания до дедлайна · перетащите полосу на другой день
      </div>
      <div className="card min-h-0 flex-1 overflow-auto">
        <div style={{ minWidth: 150 + DAYS * COL, position: "relative" }}>
          {/* Шапка дней */}
          <div className="sticky top-0 z-20 flex border-b" style={{ background: "var(--glass-bg-strong)", borderColor: "var(--glass-border)", WebkitBackdropFilter: "blur(14px) saturate(150%)", backdropFilter: "blur(14px) saturate(150%)" }}>
            <div className="sticky left-0 z-10 w-[150px] flex-none border-r px-3 py-2 label" style={{ background: "var(--glass-bg-strong)", borderColor: "var(--glass-border)", WebkitBackdropFilter: "blur(14px) saturate(150%)", backdropFilter: "blur(14px) saturate(150%)" }}>Проект</div>
            {days.map((d) => {
              const wd = new Date(d).getDay();
              const isToday = d === today;
              return (
                <div key={d} {...dragProps(d)}
                  className="flex-none border-r py-1.5 text-center transition-colors"
                  style={{ width: COL, borderColor: "var(--line)", background: overDay === d ? "color-mix(in srgb, var(--accent) 22%, transparent)" : isToday ? "color-mix(in srgb, var(--accent) 10%, transparent)" : [0, 6].includes(wd) ? "color-mix(in srgb, var(--text) 3%, transparent)" : "transparent" }}>
                  <div className="font-mono text-[11px] uppercase" style={{ color: isToday ? "var(--accent-text)" : "var(--faint)" }}>{fmtWeekday(d)}</div>
                  <div className="text-[13.5px] font-bold" style={{ color: isToday ? "var(--accent-text)" : "var(--text)" }}>{new Date(d).getDate()}</div>
                </div>
              );
            })}
          </div>

          {/* Линия сегодня */}
          <div className="pointer-events-none absolute bottom-0 top-[46px] z-10 w-[2px]" style={{ left: 150 + todayX, background: "color-mix(in srgb, var(--accent) 70%, transparent)", boxShadow: "0 0 10px color-mix(in srgb, var(--accent) 60%, transparent)" }} />

          {rows.length === 0 && (
            <div className="px-6 py-14 text-center text-[14px]" style={{ color: "var(--muted)" }}>
              Нет задач с дедлайном в этом окне. Поставьте дату — полоса появится здесь.
            </div>
          )}

          {rows.map((g) => (
            <div key={g.project?.id ?? "none"} className="border-b" style={{ borderColor: "var(--line)" }}>
              {g.items.map((t, ti) => {
                const from = Math.max(start, startOfDay(Math.min(t.createdAt, t.due!)));
                const to = startOfDay(t.due!);
                const x = ((from - start) / DAY) * COL;
                const w = Math.max(COL * 0.7, ((to - from) / DAY + 1) * COL - 8);
                const color = g.project?.color ?? PRIORITY_META[t.priority].color;
                const overdue = t.due! < Date.now();
                return (
                  <div key={t.id} className="flex items-stretch" style={{ height: 40 }}>
                    <div className="sticky left-0 z-10 flex w-[150px] flex-none items-center gap-2 border-r px-3" style={{ background: "var(--glass-bg-strong)", borderColor: "var(--glass-border)", WebkitBackdropFilter: "blur(14px) saturate(150%)", backdropFilter: "blur(14px) saturate(150%)" }}>
                      {ti === 0 ? (
                        <>
                          {g.project ? <ProjectIcon project={g.project} size={13} /> : <span className="h-2 w-2 rounded-full" style={{ background: "var(--faint)" }} />}
                          <span className="truncate text-[13px] font-semibold">{g.project?.name ?? "Без проекта"}</span>
                        </>
                      ) : <span className="w-[13px]" />}
                    </div>
                    <div className="relative flex-1">
                      {days.map((d, i) => (
                        <span key={d} {...dragProps(d)} className="absolute inset-y-0 border-r transition-colors"
                          style={{ left: i * COL, width: COL, borderColor: "var(--line)", background: overDay === d ? "color-mix(in srgb, var(--accent) 14%, transparent)" : "transparent", opacity: overDay === d ? 1 : 0.5 }} />
                      ))}
                      <button
                        className="group absolute top-1/2 flex h-[24px] -translate-y-1/2 cursor-grab items-center gap-1.5 overflow-hidden rounded-md px-2 text-left transition-all hover:h-[28px] hover:brightness-110 active:cursor-grabbing anim-rise"
                        draggable
                        onDragStart={(e) => { e.dataTransfer.setData("text/task", t.id); e.dataTransfer.effectAllowed = "move"; }}
                        style={{
                          left: x + 4, width: w,
                          background: `color-mix(in srgb, ${color} ${overdue ? 30 : 20}%, var(--bg-3))`,
                          border: `1px solid color-mix(in srgb, ${color} 55%, transparent)`,
                          animationDelay: `${ti * 50}ms`,
                        }}
                        onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}
                        title={`${t.title} · до ${new Date(t.due!).toLocaleDateString("ru-RU")} · перетащите на другой день`}
                      >
                        <span className="h-1.5 w-1.5 flex-none rounded-full" style={{ background: overdue ? "var(--danger)" : color }} />
                        <span className="truncate text-[12px] font-semibold" style={{ color: "var(--text)" }}>{t.title}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}