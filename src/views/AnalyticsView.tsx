import { useMemo, useState } from "react";
import { Flame, CheckCircle2, Timer, Trophy, Flag, Zap, Medal, Crown, Brain, Sunrise, Moon, Rocket, Lock, AlertTriangle, History } from "lucide-react";
import { useStore } from "../store";
import { buildDaily, computeStreak, achStats, ACHIEVEMENTS, buildPeriodReport, type ReportPeriod } from "../utils/analytics";
import { fmtDate, fmtMin, relTime, startOfDay } from "../utils/date";
import { Bar } from "../components/ui";

const ACH_ICONS: Record<string, React.ReactNode> = {
  flag: <Flag size={18} />, zap: <Zap size={18} />, medal: <Medal size={18} />, trophy: <Trophy size={18} />,
  flame: <Flame size={18} />, crown: <Crown size={18} />, timer: <Timer size={18} />, brain: <Brain size={18} />,
  sunrise: <Sunrise size={18} />, moon: <Moon size={18} />, rocket: <Rocket size={18} />,
};

function heatColor(v: number, max: number): string {
  if (v === 0) return "color-mix(in srgb, var(--text) 6%, transparent)";
  const a = 0.25 + 0.75 * Math.min(1, v / Math.max(3, max));
  return `color-mix(in srgb, var(--accent) ${Math.round(a * 100)}%, transparent)`;
}

