import { useMemo } from "react";
import {
  Sunrise, Moon, CalendarRange, Gauge, ArrowRight, CheckCircle2, Clock, AlertTriangle,
  CalendarCheck, BellRing, Flag, CalendarClock, RotateCcw, Hourglass, Repeat,
} from "lucide-react";
import { useStore } from "../store";
import { buildPeriodReport } from "../utils/analytics";
import { startOfDay, fmtMin, fmtDate, fmtTime, relTime, DAY } from "../utils/date";
import { PRIORITY_META } from "../types";
import { Bar } from "../components/ui";

const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many;

export default function OverviewView() {
  const { state, dispatch, api } = useStore();
  const now = Date.now();
  const today = startOfDay(now);
  const tomorrow = today + DAY;

  const data = useMemo(() => {
    const alive = state.tasks.filter((t) => !t.deletedAt && !t.archived);
    const active = alive.filter((t) => t.status !== "done");
    const doneToday = alive.filter((t) => t.status === "done" && t.completedAt !== null && t.completedAt >= today && t.completedAt < tomorrow);
    // План на сегодня: запланировано на сегодня/раньше или дедлайн сегодня/раньше.
    const plannedToday = active.filter(
      (t) => (t.planDate != null && t.planDate < tomorrow) || (t.due !== null && t.due < tomorrow)
    );
    const overdue = active.filter((t) => t.due !== null && t.due < now);
    const overduePlan = active.filter((t) => t.planDate != null && t.planDate < today);
    const doneWithoutPlan = doneToday.filter((t) => t.planDate == null || t.planDate >= tomorrow);
    const plannedTomorrow = active.filter((t) => t.planDate != null && t.planDate >= tomorrow && t.planDate < tomorrow + DAY);
    const inSomeday = active.filter((t) => t.due === null && t.planDate === null);
    const withReminder = active.filter((t) => t.reminderAt != null || t.reminderMin != null);
    const estimate = plannedToday.reduce((a, t) => a + (t.estimateMin ?? 0), 0);
    const unestimated = plannedToday.filter((t) => !t.estimateMin).length;
    const doneEstimate = doneToday.reduce((a, t) => a + (t.estimateMin ?? 0), 0);
    const tomorrowEstimate = plannedTomorrow.reduce((a, t) => a + (t.estimateMin ?? 0), 0);
    // Задачи, которые «пробуксовывают»: переносились 2+ раза.
    const slipping = active.filter((t) => (t.rescheduleCount ?? 0) >= 2).sort((a, b) => (b.rescheduleCount ?? 0) - (a.rescheduleCount ?? 0));
    return {
      active, doneToday, plannedToday, overdue, overduePlan, doneWithoutPlan, plannedTomorrow, inSomeday,
      withReminder, estimate, unestimated, doneEstimate, tomorrowEstimate, slipping,
    };
  }, [state.tasks, today, tomorrow, now]);

  const week = useMemo(
    () => buildPeriodReport(state.tasks, state.sessions, state.projects, "week", now),
    [state.tasks, state.sessions, state.projects, now]
  );
  const dayReport = useMemo(
    () => buildPeriodReport(state.tasks, state.sessions, state.projects, "today", now),
    [state.tasks, state.sessions, state.projects, now]
  );

  const capacity = Math.max(1, state.settings.dayCapacityMin);
  const load = data.estimate / capacity;
  const over = data.estimate > capacity;
  const capH = Math.floor(capacity / 60);
  const capM = capacity % 60;
  const plannedRatio = data.plannedToday.length ? data.doneToday.length / Math.max(1, data.plannedToday.length + data.doneToday.length) : 0;

  const nextPlanned = data.plannedToday
    .slice()
    .sort((a, b) => a.priority - b.priority || (a.due ?? a.planDate ?? 0) - (b.due ?? b.planDate ?? 0))
    .slice(0, 5);
  const openForReview = data.plannedToday
    .slice()
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 6);

  return (
    <div className="space-y-4 pb-10">
      {/* Утренний план */}
      <section className="card anim-rise p-5" aria-label="Утренний план">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--p3) 14%, transparent)", color: "var(--p3)" }}>
            <Sunrise size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[15.5px] font-bold">Утренний план</h2>
            <div className="text-[12.5px]" style={{ color: "var(--muted)" }}>
              {new Date(now).toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })} · на сегодня запланировано {data.plannedToday.length} {plural(data.plannedToday.length, "задача", "задачи", "задач")}
            </div>
          </div>
          <button type="button" className="btn btn-accent !h-9 !text-[13px]" onClick={() => api.navigate({ kind: "today" })}>
            Открыть «Сегодня»<ArrowRight size={13} />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="glass-soft rounded-2xl p-3.5">
            <div className="label flex items-center gap-1.5"><CheckCircle2 size={12} style={{ color: "var(--ok)" }} />Сделано сегодня</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: "var(--ok)" }}>{data.doneToday.length}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
              {data.plannedToday.length ? `${Math.round(plannedRatio * 100)}% от плана` : "плана на день пока нет"}
            </div>
          </div>
          <div className="glass-soft rounded-2xl p-3.5">
            <div className="label flex items-center gap-1.5"><AlertTriangle size={12} style={{ color: data.overdue.length ? "var(--danger)" : "var(--faint)" }} />Просрочено</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: data.overdue.length ? "var(--danger)" : "var(--text)" }}>{data.overdue.length}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
              {data.overduePlan.length ? `из них ${data.overduePlan.length} остались в плане со вчера` : "дедлайны в порядке"}
            </div>
          </div>
          <div className="glass-soft rounded-2xl p-3.5">
            <div className="label flex items-center gap-1.5"><CalendarClock size={12} style={{ color: "var(--p3)" }} />Завтра в плане</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: "var(--p3)" }}>{data.plannedTomorrow.length}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
              {data.tomorrowEstimate ? `оценка ${fmtMin(data.tomorrowEstimate)}` : "оценок пока нет"}
            </div>
          </div>
        </div>

        {nextPlanned.length > 0 && (
          <div className="mt-3.5">
            <div className="label mb-1.5">С чего начать</div>
            <div className="grid gap-1.5 lg:grid-cols-2">
              {nextPlanned.map((t) => (
                <div key={t.id} className="flex items-center gap-2 rounded-xl px-2.5 py-2" style={{ background: "var(--bg-3)" }}>
                  <span className="h-2 w-2 flex-none rounded-full" style={{ background: PRIORITY_META[t.priority].color }} />
                  <button
                    type="button"
                    className="min-w-0 flex-1 truncate text-left text-[13.5px] font-medium hover:underline"
                    title="Открыть задачу"
                    onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}
                  >
                    {t.title}
                  </button>
                  {t.due !== null && (
                    <span className="flex-none font-mono text-[11.5px]" style={{ color: t.due < now ? "var(--danger)" : "var(--muted)" }}>
                      {t.due < today ? fmtDate(t.due) : fmtTime(t.due)}
                    </span>
                  )}
                  <button
                    type="button"
                    className="icon-btn !h-7 !w-7 flex-none"
                    title="Выполнить"
                    aria-label={`Выполнить: ${t.title}`}
                    onClick={() => api.toggleTask(t.id)}
                  >
                    <CheckCircle2 size={14} style={{ color: "var(--ok)" }} />
                  </button>
                </div>
              ))}
            </div>
            {data.plannedToday.length > nextPlanned.length && (
              <button type="button" className="btn btn-ghost mt-1.5 !h-7 !px-2 !text-[12.5px]" onClick={() => api.navigate({ kind: "today" })}>
                Ещё {data.plannedToday.length - nextPlanned.length} в плане на сегодня
              </button>
            )}
          </div>
        )}
        {data.plannedToday.length === 0 && (
          <div className="mt-3.5 rounded-xl px-3 py-2.5 text-[13px]" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
            На сегодня ничего не запланировано. Откройте «Когда-нибудь» или «План» и поставьте 1–3 задачи в план на сегодня — этого достаточно для хорошего дня.
          </div>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Загрузка дня */}
        <section className="card anim-rise p-5" aria-label="Загрузка дня">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }}>
              <Gauge size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[15.5px] font-bold">Загрузка дня</h2>
              <div className="text-[12.5px]" style={{ color: "var(--muted)" }}>сумма оценок в плане против доступного времени</div>
            </div>
            <span className="chip" style={{ background: over ? "color-mix(in srgb, var(--danger) 14%, transparent)" : "color-mix(in srgb, var(--ok) 14%, transparent)", color: over ? "var(--danger)" : "var(--ok)" }}>
              {over ? "перегруз" : "в пределах дня"}
            </span>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="font-display text-[28px] font-bold leading-none" style={{ color: over ? "var(--danger)" : "var(--accent-text)" }}>{fmtMin(data.estimate)}</div>
              <div className="mt-1 text-[12.5px]" style={{ color: "var(--muted)" }}>
                оценено из {capH} ч{capM ? ` ${capM} мин` : ""} доступного времени
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[16px] font-semibold">{Math.round(load * 100)}%</div>
              <div className="text-[12px]" style={{ color: "var(--faint)" }}>{data.plannedToday.length} {plural(data.plannedToday.length, "задача", "задачи", "задач")} в плане</div>
            </div>
          </div>
          <Bar value={Math.min(1.5, load) / 1.5} color={over ? "var(--danger)" : "var(--ok)"} className="mt-3 !h-[8px]" />
          <div className="mt-1.5 flex justify-between font-mono text-[11px]" style={{ color: "var(--faint)" }}>
            <span>0</span>
            <span style={{ left: "66%" }}>доступно {capH} ч</span>
          </div>

          <div className="mt-3 space-y-1.5 text-[13px]" style={{ color: "var(--muted)" }}>
            {over ? (
              <div className="rounded-xl px-3 py-2.5" style={{ background: "color-mix(in srgb, var(--danger) 10%, transparent)", color: "var(--text)" }}>
                Оценок на <b>{fmtMin(data.estimate - capacity)}</b> больше, чем времени. Перенесите 1–2 задачи на завтра или сократите объём — иначе день закончится с чувством недоделанного.
              </div>
            ) : data.estimate === 0 ? (
              <div className="rounded-xl px-3 py-2.5" style={{ background: "var(--bg-3)" }}>
                У задач в плане нет оценок. Поставьте оценку в редакторе задачи — и «Обзор» покажет, влезает ли день.
              </div>
            ) : (
              <div className="rounded-xl px-3 py-2.5" style={{ background: "var(--bg-3)" }}>
                Запас времени: <b style={{ color: "var(--ok)" }}>{fmtMin(capacity - data.estimate)}</b>. {data.unestimated > 0 ? `Без оценки: ${data.unestimated} ${plural(data.unestimated, "задача", "задачи", "задач")}.` : "У всех задач в плане есть оценка."}
              </div>
            )}
            {over && data.unestimated > 0 && (
              <div className="text-[12px]" style={{ color: "var(--faint)" }}>Без оценки: {data.unestimated} {plural(data.unestimated, "задача", "задачи", "задач")} — реальная загрузка может быть больше.</div>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" className="btn btn-outline !h-8 !text-[12.5px]" onClick={() => api.navigate({ kind: "settings" })}>
                <Hourglass size={12} />Доступное время: {capH} ч{capM ? ` ${capM} мин` : ""}
              </button>
              <button type="button" className="btn btn-ghost !h-8 !text-[12.5px]" onClick={() => api.navigate({ kind: "upcoming" })}>
                <CalendarRange size={12} />Посмотреть план
              </button>
            </div>
          </div>
        </section>

        {/* Вечерний разбор */}
        <section className="card anim-rise p-5" aria-label="Вечерний разбор">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--p1) 14%, transparent)", color: "var(--p1)" }}>
              <Moon size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[15.5px] font-bold">Вечерний разбор</h2>
              <div className="text-[12.5px]" style={{ color: "var(--muted)" }}>закрыть день: отметить сделанное и решить судьбу незакрытого</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl p-2.5" style={{ background: "color-mix(in srgb, var(--ok) 9%, var(--bg-3))" }}>
              <div className="font-mono text-[19px] font-bold" style={{ color: "var(--ok)" }}>{dayReport.done}</div>
              <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>сделано</div>
            </div>
            <div className="rounded-xl p-2.5" style={{ background: "var(--bg-3)" }}>
              <div className="font-mono text-[19px] font-bold">{data.doneToday.length ? fmtMin(data.doneEstimate) : "0"}</div>
              <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>оценка сделанного</div>
            </div>
            <div className="rounded-xl p-2.5" style={{ background: "var(--bg-3)" }}>
              <div className="font-mono text-[19px] font-bold">{fmtMin(dayReport.totalMin)}</div>
              <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>времени в работе</div>
            </div>
            <div className="rounded-xl p-2.5" style={{ background: "var(--bg-3)" }}>
              <div className="font-mono text-[19px] font-bold" style={{ color: data.doneWithoutPlan.length ? "var(--accent-text)" : undefined }}>{data.doneWithoutPlan.length}</div>
              <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>вне плана</div>
            </div>
          </div>

          {openForReview.length > 0 ? (
            <>
              <div className="label mb-1.5 mt-3.5">Осталось в плане на сегодня · {data.plannedToday.length}</div>
              <div className="space-y-1">
                {openForReview.map((t) => (
                  <div key={t.id} className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5" style={{ background: "var(--bg-3)" }}>
                    <button
                      type="button"
                      className="min-w-0 flex-1 truncate text-left text-[13.5px] hover:underline"
                      title="Открыть задачу"
                      onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}
                    >
                      {t.title}
                    </button>
                    <button type="button" className="icon-btn !h-7 !w-7" title="Запланировать на завтра" aria-label={`Перенести план на завтра: ${t.title}`} onClick={() => dispatch({ type: "task/plan", ids: [t.id], planDate: tomorrow })}>
                      <ArrowRight size={13} />
                    </button>
                    <button type="button" className="icon-btn !h-7 !w-7" title="Готово" aria-label={`Выполнить: ${t.title}`} onClick={() => api.toggleTask(t.id)}>
                      <CheckCircle2 size={13} style={{ color: "var(--ok)" }} />
                    </button>
                  </div>
                ))}
              </div>
              {data.plannedToday.length > openForReview.length && (
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--faint)" }}>…и ещё {data.plannedToday.length - openForReview.length} в разделе «Сегодня»</div>
              )}
              {data.plannedToday.length > 1 && (
                <button
                  type="button"
                  className="btn btn-outline mt-2 !h-8 !text-[12.5px]"
                  onClick={() => dispatch({ type: "task/plan", ids: data.plannedToday.map((t) => t.id), planDate: tomorrow })}
                >
                  <CalendarCheck size={12} />Перенести весь план на завтра
                </button>
              )}
            </>
          ) : (
            <div className="mt-3.5 rounded-xl px-3 py-2.5 text-[13px]" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
              {data.doneToday.length > 0
                ? `План на сегодня закрыт: ${data.doneToday.length} ${plural(data.doneToday.length, "задача выполнена", "задачи выполнены", "задач выполнено")}${data.doneWithoutPlan.length ? `, из них ${data.doneWithoutPlan.length} вне плана` : ""}. Загляните в «Когда-нибудь» и выберите задачи на завтра.`
                : "На сегодня плана нет — разбор проводить нечего. Можно спокойно завершить день."}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: "var(--faint)" }}>
            <span className="inline-flex items-center gap-1"><Repeat size={11} />Переносились 2+ раза: {data.slipping.length}</span>
            {data.slipping.slice(0, 2).map((t) => (
              <button key={t.id} type="button" className="chip" style={{ background: "color-mix(in srgb, var(--warn) 14%, transparent)", color: "var(--text)" }} title="Открыть задачу" onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}>
                {t.title} ×{t.rescheduleCount}
              </button>
            ))}
            {data.slipping.length > 0 && (
              <span>— может, разбить на шаги или вернуть в «Когда-нибудь»?</span>
            )}
          </div>
        </section>
      </div>

      {/* Недельное ревью */}
      <section className="card anim-rise p-5" aria-label="Недельное ревью">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }}>
            <CalendarRange size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[15.5px] font-bold">Недельное ревью</h2>
            <div className="text-[12.5px]" style={{ color: "var(--muted)" }}>
              {fmtDate(week.from)} — {fmtDate(week.to)} · последние 7 дней
            </div>
          </div>
          <button type="button" className="btn btn-ghost !h-8 !text-[12.5px]" onClick={() => api.navigate({ kind: "analytics" })}>
            Вся аналитика<ArrowRight size={12} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="glass-soft rounded-2xl p-3">
            <div className="label flex items-center gap-1.5"><CheckCircle2 size={11} style={{ color: "var(--ok)" }} />Сделано</div>
            <div className="mt-1 font-display text-[22px] font-bold leading-none" style={{ color: "var(--ok)" }}>{week.done}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>задач за неделю</div>
          </div>
          <div className="glass-soft rounded-2xl p-3">
            <div className="label flex items-center gap-1.5"><Clock size={11} style={{ color: "var(--p3)" }} />В работе</div>
            <div className="mt-1 font-display text-[22px] font-bold leading-none" style={{ color: "var(--p3)" }}>{fmtMin(week.totalMin)}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>фокус {fmtMin(week.focusMin)} · трекинг {fmtMin(week.trackedMin)}</div>
          </div>
          <div className="glass-soft rounded-2xl p-3">
            <div className="label flex items-center gap-1.5"><AlertTriangle size={11} style={{ color: week.overdue ? "var(--danger)" : "var(--faint)" }} />Просрочено</div>
            <div className="mt-1 font-display text-[22px] font-bold leading-none" style={{ color: week.overdue ? "var(--danger)" : "var(--text)" }}>{week.overdue}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>сейчас за дедлайном</div>
          </div>
          <div className="glass-soft rounded-2xl p-3">
            <div className="label flex items-center gap-1.5"><BellRing size={11} style={{ color: "var(--accent-text)" }} />Контроль</div>
            <div className="mt-1 font-display text-[22px] font-bold leading-none">{data.withReminder.length}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>задач с напоминанием · когда-нибудь: {data.inSomeday.length}</div>
          </div>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div>
            <div className="label mb-1.5">Куда ушло время за неделю</div>
            {week.byProject.length === 0 ? (
              <div className="rounded-xl px-3 py-2.5 text-[13px]" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
                За неделю нет учтённого времени: запускайте таймер на задаче или помодоро — здесь появится разбивка по проектам.
              </div>
            ) : (
              <div className="space-y-1.5">
                {week.byProject.slice(0, 5).map((p) => (
                  <div key={p.id ?? "none"} className="flex items-center gap-2 text-[12.5px]">
                    <span className="h-2 w-2 flex-none rounded-full" style={{ background: p.color }} />
                    <span className="w-[120px] flex-none truncate">{p.name}</span>
                    <Bar value={p.minutes / Math.max(1, week.byProject[0].minutes)} color={p.color} className="flex-1" />
                    <span className="w-[64px] flex-none text-right font-mono" style={{ color: "var(--muted)" }}>{fmtMin(p.minutes)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="label mb-1.5">Топ переносов — что стоит упростить</div>
            {week.topRescheduled.length === 0 ? (
              <div className="rounded-xl px-3 py-2.5 text-[13px]" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
                На этой неделе задачи не переносились — отличный знак. Держите тот же темп.
              </div>
            ) : (
              <div className="space-y-1">
                {week.topRescheduled.map((t) => (
                  <div key={t.id} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px]" style={{ background: "var(--bg-3)" }}>
                    <RotateCcw size={12} style={{ color: "var(--warn)" }} />
                    <button
                      type="button"
                      className="min-w-0 flex-1 truncate text-left hover:underline"
                      title="Открыть задачу"
                      onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}
                    >
                      {t.title}
                    </button>
                    <span className="chip" style={{ background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }}>×{t.count}</span>
                    <button
                      type="button"
                      className="btn btn-ghost !h-7 !px-2 !text-[12px]"
                      title="Вернуть в «Когда-нибудь» и убрать срок с плана"
                      onClick={() => {
                        dispatch({ type: "task/plan", ids: [t.id], planDate: null });
                        dispatch({ type: "task/update", id: t.id, patch: { due: null } });
                        api.toast("Задача возвращена в «Когда-нибудь»", "info");
                      }}
                    >
                      <Flag size={11} />В бэклог
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 text-[12px]" style={{ color: "var(--faint)" }}>
          Ревью обновляется в реальном времени: {relTime(now)}. Дедлайны и планы — в разделах «План» и «Сегодня».
        </div>
      </section>
    </div>
  );
}
