import { useMemo, useState } from "react";
import { Copy, Check, FileDown, Boxes, Database, ShieldCheck, FlaskConical, WifiOff } from "lucide-react";
import { ARCH_TABS, architectureMarkdown, type CodeBlock } from "../architecture/content";
import { download } from "../utils/io";
import { useStore } from "../store";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Rule = [pattern: string, cls: string];

const RUST: Rule[] = [
  ["\\/\\/[^\\n]*", "tok-com"],
  ["\"(?:[^\"\\\\\\n]|\\\\.)*\"", "tok-str"],
  ["#\\[[^\\]]*\\]", "tok-mac"],
  ["\\b[a-z_][a-z0-9_]*!", "tok-mac"],
  ["'[a-z_]+\\b", "tok-num"],
  ["\\b(?:fn|let|mut|pub|use|struct|enum|impl|trait|match|if|else|loop|while|for|in|return|async|await|move|self|where|const|static|type|mod|crate|as|break|continue|ref|dyn|unsafe)\\b", "tok-kw"],
  ["\\b[A-Z][A-Za-z0-9_]*\\b", "tok-type"],
  ["\\b\\d[\\d_]*(?:\\.\\d+)?\\b", "tok-num"],
];
const SQL: Rule[] = [
  ["--[^\\n]*", "tok-com"],
  ["'(?:[^'\\n]|'')*'", "tok-str"],
  ["\\b(?:CREATE|TABLE|VIRTUAL|USING|TRIGGER|AFTER|INSERT|UPDATE|DELETE|ON|OF|BEGIN|END|SELECT|FROM|WHERE|AND|OR|NOT|NULL|DEFAULT|PRIMARY|KEY|REFERENCES|FOREIGN|CHECK|BETWEEN|IN|INDEX|UNIQUE|PRAGMA|WITH|RECURSIVE|UNION|ALL|JOIN|LEFT|GROUP|BY|ORDER|LIMIT|AS|SET|VALUES|INTO|DISTINCT|CASE|WHEN|THEN|ELSE|COALESCE|CAST|SUM|COUNT|MAX|CAST|RETURNING|CONFLICT|DO|NOTHING|DESC|ASC|MATCH)\\b", "tok-kw"],
  ["\\b(?:TEXT|INTEGER|REAL|BLOB|fts5|WAL)\\b", "tok-type"],
  ["\\b\\d+\\b", "tok-num"],
];
const JSON_R: Rule[] = [
  ["\"(?:[^\"\\\\]|\\\\.)*\"(?=\\s*:)", "tok-type"],
  ["\"(?:[^\"\\\\]|\\\\.)*\"", "tok-str"],
  ["\\b(?:true|false|null)\\b", "tok-kw"],
  ["-?\\b\\d+(?:\\.\\d+)?\\b", "tok-num"],
];
const TOML: Rule[] = [
  ["#[^\\n]*", "tok-com"],
  ["\\[[^\\]\\n]+\\]", "tok-type"],
  ["\"(?:[^\"\\\\]|\\\\.)*\"", "tok-str"],
  ["^[\\w-]+(?=\\s*=)", "tok-kw"],
  ["\\b\\d+(?:\\.\\d+)?\\b", "tok-num"],
];
const PEST: Rule[] = [
  ["\\/\\/[^\\n]*", "tok-com"],
  ["\\^?\"(?:[^\"\\\\]|\\\\.)*\"", "tok-str"],
  ["\\b(?:SOI|EOI|ANY|LETTER|NUMBER|ASCII_DIGIT|WHITESPACE)\\b", "tok-kw"],
  ["^[a-z_]+(?=\\s*=)", "tok-type"],
  ["[~|*+?{}]", "tok-num"],
];
const TSX: Rule[] = [
  ["\\/\\/[^\\n]*", "tok-com"],
  ["\"(?:[^\"\\\\\\n]|\\\\.)*\"", "tok-str"],
  ["\\b(?:import|from|export|const|let|function|return|interface|type|declare|global|new|await|async|void|if|else|as|keyof|typeof)\\b", "tok-kw"],
  ["\\b[A-Z][A-Za-z0-9_]*\\b", "tok-type"],
  ["\\b\\d+\\b", "tok-num"],
];
const BASH: Rule[] = [
  ["#[^\\n]*", "tok-com"],
  ["\"(?:[^\"\\\\]|\\\\.)*\"", "tok-str"],
  ["\\b(?:cargo|rustup|mkdir|cp|cd|npm|SQLX_OFFLINE)\\b", "tok-kw"],
  ["--?[\\w-]+", "tok-num"],
];

