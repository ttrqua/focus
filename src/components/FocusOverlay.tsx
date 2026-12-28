import { useEffect, useMemo } from "react";
import { Minimize2, Play, Pause, SkipForward, RotateCcw, Flame, Coffee, Volume2, VolumeX } from "lucide-react";
import { useStore } from "../store";
import { fmtClock } from "../utils/date";

export default function FocusOverlay() {
  const { state, dispatch } = useStore();
  const open = state.focusMode;
  const p = state.pomo;
  const s = state.settings;

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch({ type: "ui", patch: { focusMode: false } });
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === " " && tag !== "SELECT" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "BUTTON") {
        e.preventDefault();
        dispatch({ type: "pomo", op: p.running ? "pause" : "start" });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, p.running, dispatch]);

  const total = (p.phase === "focus" ? s.focusMin : p.phase === "break" ? s.breakMin : s.longBreakMin) * 60;
  const frac = total > 0 ? p.remaining / total : 0;
  const R = 130;
  const C = 2 * Math.PI * R;
  const task = state.tasks.find((t) => t.id === p.taskId);
  const activeTasks = useMemo(() => state.tasks.filter((t) => !t.deletedAt && !t.archived && t.status !== "done").slice(0, 40), [state.tasks]);
  const todaySessions = state.sessions.filter((x) => x.kind === "focus" && new Date(x.start).toDateString() === new Date().toDateString()).length;
  const phaseColor = p.phase === "focus" ? "var(--accent)" : "var(--ok)";

  if (!open) return null;

  return (
    <div className="anim-fade fixed inset-0 z-[65] flex flex-col items-center justify-center overflow-hidden px-6"
      style={{ background: "color-mix(in srgb, var(--bg) 78%, transparent)", WebkitBackdropFilter: "blur(30px) saturate(150%)", backdropFilter: "blur(30px) saturate(150%)" }}>
      {/* фоновое свечение и частицы */}
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(700px 500px at 50% 42%, color-mix(in srgb, ${phaseColor} 10%, transparent), transparent 70%)` }} />
      {[12, 28, 47, 63, 81, 90].map((x, i) => (
        <span key={i} className="pointer-events-none absolute h-1 w-1 rounded-full" style={{ left: `${x}%`, top: `${18 + ((i * 37) % 60)}%`, background: phaseColor, opacity: 0.35, animation: `floaty ${5 + i}s ease-in-out infinite`, animationDelay: `${i * 0.7}s` }} />
      ))}

      <div className="absolute right-5 top-5 flex items-center gap-2">
        <button className="icon-btn" onClick={() => dispatch({ type: "settings", patch: { sound: !s.sound } })} title="Звук">
          {s.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button className="btn btn-outline" onClick={() => dispatch({ type: "ui", patch: { focusMode: false } })}>
          <Minimize2 size={14} />Выйти<span className="kbd">esc</span>
        </button>
      </div>

      <div className="mb-5 flex items-center gap-2">
        {p.phase === "focus" ? <Flame size={16} style={{ color: phaseColor }} /> : <Coffee size={16} style={{ color: phaseColor }} />}
        <span className="label" style={{ color: phaseColor }}>
          {p.phase === "focus" ? "глубокий фокус" : p.phase === "break" ? "короткий перерыв" : "длинный перерыв"}
        </span>
        <span className="font-mono text-[12px]" style={{ color: "var(--faint)" }}>цикл {p.cycle + 1} · сегодня {todaySessions} сессий</span>
      </div>

      <div className="relative">
        <svg width="300" height="300" viewBox="0 0 300 300">
          <circle cx="150" cy="150" r={R} fill="none" stroke="color-mix(in srgb, var(--text) 8%, transparent)" strokeWidth="6" />
          <circle
            cx="150" cy="150" r={R} fill="none"
            stroke={phaseColor} strokeWidth="6" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - frac)}
            transform="rotate(-90 150 150)"
            style={{ transition: "stroke-dashoffset 0.5s linear", filter: `drop-shadow(0 0 10px color-mix(in srgb, ${phaseColor} 60%, transparent))` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-[64px] font-bold tabular-nums leading-none tracking-tight">{fmtClock(p.remaining)}</span>
          <span className="mt-2 text-[12.5px]" style={{ color: "var(--muted)" }}>{p.running ? "идёт отсчёт" : "пауза · пробел — старт"}</span>
        </div>
      </div>

      <div className="mt-6 w-full max-w-[380px]">
        <select
          className="input text-center"
          value={p.taskId ?? ""}
          onChange={(e) => dispatch({ type: "pomo/task", taskId: e.target.value || null })}
        >
          <option value="">Свободный фокус — без задачи</option>
          {activeTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
        {task && <div className="mt-2 text-center text-[12.5px]" style={{ color: "var(--faint)" }}>сессия запишется в time tracking задачи</div>}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button className="icon-btn !h-11 !w-11" title="Сброс" onClick={() => dispatch({ type: "pomo", op: "reset" })}><RotateCcw size={17} /></button>
        <button
          className="btn btn-accent !h-13 !rounded-full !px-8 !text-[14px]"
          style={{ height: 52 }}
          onClick={() => dispatch({ type: "pomo", op: p.running ? "pause" : "start" })}
        >
          {p.running ? <Pause size={17} /> : <Play size={17} />}
          {p.running ? "Пауза" : "Старт"}
        </button>
        <button className="icon-btn !h-11 !w-11" title="Пропустить фазу" onClick={() => dispatch({ type: "pomo", op: "skip" })}><SkipForward size={17} /></button>
      </div>

      <div className="mt-7 flex items-center gap-2">
        {Array.from({ length: s.cyclesBeforeLong }).map((_, i) => (
          <span key={i} className="h-2 w-2 rounded-full transition-colors" style={{ background: i < p.cycle % s.cyclesBeforeLong ? phaseColor : "color-mix(in srgb, var(--text) 14%, transparent)" }} />
        ))}
        <span className="ml-2 font-mono text-[12px]" style={{ color: "var(--faint)" }}>{s.focusMin}/{s.breakMin} · длинный {s.longBreakMin} после {s.cyclesBeforeLong}</span>
      </div>
    </div>
  );
}