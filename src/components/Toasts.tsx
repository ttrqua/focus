import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Info, AlertTriangle, Trash2, X, Undo2 } from "lucide-react";
import type { Toast } from "../types";
import { useStore } from "../store";

const TONE = {
  ok: { color: "var(--ok)", title: "Готово", Icon: CheckCircle2 },
  info: { color: "var(--info)", title: "Фокус", Icon: Info },
  warn: { color: "var(--warn)", title: "Внимание", Icon: AlertTriangle },
  danger: { color: "var(--danger)", title: "Ошибка", Icon: AlertTriangle },
};

function durationFor(t: Toast): number {
  if (t.undo) return 8000;
  if (t.tone === "warn" || t.tone === "danger") return 7500;
  return 4000;
}

function ToastItem({ toast }: { toast: Toast }) {
  const { state, dispatch } = useStore();
  const duration = durationFor(toast);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const startedAt = useRef(0);

  useEffect(() => {
    if (paused) return;
    startedAt.current = Date.now();
    const h = window.setTimeout(() => {
      dispatch({ type: "toast/dismiss", id: toast.id });
    }, remaining.current);
    return () => {
      window.clearTimeout(h);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
    };
  }, [paused, toast.id, dispatch]);

  const meta = TONE[toast.tone];
  const isDelete = toast.tone === "danger" && !!toast.undo;
  const Icon = isDelete ? Trash2 : meta.Icon;
  const title = isDelete ? "Удалено" : meta.title;
  const taskIds = toast.undoTaskIds ?? (toast.undo && !toast.undoNoteId ? state.lastDeleted : []);
  const canUndo = !!toast.undo && (taskIds.length > 0 || !!toast.undoNoteId);

  const dismiss = () => dispatch({ type: "toast/dismiss", id: toast.id });
  const undo = () => {
    if (toast.undoNoteId) dispatch({ type: "note/restore", id: toast.undoNoteId });
    else if (taskIds.length) dispatch({ type: "task/restore", ids: taskIds });
    dismiss();
  };

  return (
    <div
      className="toast-banner"
      role={toast.tone === "danger" || toast.tone === "warn" ? "alert" : "status"}
      aria-atomic="true"
      style={{ "--tone": meta.color, "--toast-duration": `${duration}ms` } as CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <span className="toast-accent" aria-hidden="true" />
      <span className="toast-icon" aria-hidden="true"><Icon size={19} strokeWidth={2.2} /></span>
      <div className="toast-body">
        <div className="toast-title">{title}</div>
        <div className="toast-text">{toast.text}</div>
      </div>
      {canUndo && (
        <button type="button" className="toast-undo" onClick={undo}>
          <Undo2 size={13} />Вернуть
        </button>
      )}
      <button type="button" className="toast-close" aria-label="Закрыть уведомление" title="Закрыть" onClick={dismiss}>
        <X size={14} />
      </button>
      <span
        className="toast-progress"
        aria-hidden="true"
        style={{ animationPlayState: paused ? "paused" : "running", animationDuration: `${duration}ms` }}
      />
    </div>
  );
}

export default function Toasts() {
  const { state } = useStore();
  if (typeof document === "undefined" || state.toasts.length === 0) return null;
  return createPortal(
    <div className="toast-layer">
      {state.toasts.map((t) => <ToastItem key={t.id} toast={t} />)}
    </div>,
    document.body
  );
}
