import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, MicOff, AlertTriangle, Check, Terminal, Sparkles, CalendarClock, Flag, Repeat, Hourglass, Hash, FolderOpen } from "lucide-react";
import { useStore } from "../store";
import { parseTask, parseCommand, COMMAND_HINTS } from "../parser";
import { isDesktop, WhisperRecognizer } from "../desktop";
import { Modal, CloseBtn } from "./ui";
import { humanDue, fmtMin } from "../utils/date";
import { PRIORITY_META, RECURRENCE_LABEL } from "../types";

const TASK_EXAMPLES = [
  "Позвонить в банк завтра в 15:00 p1 #дела",
  "Полить цветы каждый день в проект Дом",
  "Отчёт по спринту в пятницу срочно на 2 часа",
  "Йога по понедельникам и средам в 08:00",
];

type Phase = "idle" | "listening" | "processing" | "preview" | "done";

export default function VoiceModal() {
  const { state, dispatch, api } = useStore();
  const open = state.voiceOpen;
  const [phase, setPhase] = useState<Phase>("idle");
  const [text, setText] = useState("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState("");
  const recRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const timers = useRef<number[]>([]);

  const SR = useMemo(() => {
    if (isDesktop) return WhisperRecognizer as unknown as new () => any;
    const w = window as unknown as Record<string, unknown>;
    return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => any) | undefined;
  }, []);

  const close = () => {
    recRef.current?.abort();
    timers.current.forEach(clearTimeout);
    dispatch({ type: "ui", patch: { voiceOpen: false } });
  };

  useEffect(() => {
    if (open) { setPhase("idle"); setText(""); setInput(""); setResult(""); setStep(0); }
    return () => { recRef.current?.abort(); timers.current.forEach(clearTimeout); };
  }, [open]);

  const process = (t: string) => {
    const clean = t.trim();
    if (!clean) return;
    setText(clean);
    setPhase("processing");
    setStep(0);
    [1, 2, 3].forEach((s, i) => timers.current.push(window.setTimeout(() => setStep(s), 260 * (i + 1))));
    timers.current.push(window.setTimeout(() => setPhase("preview"), 260 * 3 + 200));
  };

  const listen = () => {
    if (!SR) { setPhase("idle"); return; }
    try {
      const rec = new SR();
      recRef.current = rec;
      rec.lang = state.settings.whisperLang === "ru" ? "ru-RU" : "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setPhase("listening");
      setBusy(false);
      rec.onprocessing = () => setBusy(true);
      rec.onresult = (e: any) => {
        const t = e.results?.[0]?.[0]?.transcript ?? "";
        process(t);
      };
      rec.onerror = () => { setPhase("idle"); api.toast("Не удалось распознать. Проверьте микрофон и повторите", "warn"); };
      rec.onend = () => setPhase((p) => (p === "listening" ? "idle" : p));
      rec.start();
    } catch {
      setPhase("idle");
    }
  };

  const parsed = useMemo(() => (text ? parseTask(text) : null), [text]);
  const command = useMemo(() => (text ? parseCommand(text) : null), [text]);

  const execute = () => {
    const r = api.handleVoiceText(text);
    setResult(r.kind === "command" ? `Команда выполнена: «${text}»` : `Задача создана: «${r.label}»`);
    setPhase("done");
  };

  const steps = [
    { label: "Речь", icon: <Mic size={11} /> },
    { label: "Текст", icon: <Sparkles size={11} /> },
    { label: "Разбор", icon: <Terminal size={11} /> },
  ];

  return (
    <Modal open={open} onClose={close} width={560}>
      <div className="flex items-center gap-2 border-b px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
        <Mic size={15} style={{ color: "var(--accent-text)" }} />
        <span className="font-display text-[14.5px] font-bold">Голосовой ввод</span>
        <span className="chip" style={{ background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }}>
          <AlertTriangle size={9} />{isDesktop ? "без интернета" : SR ? "нужен интернет" : "микрофон недоступен"}
        </span>
        <span className="ml-auto" /><CloseBtn onClick={close} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="mb-4 rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed" style={{ borderColor: "color-mix(in srgb, var(--p2) 30%, transparent)", background: "color-mix(in srgb, var(--p2) 7%, transparent)", color: "var(--muted)" }}>
          {isDesktop
            ? "Речь распознаётся на этом компьютере моделью Whisper. Запись никуда не отправляется."
            : SR
            ? "Речь распознаёт браузер: запись может передаваться на серверы Microsoft или Google."
            : "Распознавание речи здесь недоступно. Введите фразу текстом."}
        </div>

        {/* Микрофон */}
        <div className="mb-5 flex flex-col items-center">
          <button
            className="relative grid h-20 w-20 place-items-center rounded-full transition-transform hover:scale-105 active:scale-95"
            style={{
              background: phase === "listening" ? "var(--danger)" : "color-mix(in srgb, var(--accent) 16%, transparent)",
              color: phase === "listening" ? "#fff" : "var(--accent-text)",
              boxShadow: phase === "listening" ? "0 0 40px -4px color-mix(in srgb, var(--danger) 70%, transparent)" : "0 0 30px -8px color-mix(in srgb, var(--accent) 50%, transparent)",
            }}
            onClick={() => (phase === "listening" ? recRef.current?.stop() : listen())}
            disabled={!SR}
            title={SR ? "Запись" : "Недоступно в этой среде — используйте ввод ниже"}
          >
            {phase === "listening" && <span className="mic-ring" />}
            {SR ? <Mic size={28} /> : <MicOff size={28} />}
          </button>
          <div className="mt-3 flex h-5 items-end gap-[3px]">
            {phase === "listening"
              ? Array.from({ length: 9 }).map((_, i) => <span key={i} className="eq-bar" style={{ height: 8 + (i % 4) * 4, animationDelay: `${i * 0.09}s` }} />)
              : <span className="text-[13px]" style={{ color: "var(--muted)" }}>
                  {SR ? "Нажмите и говорите · ru-RU" : "Микрофон недоступен — введите фразу"}
                </span>}
          </div>
          {phase === "listening" && <span className="text-[13px] font-semibold" style={{ color: "var(--danger)" }}>{busy ? "Распознаю…" : "Слушаю… нажмите ещё раз, чтобы закончить"}</span>}
        </div>

        {/* Пайплайн */}
        {(phase === "processing" || phase === "preview" || phase === "done") && (
          <div className="mb-4 flex items-center justify-center gap-1.5">
            {steps.map((s, i) => (
              <div key={s.label} className="flex items-center gap-1.5">
                <span className="chip transition-all" style={{
                  background: step > i || phase !== "processing" ? "color-mix(in srgb, var(--ok) 14%, transparent)" : step === i ? "color-mix(in srgb, var(--accent) 16%, transparent)" : "var(--bg-3)",
                  color: step > i || phase !== "processing" ? "var(--ok)" : step === i ? "var(--accent-text)" : "var(--faint)",
                }}>
                  {step > i || phase !== "processing" ? <Check size={9} /> : s.icon}{s.label}
                </span>
                {i < steps.length - 1 && <span style={{ color: "var(--faint)" }}>→</span>}
              </div>
            ))}
          </div>
        )}

        {(phase === "preview" || phase === "done") && text && (
          <div className="card mb-4 p-4 anim-pop">
            <div className="mb-2 font-mono text-[12px] uppercase tracking-wider" style={{ color: "var(--faint)" }}>транскрипт</div>
            <div className="text-[14px] font-medium">«{text}»</div>
            {phase === "preview" && (
              command ? (
                <div className="mt-3 flex items-center gap-2">
                  <span className="chip" style={{ background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" }}><Terminal size={10} />Команда распознана</span>
                  <button className="btn btn-accent ml-auto !h-8" onClick={execute}>Выполнить</button>
                </div>
              ) : parsed ? (
                <>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="chip" style={{ background: "var(--bg-3)", color: "var(--text)" }}>{parsed.title || "Без названия"}</span>
                    {parsed.due && <span className="chip" style={{ background: "color-mix(in srgb, var(--p3) 14%, transparent)", color: "var(--p3)" }}><CalendarClock size={10} />{humanDue(parsed.due, parsed.hasTime).text}</span>}
                    {parsed.priority < 4 && <span className="chip" style={{ background: `color-mix(in srgb, ${PRIORITY_META[parsed.priority].color} 14%, transparent)`, color: PRIORITY_META[parsed.priority].color }}><Flag size={10} />P{parsed.priority}</span>}
                    {parsed.project && <span className="chip" style={{ background: "color-mix(in srgb, var(--ok) 14%, transparent)", color: "var(--ok)" }}><FolderOpen size={10} />{parsed.project}</span>}
                    {parsed.tags.map((t) => <span key={t} className="chip" style={{ background: "var(--bg-3)", color: "var(--muted)" }}><Hash size={10} />{t}</span>)}
                    {parsed.recurrence && <span className="chip" style={{ background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent-text)" }}><Repeat size={10} />{RECURRENCE_LABEL(parsed.recurrence)}</span>}
                    {parsed.estimateMin && <span className="chip" style={{ background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }}><Hourglass size={10} />{fmtMin(parsed.estimateMin)}</span>}
                  </div>
                  <button className="btn btn-accent mt-3 w-full !h-9" onClick={execute}>Создать задачу</button>
                </>
              ) : null
            )}
            {phase === "done" && (
              <div className="mt-3 flex items-center gap-2 text-[14px] font-semibold" style={{ color: "var(--ok)" }}>
                <Check size={14} />{result}
              </div>
            )}
          </div>
        )}

        {/* Ручной ввод */}
        {phase !== "preview" && phase !== "processing" && (
          <div className="mb-4">
            <div className="label mb-1.5">или введите фразу</div>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                placeholder="«Купить билеты завтра p2 #отдых» или «старт помодоро»"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") process(input); }}
              />
              <button className="btn btn-outline" onClick={() => process(input)} disabled={!input.trim()}>Распознать</button>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="label mb-1.5">Команды</div>
            <div className="space-y-1">
              {COMMAND_HINTS.slice(0, 6).map((c) => (
                <button key={c.phrase} className="block w-full truncate rounded-md px-2 py-1 text-left font-mono text-[12px] transition-colors hover:bg-[var(--bg-3)]" style={{ color: "var(--muted)" }}
                  onClick={() => process(c.phrase)}>
                  «{c.phrase}»
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="label mb-1.5">Фразы задач</div>
            <div className="space-y-1">
              {TASK_EXAMPLES.map((c) => (
                <button key={c} className="block w-full truncate rounded-md px-2 py-1 text-left text-[12px] transition-colors hover:bg-[var(--bg-3)]" style={{ color: "var(--muted)" }}
                  onClick={() => process(c)}>
                  «{c}»
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}