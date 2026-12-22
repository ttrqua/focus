import { useEffect } from "react";
import { CheckCircle2, Info, AlertTriangle, Trash2, X, Undo2 } from "lucide-react";
import type { Toast } from "../types";
import { useStore } from "../store";

const TONE = {
  ok: { color: "var(--ok)", icon: <CheckCircle2 size={15} /> },
  info: { color: "var(--info)", icon: <Info size={15} /> },
  warn: { color: "var(--warn)", icon: <AlertTriangle size={15} /> },
  danger: { color: "var(--danger)", icon: <Trash2 size={15} /> },
};

function ToastItem({ toast }: { toast: Toast }) {
  const { state, dispatch } = useStore();
  useEffect(() => {
    const h = setTimeout(() => dispatch({ type: "toast/dismiss", id: toast.id }), toast.undo ? 6500 : 4200);
    return () => clearTimeout(h);
  }, [toast.id, toast.undo, dispatch]);

  const tone = TONE[toast.tone];
  return (
    <div className="anim-toast card pointer-events-auto flex items-center gap-2.5 py-2.5 pl-3.5 pr-2" style={{ boxShadow: "var(--shadow)", borderColor: `color-mix(in srgb, ${tone.color} 30%, var(--line))` }}>
      <span style={{ color: tone.color }}>{tone.icon}</span>
      <span className="max-w-[300px] text-[14px] font-medium leading-snug">{toast.text}</span>
      {toast.undo && state.lastDeleted.length > 0 && (
        <button
          className="btn btn-outline !h-7 !px-2.5 !text-[12.5px]"
          onClick={() => { dispatch({ type: "task/restore", ids: state.lastDeleted }); dispatch({ type: "toast/dismiss", id: toast.id }); }}
        >
          <Undo2 size={11} />Вернуть
        </button>
      )}
      <button className="icon-btn !h-6 !w-6" onClick={() => dispatch({ type: "toast/dismiss", id: toast.id })}><X size={11} /></button>
    </div>
  );
}

export default function Toasts() {
  const { state } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-2">
      {state.toasts.map((t) => <ToastItem key={t.id} toast={t} />)}
    </div>
  );
}