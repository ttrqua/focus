import React, { useMemo, useRef, useState } from "react";
import { Plus, CalendarClock, Flag, Repeat, Hourglass, Hash, FolderOpen, Mic, CornerDownLeft, Terminal } from "lucide-react";
import { useStore } from "../store";
import { parseTask, parseCommand } from "../parser";
import { humanDue, fmtMin } from "../utils/date";
import { PRIORITY_META, RECURRENCE_LABEL } from "../types";
import { playClick } from "../utils/sound";

const EXAMPLES = ["завтра в 15:00", "p1", "#дом", "в проект Работа", "каждый день", "на 2 часа"];

export default function QuickAdd({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  const { dispatch, api } = useStore();
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const localRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? localRef;

  const parsed = useMemo(() => (text.trim() ? parseTask(text) : null), [text]);
  const command = useMemo(() => (text.trim() ? parseCommand(text) : null), [text]);

  const submit = async () => {
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      // Единый маршрут: команды → NLU → задача (как у микрофона и wake word).
      const r = await api.handleVoiceText(t);
      if (r.kind === "task") playClick();
      setText("");
    } finally {
      setBusy(false);
    }
  };

  const chips: React.ReactNode[] = [];
  if (parsed && !command) {
    if (parsed.due) chips.push(
      <span key="d" className="chip" style={{ background: "color-mix(in srgb, var(--p3) 14%, transparent)", color: "var(--p3)" }}>
        <CalendarClock size={10} />{humanDue(parsed.due, parsed.hasTime).text}
      </span>
    );
    if (parsed.priority < 4) chips.push(
      <span key="p" className="chip" style={{ background: `color-mix(in srgb, ${PRIORITY_META[parsed.priority].color} 14%, transparent)`, color: PRIORITY_META[parsed.priority].color }}>
        <Flag size={10} />{PRIORITY_META[parsed.priority].label}
      </span>
    );
    if (parsed.project) chips.push(
      <span key="pr" className="chip" style={{ background: "color-mix(in srgb, var(--ok) 14%, transparent)", color: "var(--ok)" }}>
        <FolderOpen size={10} />{parsed.project}
      </span>
    );
    for (const tag of parsed.tags) chips.push(
      <span key={"t" + tag} className="chip" style={{ background: "var(--bg-3)", color: "var(--muted)" }}><Hash size={10} />{tag}</span>
    );
    if (parsed.recurrence) chips.push(
      <span key="r" className="chip" style={{ background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent-text)" }}>
        <Repeat size={10} />{RECURRENCE_LABEL(parsed.recurrence)}
      </span>
    );
    if (parsed.estimateMin) chips.push(
      <span key="e" className="chip" style={{ background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }}>
        <Hourglass size={10} />{fmtMin(parsed.estimateMin)}
      </span>
    );
  }

  return (
    <div className="card relative z-20 mb-4 overflow-visible p-1.5 transition-shadow" style={focused ? { borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)", boxShadow: "0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent)" } : undefined}>
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 flex-none place-items-center rounded-lg" style={{ background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent-text)" }}>
          {command ? <Terminal size={15} /> : <Plus size={15} />}
        </div>
        <input
          ref={ref}
          className="h-9 min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          style={{ color: "var(--text)" }}
          placeholder='Что нужно сделать? Например: позвонить в банк завтра в 15:00'
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={(e) => { if (e.key === "Enter") void submit(); if (e.key === "Escape") { setText(""); (e.target as HTMLInputElement).blur(); } }}
        />
        <button className="icon-btn !h-8 !w-8" title="Голосом" onClick={() => dispatch({ type: "ui", patch: { voiceOpen: true } })}><Mic size={14} /></button>
        <button className="btn btn-accent !h-8 !px-3 !text-[13.5px]" onClick={() => void submit()} disabled={!text.trim() || busy} style={!text.trim() || busy ? { opacity: 0.4 } : undefined}>
          {busy ? "…" : command ? "Выполнить" : "Добавить"}
          <CornerDownLeft size={11} />
        </button>
      </div>
      {(chips.length > 0 || command) && (
        <div className="flex flex-wrap items-center gap-1.5 border-t px-2.5 py-2 anim-fade" style={{ borderColor: "var(--line)" }}>
          {command ? (
            <span className="chip" style={{ background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" }}>
              <Terminal size={10} />Команда распознана · Enter — выполнить
            </span>
          ) : (
            <>
              <span className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--faint)" }}>Распознано:</span>
              {chips}
              {parsed?.title && <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>«{parsed.title}»</span>}
            </>
          )}
        </div>
      )}
      {!text && focused && (
        <div className="flex flex-wrap items-center gap-1.5 border-t px-2.5 py-2 anim-fade" style={{ borderColor: "var(--line)" }}>
          <span className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--faint)" }}>подсказки:</span>
          {EXAMPLES.map((e) => (
            <button key={e} className="chip cursor-pointer transition-transform hover:scale-105" style={{ background: "var(--bg-3)", color: "var(--muted)" }}
              onMouseDown={(ev) => { ev.preventDefault(); setText((t) => (t ? t + " " : "") + e); ref.current?.focus(); }}>
              {e}
            </button>
          ))}
          <span className="ml-auto hidden font-mono text-[11px] sm:inline" style={{ color: "var(--faint)" }}>«старт помодоро» · «показать на сегодня»</span>
        </div>
      )}
    </div>
  );
}