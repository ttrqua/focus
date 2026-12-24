import { useMemo, useState } from "react";
import { Plus, Trash2, FileText } from "lucide-react";
import { useStore } from "../store";

export default function NotesView() {
  const { state, dispatch, api } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(state.notes[0]?.id ?? null);
  const selected = useMemo(() => state.notes.find((n) => n.id === selectedId) ?? null, [state.notes, selectedId]);

  const createNote = () => {
    const n = api.addNote({ title: "Новая заметка", content: "" });
    setSelectedId(n.id);
  };

  return (
    <div className="flex h-full min-h-0 gap-4">
      <aside className="flex w-[280px] flex-none flex-col rounded-xl border p-3" style={{ borderColor: "var(--line)", background: "var(--bg-2)" }}>
        <button className="btn btn-accent mb-3" onClick={createNote}><Plus size={14} />Новая заметка</button>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {state.notes.length === 0 && (
            <div className="py-6 text-center text-[13px]" style={{ color: "var(--faint)" }}>Заметок пока нет</div>
          )}
          {state.notes.map((n) => (
            <button
              key={n.id}
              className="w-full rounded-lg px-3 py-2 text-left transition-colors"
              style={n.id === selectedId
                ? { background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--text)" }
                : { color: "var(--muted)" }}
              onClick={() => setSelectedId(n.id)}
            >
              <div className="truncate text-[13.5px] font-semibold">{n.title || "Без названия"}</div>
              <div className="truncate text-[12px] opacity-70">{n.content.split("\n")[0] || "Пустая заметка"}</div>
            </button>
          ))}
        </div>
      </aside>

      <section className="min-w-0 flex-1 rounded-xl border p-5" style={{ borderColor: "var(--line)", background: "var(--bg-2)" }}>
        {selected ? (
          <div className="flex h-full flex-col">
            <div className="mb-3 flex items-center gap-2">
              <FileText size={16} style={{ color: "var(--accent-text)" }} />
              <input
                className="min-w-0 flex-1 bg-transparent font-display text-[18px] font-bold outline-none"
                value={selected.title}
                placeholder="Название заметки"
                onChange={(e) => dispatch({ type: "note/update", id: selected.id, patch: { title: e.target.value } })}
              />
              <button
                className="icon-btn hover:!text-[var(--danger)]"
                title="Удалить заметку"
                onClick={() => { dispatch({ type: "note/delete", id: selected.id }); setSelectedId(null); }}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <textarea
              className="min-h-0 flex-1 resize-none bg-transparent text-[14px] leading-relaxed outline-none"
              placeholder="Пиши здесь… или скажи «Фокус заметка …»"
              value={selected.content}
              onChange={(e) => dispatch({ type: "note/update", id: selected.id, patch: { content: e.target.value } })}
            />
          </div>
        ) : (
          <div className="grid h-full place-items-center text-[13px]" style={{ color: "var(--faint)" }}>
            Выбери заметку слева или создай новую
          </div>
        )}
      </section>
    </div>
  );
}
