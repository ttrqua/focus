import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, FileText, Pin, PinOff, Search, Eye, Pencil, X, Folder, Tag } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useStore, selectNotes } from "../store";
import { relTime } from "../utils/date";

export default function NotesView() {
  const { state, dispatch, api } = useStore();
  const [query, setQuery] = useState("");
  const notes = useMemo(() => selectNotes(state, query), [state.notes, query]);

  const selectedId = state.selectedNoteId;
  const selected = useMemo(
    () => state.notes.find((n) => n.id === selectedId && !n.deletedAt) ?? null,
    [state.notes, selectedId]
  );

  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [tagInput, setTagInput] = useState("");
  const trashed = state.notes.filter((n) => n.deletedAt);

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "").toLowerCase();
    if (selected && t && !(selected.tags ?? []).includes(t)) {
      dispatch({ type: "note/update", id: selected.id, patch: { tags: [...(selected.tags ?? []), t] } });
    }
    setTagInput("");
  };

  useEffect(() => {
    if (selectedId && state.notes.some((n) => n.id === selectedId && !n.deletedAt)) return;
    const first = notes[0] ?? state.notes.find((n) => !n.deletedAt) ?? null;
    if (first && first.id !== selectedId) {
      dispatch({ type: "ui", patch: { selectedNoteId: first.id } });
    }
  }, [selectedId, notes, state.notes, dispatch]);

  const selectNote = (id: string | null) => dispatch({ type: "ui", patch: { selectedNoteId: id } });

  const createNote = () => {
    const n = api.addNote({ title: "Новая заметка", content: "" });
    selectNote(n.id);
    setMode("edit");
  };

  const deleteNote = (id: string) => {
    dispatch({ type: "note/delete", id });
    const rest = notes.filter((n) => n.id !== id);
    selectNote(rest[0]?.id ?? null);
  };

  const togglePin = (id: string) => dispatch({ type: "note/togglePin", id });

  const toggleCheckbox = (idx: number) => {
    if (!selected) return;
    let c = -1;
    const lines = selected.content.split("\n");
    const out = lines.map((line) => {
      if (/^\s*[-*+]\s+\[[ xX]\]/.test(line)) {
        c++;
        if (c === idx) {
          return /\[ \]/.test(line) ? line.replace("[ ]", "[x]") : line.replace(/\[[xX]\]/, "[ ]");
        }
      }
      return line;
    });
    dispatch({ type: "note/update", id: selected.id, patch: { content: out.join("\n") } });
  };

  const mdComponents = useMemo(() => {
    let checkboxIdx = 0;
    return {
      h1: ({ children }: any) => <h1 className="mb-2 mt-4 font-display text-[22px] font-bold">{children}</h1>,
      h2: ({ children }: any) => <h2 className="mb-1.5 mt-3 font-display text-[18px] font-bold">{children}</h2>,
      h3: ({ children }: any) => <h3 className="mb-1 mt-3 font-display text-[16px] font-bold">{children}</h3>,
      p: ({ children }: any) => <p className="my-1.5">{children}</p>,
      ul: ({ children }: any) => <ul className="my-1.5 ml-5 list-disc space-y-0.5">{children}</ul>,
      ol: ({ children }: any) => <ol className="my-1.5 ml-5 list-decimal space-y-0.5">{children}</ol>,
      li: ({ children }: any) => <li className="my-0.5">{children}</li>,
      blockquote: ({ children }: any) => (
        <blockquote className="my-2 border-l-2 pl-3 italic" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>
          {children}
        </blockquote>
      ),
      a: ({ children, href }: any) => (
        <a href={href} target="_blank" rel="noreferrer" style={{ color: "var(--accent-text)", textDecoration: "underline" }}>
          {children}
        </a>
      ),
      code: ({ className, children }: any) => {
        const isBlock = /language-/.test(className || "");
        if (isBlock) {
          return (
            <pre className="my-2 overflow-x-auto rounded-lg p-3 text-[12px]" style={{ background: "var(--bg-3)" }}>
              <code>{children}</code>
            </pre>
          );
        }
        return (
          <code className="rounded px-1 py-0.5 font-mono text-[12.5px]" style={{ background: "var(--bg-3)" }}>
            {children}
          </code>
        );
      },
      table: ({ children }: any) => (
        <div className="my-2 overflow-x-auto">
          <table className="border-collapse text-[13px]">{children}</table>
        </div>
      ),
      th: ({ children }: any) => (
        <th className="border px-2 py-1 text-left font-bold" style={{ borderColor: "var(--line)" }}>{children}</th>
      ),
      td: ({ children }: any) => (
        <td className="border px-2 py-1" style={{ borderColor: "var(--line)" }}>{children}</td>
      ),
      input: ({ type, checked }: any) => {
        if (type !== "checkbox") return null;
        const idx = checkboxIdx++;
        return (
          <input
            type="checkbox"
            checked={!!checked}
            onChange={() => toggleCheckbox(idx)}
            style={{ marginRight: 6, cursor: "pointer", verticalAlign: "middle" }}
          />
        );
      },
    };
  }, [selected?.id, selected?.content]);

  return (
    <div className="flex h-full min-h-0 gap-4">
      <aside className="glass-panel flex w-[260px] flex-none flex-col rounded-2xl p-3">
        <button className="btn btn-accent mb-3" onClick={createNote}><Plus size={14} />Новая заметка</button>

        <div className="relative mb-2">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
          <input
            className="input !h-8 !pl-8 text-[13px]"
            placeholder="Поиск по заметкам…"
            aria-label="Поиск по заметкам"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {notes.length === 0 && (
            <div className="py-6 text-center text-[13px]" style={{ color: "var(--faint)" }}>
              {query ? "Ничего не найдено" : "Заметок пока нет"}
            </div>
          )}
          {notes.map((n) => (
            <button
              key={n.id}
              className="w-full rounded-lg px-3 py-2 text-left transition-colors"
              style={n.id === selectedId
                ? { background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--text)" }
                : { color: "var(--muted)" }}
              onClick={() => selectNote(n.id)}
            >
              <div className="flex items-center gap-1.5">
                {n.pinned && <Pin size={11} style={{ color: "var(--accent-text)" }} />}
                <div className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{n.title || "Без названия"}</div>
              </div>
              <div className="truncate text-[12px] opacity-70">
                {n.content.split("\n").find((l) => l.trim()) || "Пустая заметка"}
              </div>
              {(n.projectId || n.context || (n.tags && n.tags.length > 0)) && (
                <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10.5px]" style={{ color: "var(--faint)" }}>
                  {n.projectId && (
                    <span className="inline-flex items-center gap-0.5">
                      <Folder size={9} />
                      {state.projects.find((p) => p.id === n.projectId)?.name ?? "Проект"}
                    </span>
                  )}
                  {n.context && <span className="truncate">@{n.context}</span>}
                  {(n.tags ?? []).slice(0, 2).map((t) => <span key={t}>#{t}</span>)}
                </div>
              )}
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--faint)" }}>{relTime(n.updatedAt)}</div>
            </button>
          ))}
        </div>

        {trashed.length > 0 && (
          <button
            className="btn btn-ghost mt-2 !h-7 !text-[12px]"
            onClick={() => { if (window.confirm(`Очистить корзину заметок (${trashed.length})?`)) dispatch({ type: "note/purge" }); }}
          >
            <Trash2 size={12} />Корзина · {trashed.length}
          </button>
        )}
      </aside>

      <section className="glass-panel min-w-0 flex-1 rounded-2xl p-5">
        {selected ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <FileText size={16} style={{ color: "var(--accent-text)" }} />
              <input
                className="min-w-0 flex-1 bg-transparent font-display text-[18px] font-bold outline-none"
                value={selected.title}
                placeholder="Название заметки"
                aria-label="Название заметки"
                onChange={(e) => dispatch({ type: "note/update", id: selected.id, patch: { title: e.target.value } })}
              />

              <div className="flex rounded-lg border p-[3px]" style={{ borderColor: "var(--line)" }}>
                <button
                  className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-semibold"
                  style={mode === "edit" ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                  onClick={() => setMode("edit")}
                ><Pencil size={11} />Редактор</button>
                <button
                  className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-semibold"
                  style={mode === "preview" ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                  onClick={() => setMode("preview")}
                ><Eye size={11} />Просмотр</button>
              </div>

              <button
                type="button"
                className="icon-btn"
                title={selected.pinned ? "Открепить" : "Закрепить"}
                aria-label={selected.pinned ? "Открепить заметку" : "Закрепить заметку"}
                aria-pressed={!!selected.pinned}
                onClick={() => togglePin(selected.id)}
              >
                {selected.pinned ? <PinOff size={15} /> : <Pin size={15} />}
              </button>
              <button
                type="button"
                className="icon-btn hover:!text-[var(--danger)]"
                title="Удалить заметку"
                aria-label="Удалить заметку"
                onClick={() => deleteNote(selected.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>

            {/* Привязка заметки: проект, контекст, теги */}
            <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-2" style={{ background: "var(--bg-3)" }}>
              <span className="label inline-flex items-center gap-1"><Folder size={11} />Проект</span>
              <select
                className="input !h-7 !w-auto !px-2 !text-[12px]"
                aria-label="Проект заметки"
                value={selected.projectId ?? ""}
                onChange={(e) => dispatch({ type: "note/update", id: selected.id, patch: { projectId: e.target.value || null } })}
              >
                <option value="">Без проекта</option>
                {state.projects.filter((p) => !p.archived || p.id === selected.projectId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <span className="label ml-1">Контекст</span>
              <input
                className="input !h-7 !w-[130px] !px-2 !text-[12px]"
                placeholder="дом, работа…"
                aria-label="Контекст заметки"
                value={selected.context ?? ""}
                onChange={(e) => dispatch({ type: "note/update", id: selected.id, patch: { context: e.target.value } })}
              />
              <span className="label ml-1 inline-flex items-center gap-1"><Tag size={11} />Теги</span>
              {(selected.tags ?? []).map((t) => (
                <span key={t} className="chip" style={{ background: "var(--glass-bg-soft)", color: "var(--text)" }}>
                  #{t}
                  <button
                    type="button"
                    className="ml-0.5 opacity-60 hover:opacity-100"
                    aria-label={`Убрать тег ${t}`}
                    onClick={() => dispatch({ type: "note/update", id: selected.id, patch: { tags: (selected.tags ?? []).filter((x) => x !== t) } })}
                  >
                    <X size={9} />
                  </button>
                </span>
              ))}
              <input
                className="h-6 min-w-[70px] flex-1 bg-transparent font-mono text-[12px] outline-none"
                placeholder="+ тег ⏎"
                aria-label="Добавить тег к заметке"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }}
                onBlur={addTag}
              />
            </div>

            {mode === "edit" ? (
              <textarea
                className="min-h-0 flex-1 resize-none bg-transparent font-mono text-[14px] leading-relaxed outline-none"
                placeholder={"Пиши здесь…\n\nMarkdown:\n# Заголовок\n**жирный** *курсив*\n- [ ] чекбокс\n- список\n`код`"}
                value={selected.content}
                onChange={(e) => dispatch({ type: "note/update", id: selected.id, patch: { content: e.target.value } })}
              />
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto text-[14px] leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents as any}>
                  {selected.content || "_Пустая заметка_"}
                </ReactMarkdown>
              </div>
            )}

            <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: "var(--faint)" }}>
              <span>Создана: {new Date(selected.createdAt).toLocaleString("ru-RU")}</span>
              <span>Изменена: {relTime(selected.updatedAt)}</span>
            </div>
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