function highlight(code: string, lang: CodeBlock["lang"]): string {
  const rules = { rust: RUST, sql: SQL, json: JSON_R, toml: TOML, pest: PEST, tsx: TSX, bash: BASH, text: [] as Rule[] }[lang];
  if (!rules.length) return esc(code);
  const combined = new RegExp(rules.map(([p]) => `(${p})`).join("|"), "gm");
  let out = "", last = 0;
  for (const m of code.matchAll(combined)) {
    const idx = m.index ?? 0;
    out += esc(code.slice(last, idx));
    const gi = m.slice(1).findIndex((g) => g !== undefined);
    const cls = gi >= 0 ? rules[gi][1] : "";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = idx + m[0].length;
  }
  out += esc(code.slice(last));
  return out;
}

function Block({ block }: { block: CodeBlock }) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => highlight(block.code, block.lang), [block]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = block.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="card overflow-hidden anim-rise">
      <div className="flex items-center gap-2 border-b px-4 py-2.5" style={{ borderColor: "var(--line)", background: "var(--bg-3)" }}>
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--p1)", opacity: 0.8 }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--p2)", opacity: 0.8 }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--ok)", opacity: 0.8 }} />
        </span>
        <span className="ml-1 truncate font-mono text-[12.5px]" style={{ color: "var(--muted)" }}>{block.title}</span>
        <span className="chip ml-auto flex-none" style={{ background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }}>{block.lang}</span>
        <button className="icon-btn !h-7 !w-7 flex-none" onClick={copy} title="Скопировать">
          {copied ? <Check size={13} style={{ color: "var(--ok)" }} /> : <Copy size={13} />}
        </button>
      </div>
      <pre className="code-scroll max-h-[520px] overflow-auto rounded-xl px-4 py-3.5" style={{ background: "var(--glass-bg-strong)" }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

export default function ArchitectureView() {
  const { api } = useStore();
  const [tabId, setTabId] = useState(ARCH_TABS[0].id);
  const tab = ARCH_TABS.find((t) => t.id === tabId) ?? ARCH_TABS[0];

  const facts = [
    { icon: <Boxes size={13} />, text: "7 крейтов · SOLID" },
    { icon: <Database size={13} />, text: "SQLite + FTS5 + recursive CTE" },
    { icon: <FlaskConical size={13} />, text: "тесты: черновик" },
    { icon: <ShieldCheck size={13} />, text: "не проверено компилятором" },
    { icon: <WifiOff size={13} />, text: "0 сетевых зависимостей" },
  ];

  return (
    <div className="pb-10">
      <div className="card relative mb-4 overflow-hidden p-5 anim-rise">
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(115deg, color-mix(in srgb, var(--accent) 12%, transparent), transparent 45%, color-mix(in srgb, var(--info) 10%, transparent))" }} />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="font-display text-[17px] font-bold">Целевая архитектура (план): Rust + Tauri 2 + Dioxus</div>
            <p className="mt-1.5 max-w-[640px] text-[13.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
              Это проект будущей версии на Rust, а не код работающего приложения. Код ниже не компилировался и не тестировался. Здесь:
              домен, sqlx-репозитории, pest-грамматика, голосовой пайплайн, pomodoro-актор, аналитика,
              конфиг Tauri и границы TS-островов.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {facts.map((f) => (
                <span key={f.text} className="chip" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>{f.icon}{f.text}</span>
              ))}
            </div>
          </div>
          <button className="btn btn-accent" onClick={() => { download("fokus-architecture.md", architectureMarkdown(), "text/markdown"); api.toast("Архитектура сохранена в .md", "ok"); }}>
            <FileDown size={14} />Скачать всё (.md)
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {ARCH_TABS.map((t) => (
          <button key={t.id}
            className="flex-none rounded-lg border px-3 py-1.5 text-[13.5px] font-semibold transition-all"
            style={tabId === t.id
              ? { background: "var(--accent)", color: "var(--accent-ink)", borderColor: "var(--accent)" }
              : { background: "var(--glass-bg-soft)", color: "var(--muted)", borderColor: "var(--glass-border)" }}
            onClick={() => setTabId(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <p className="mb-4 max-w-[820px] text-[14px] leading-relaxed anim-fade" key={tab.id + "-intro"} style={{ color: "var(--muted)" }}>{tab.intro}</p>

      <div className="space-y-4" key={tab.id}>
        {tab.blocks.map((b) => <Block key={b.title} block={b} />)}
      </div>
    </div>
  );
}