export default function AnalyticsView() {
  const { state, dispatch } = useStore();
  const daily = useMemo(() => buildDaily(state.tasks, state.sessions, 112), [state.tasks, state.sessions]);
  const stats = useMemo(() => achStats(state.tasks, state.sessions, daily), [state.tasks, state.sessions, daily]);
  const streak = useMemo(() => computeStreak(state.tasks), [state.tasks]);
  const [period, setPeriod] = useState<ReportPeriod>("today");
  const report = useMemo(
    () => buildPeriodReport(state.tasks, state.sessions, state.projects, period),
    [state.tasks, state.sessions, state.projects, period]
  );
  const reportMax = Math.max(1, ...report.byProject.map((p) => p.minutes));

  const today = startOfDay(Date.now());
  const week = daily.slice(-7);
  const weekDone = week.reduce((a, d) => a + d.done, 0);
  const weekFocus = week.reduce((a, d) => a + d.focusMin, 0);
  const todayStat = daily[daily.length - 1];
  const maxDone = Math.max(1, ...daily.map((d) => d.done));

  const bars = daily.slice(-14);
  const maxBar = Math.max(1, ...bars.map((b) => b.done));

  const byProject = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of state.tasks) {
      if (t.deletedAt || t.trackedSec === 0) continue;
      const key = t.projectId ?? "none";
      m.set(key, (m.get(key) ?? 0) + t.trackedSec);
    }
    return [...m.entries()]
      .map(([id, sec]) => ({ id, sec, name: state.projects.find((p) => p.id === id)?.name ?? "Без проекта", color: state.projects.find((p) => p.id === id)?.color ?? "#8b93a7" }))
      .sort((a, b) => b.sec - a.sec);
  }, [state.tasks, state.projects]);
  const totalTracked = byProject.reduce((a, x) => a + x.sec, 0);

  // heatmap: колонки-недели
  const weeks = useMemo(() => {
    const cols: (typeof daily)[] = [];
    // выравниваем на понедельник
    const first = daily[0];
    const pad = (new Date(first.date).getDay() + 6) % 7;
    const padded: (typeof daily[number] | null)[] = [...Array(pad).fill(null), ...daily];
    for (let i = 0; i < padded.length; i += 7) cols.push(padded.slice(i, i + 7) as typeof daily);
    return cols;
  }, [daily]);

  const recentSessions = state.sessions.filter((s) => s.kind === "focus").slice(-5).reverse();

  const StatCard = ({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string; sub: string; color: string }) => (
    <div className="card p-4 anim-rise">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `color-mix(in srgb, ${color} 13%, transparent)`, color }}>{icon}</span>
        <span className="label">{label}</span>
      </div>
      <div className="mt-2.5 font-display text-[26px] font-bold leading-none" style={{ color }}>{value}</div>
      <div className="mt-1.5 text-[12.5px]" style={{ color: "var(--muted)" }}>{sub}</div>
    </div>
  );

  let donutAcc = 0;
  const R = 52, CIRC = 2 * Math.PI * R;

  return (
    <div className="space-y-4 pb-10">
      {!state.settings.gamification && (
        <button className="btn btn-outline" onClick={() => dispatch({ type: "settings", patch: { gamification: true } })}>
          <Trophy size={15} />Показать серию дней, карту активности и достижения
        </button>
      )}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {state.settings.gamification && <StatCard icon={<Flame size={15} />} label="Streak" value={`${streak} дн`} sub="дней подряд с завершённой задачей" color="var(--p2)" />}
        <StatCard icon={<CheckCircle2 size={15} />} label="Сегодня" value={`${todayStat?.done ?? 0}`} sub={`${weekDone} за неделю · ${stats.doneTotal} всего`} color="var(--ok)" />
        <StatCard icon={<Timer size={15} />} label="Фокус" value={`${Math.round(weekFocus / 60 * 10) / 10} ч`} sub={`${stats.focusSessions} pomodoro-сессий всего`} color="var(--p3)" />
        {state.settings.gamification && <StatCard icon={<Trophy size={15} />} label="Достижения" value={`${Object.keys(state.unlocked).length}/${ACHIEVEMENTS.length}`} sub="открыто наград" color="var(--accent-text)" />}
      </div>

      {/* Отчёт за день/неделю: сделано, просрочено, время по проектам, топ переносов */}
      <div className="card p-5 anim-rise">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div>
            <div className="font-display text-[14.5px] font-bold">Отчёт · {period === "today" ? "сегодня" : "7 дней"}</div>
            <div className="text-[12.5px]" style={{ color: "var(--muted)" }}>
              {fmtDate(report.from)} — {fmtDate(report.to)}
            </div>
          </div>
          <div className="ml-auto flex rounded-lg border p-[3px]" style={{ borderColor: "var(--line)" }}>
            {(["today", "week"] as ReportPeriod[]).map((p) => (
              <button key={p} className="rounded-md px-3 py-1 text-[12.5px] font-semibold transition-all"
                style={period === p ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                onClick={() => setPeriod(p)}>
                {p === "today" ? "День" : "Неделя"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl p-3.5" style={{ background: "color-mix(in srgb, var(--ok) 8%, var(--bg-3))" }}>
            <div className="flex items-center gap-1.5 label" style={{ color: "var(--ok)" }}><CheckCircle2 size={12} />Сделано</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: "var(--ok)" }}>{report.done}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>задач завершено</div>
          </div>
          <div className="rounded-xl p-3.5" style={{ background: report.overdue ? "color-mix(in srgb, var(--danger) 9%, var(--bg-3))" : "var(--bg-3)" }}>
            <div className="flex items-center gap-1.5 label" style={{ color: report.overdue ? "var(--danger)" : "var(--faint)" }}><AlertTriangle size={12} />Просрочено</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: report.overdue ? "var(--danger)" : "var(--text)" }}>{report.overdue}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>активных с истёкшим сроком</div>
          </div>
          <div className="rounded-xl p-3.5" style={{ background: "var(--bg-3)" }}>
            <div className="flex items-center gap-1.5 label" style={{ color: "var(--p3)" }}><Timer size={12} />Помодоро</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: "var(--p3)" }}>{fmtMin(report.focusMin)}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>фокус-сессии за период</div>
          </div>
          <div className="rounded-xl p-3.5" style={{ background: "var(--bg-3)" }}>
            <div className="flex items-center gap-1.5 label" style={{ color: "var(--p1)" }}><History size={12} />Трекинг</div>
            <div className="mt-1 font-display text-[24px] font-bold leading-none" style={{ color: "var(--p1)" }}>{fmtMin(report.trackedMin)}</div>
            <div className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>учтено таймером задач</div>
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div>
            <div className="label mb-2">Куда ушло время</div>
            {report.byProject.length === 0 ? (
              <div className="rounded-lg border border-dashed px-3 py-4 text-center text-[12.5px]" style={{ borderColor: "var(--line)", color: "var(--faint)" }}>
                За этот период время ещё не учитывалось
              </div>
            ) : (
              <div className="space-y-2">
                {report.byProject.slice(0, 6).map((p) => (
                  <div key={p.id ?? "none"} className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 flex-none rounded-[4px]" style={{ background: p.color }} />
                    <span className="w-[110px] flex-none truncate text-[13px]" title={p.name}>{p.name}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: "var(--bg-3)" }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.max(3, (p.minutes / reportMax) * 100)}%`, background: p.color }} />
                    </div>
                    <span className="w-[58px] flex-none text-right font-mono text-[12px]" style={{ color: "var(--muted)" }}>{fmtMin(p.minutes)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="label mb-2">Чаще всего переносились</div>
            {report.topRescheduled.length === 0 ? (
              <div className="rounded-lg border border-dashed px-3 py-4 text-center text-[12.5px]" style={{ borderColor: "var(--line)", color: "var(--faint)" }}>
                Переносов срока пока не было — так держать
              </div>
            ) : (
              <div className="space-y-1.5">
                {report.topRescheduled.map((t, i) => (
                  <button key={t.id} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[var(--bg-3)]"
                    onClick={() => dispatch({ type: "ui", patch: { selectedTaskId: t.id } })}>
                    <span className="grid h-5 w-5 flex-none place-items-center rounded-md font-mono text-[11px] font-bold"
                      style={{ background: i === 0 ? "color-mix(in srgb, var(--p2) 18%, transparent)" : "var(--bg-3)", color: i === 0 ? "var(--p2)" : "var(--faint)" }}>
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px]">{t.title}</span>
                    <span className="chip flex-none" style={{ background: "color-mix(in srgb, var(--p2) 13%, transparent)", color: "var(--p2)" }}>× {t.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {state.settings.gamification && <div className="card p-5 anim-rise">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="font-display text-[14.5px] font-bold">Тепловая карта активности</div>
            <div className="text-[12.5px]" style={{ color: "var(--muted)" }}>последние 16 недель</div>
          </div>
          <div className="flex items-center gap-1 text-[12px]" style={{ color: "var(--faint)" }}>
            меньше
            {[0, 1, 2, 3, 4].map((v) => <span key={v} className="h-[10px] w-[10px] rounded-[3px]" style={{ background: heatColor(v, 4) }} />)}
            больше
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="flex gap-[3px]" style={{ minWidth: weeks.length * 15 }}>
            {weeks.map((w, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }).map((_, di) => {
                  const d = w[di];
                  if (!d) return <span key={di} className="h-[12px] w-[12px]" />;
                  return (
                    <span key={di} className="heat-cell relative h-[12px] w-[12px] rounded-[3px]"
                      style={{ background: heatColor(d.done, maxDone) }}
                      title={`${fmtDate(d.date)} — ${d.done} задач · ${d.focusMin} мин фокуса`} />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      }

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="card p-5 lg:col-span-3 anim-rise">
          <div className="mb-4 flex items-baseline justify-between">
            <div className="font-display text-[14.5px] font-bold">Задачи за 14 дней</div>
            <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>макс {maxBar}/день</span>
          </div>
          <div className="flex h-[150px] items-end gap-[6px]">
            {bars.map((b, i) => (
              <div key={b.key} className="group relative flex-1">
                <div
                  className="w-full rounded-t-[5px] transition-all group-hover:brightness-125"
                  style={{
                    height: Math.max(4, (b.done / maxBar) * 140),
                    background: b.date === today ? "var(--accent)" : `color-mix(in srgb, var(--accent) ${30 + (b.done / maxBar) * 45}%, var(--bg-3))`,
                    transformOrigin: "bottom", animation: `barGrow .5s ${i * 40}ms cubic-bezier(.22,1,.36,1) both`,
                  }}
                  title={`${fmtDate(b.date)} — ${b.done}`}
                />
                <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded px-1.5 py-0.5 font-mono text-[11px] opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "var(--bg-3)", color: "var(--text)" }}>{b.done}</div>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-[6px]">
            {bars.map((b) => (
              <div key={b.key} className="flex-1 text-center font-mono text-[8.5px]" style={{ color: b.date === today ? "var(--accent-text)" : "var(--faint)" }}>
                {new Date(b.date).getDate()}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 lg:col-span-2 anim-rise">
          <div className="font-display mb-3 text-[14.5px] font-bold">Время по проектам</div>
          <div className="flex items-center gap-5">
            <svg width="130" height="130" viewBox="0 0 130 130" className="flex-none">
              <circle cx="65" cy="65" r={R} fill="none" stroke="color-mix(in srgb, var(--text) 7%, transparent)" strokeWidth="14" />
              {byProject.map((p) => {
                const frac = totalTracked ? p.sec / totalTracked : 0;
                const el = (
                  <circle key={p.id} cx="65" cy="65" r={R} fill="none" stroke={p.color} strokeWidth="14"
                    strokeDasharray={`${Math.max(0, frac * CIRC - 2)} ${CIRC}`}
                    strokeDashoffset={-donutAcc * CIRC}
                    transform="rotate(-90 65 65)" strokeLinecap="butt">
                    <title>{p.name}: {Math.round(p.sec / 60)} мин</title>
                  </circle>
                );
                donutAcc += frac;
                return el;
              })}
              <text x="65" y="61" textAnchor="middle" fill="var(--text)" fontSize="17" fontWeight="700" fontFamily="JetBrains Mono">{Math.round(totalTracked / 3600)}ч</text>
              <text x="65" y="78" textAnchor="middle" fill="var(--faint)" fontSize="9">всего</text>
            </svg>
            <div className="min-w-0 flex-1 space-y-2">
              {byProject.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center gap-2 text-[13px]">
                  <span className="h-2.5 w-2.5 flex-none rounded-[4px]" style={{ background: p.color }} />
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="font-mono text-[12px]" style={{ color: "var(--muted)" }}>{Math.round(p.sec / 60)}м</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {state.settings.gamification && <div className="card p-5 anim-rise">
        <div className="mb-4 flex items-baseline justify-between">
          <div className="font-display text-[14.5px] font-bold">Достижения</div>
          <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>открываются по мере работы</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {ACHIEVEMENTS.map((a, i) => {
            const unlockedAt = state.unlocked[a.id];
            const val = Math.min(a.goal, a.value(stats));
            return (
              <div key={a.id} className="rounded-xl border p-3.5 transition-transform hover:-translate-y-[2px] anim-rise"
                style={{
                  animationDelay: `${i * 35}ms`,
                  borderColor: unlockedAt ? `color-mix(in srgb, ${a.color} 40%, transparent)` : "var(--line)",
                  background: unlockedAt ? `color-mix(in srgb, ${a.color} 8%, var(--glass-bg-soft))` : "var(--glass-bg-soft)",
                  opacity: unlockedAt ? 1 : 0.75,
                }}>
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-lg"
                    style={{
                      background: unlockedAt ? `color-mix(in srgb, ${a.color} 18%, transparent)` : "var(--bg-3)",
                      color: unlockedAt ? a.color : "var(--faint)",
                      boxShadow: unlockedAt ? `0 0 16px -4px color-mix(in srgb, ${a.color} 60%, transparent)` : "none",
                    }}>
                    {unlockedAt ? ACH_ICONS[a.icon] : <Lock size={15} />}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-bold">{a.title}</div>
                    <div className="truncate text-[12px]" style={{ color: "var(--muted)" }}>{a.desc}</div>
                  </div>
                </div>
                {unlockedAt
                  ? <div className="mt-2.5 font-mono text-[11px]" style={{ color: a.color }}>открыто · {relTime(unlockedAt)}</div>
                  : <div className="mt-2.5 flex items-center gap-2"><Bar value={val / a.goal} className="flex-1 !h-[4px]" /><span className="font-mono text-[11px]" style={{ color: "var(--faint)" }}>{val}/{a.goal}</span></div>}
              </div>
            );
          })}
        </div>
      </div>

      }

      {recentSessions.length > 0 && (
        <div className="card p-5 anim-rise">
          <div className="font-display mb-3 text-[14.5px] font-bold">Последние сессии фокуса</div>
          <div className="space-y-2">
            {recentSessions.map((s) => (
              <div key={s.id} className="flex items-center gap-3 text-[13.5px]">
                <Timer size={13} style={{ color: "var(--p1)" }} />
                <span className="min-w-0 flex-1 truncate">{s.taskTitle}</span>
                <span className="chip" style={{ background: "color-mix(in srgb, var(--p1) 12%, transparent)", color: "var(--p1)" }}>{fmtMin(s.minutes)}</span>
                <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>{relTime(s.start)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}