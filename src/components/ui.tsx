import React, { useEffect } from "react";
import { Flag, X, Briefcase, Home, Heart, BookOpen, Folder } from "lucide-react";
import type { Priority, Project } from "../types";
import { PRIORITY_META } from "../types";

export function Modal({ open, onClose, children, width = 560, top = false }: { open: boolean; onClose: () => void; children: React.ReactNode; width?: number; top?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] anim-fade flex justify-center px-4"
      style={{ background: "color-mix(in srgb, var(--bg) 65%, transparent)", backdropFilter: "blur(6px)", alignItems: top ? "flex-start" : "center", paddingTop: top ? "12vh" : 0 }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="card anim-pop w-full overflow-hidden" style={{ maxWidth: width, boxShadow: "var(--shadow)", maxHeight: "76vh", display: "flex", flexDirection: "column" }}>
        {children}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch" aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative h-[22px] w-[40px] rounded-full transition-colors flex-none cursor-pointer"
      style={{ background: checked ? "var(--accent)" : "color-mix(in srgb, var(--text) 15%, transparent)" }}
    >
      <span
        className="absolute top-[3px] h-4 w-4 rounded-full transition-all"
        style={{ left: checked ? 21 : 3, background: checked ? "var(--accent-ink)" : "var(--bg-3)", boxShadow: "0 1px 3px rgba(0,0,0,.3)" }}
      />
    </button>
  );
}

export function Bar({ value, color, className = "" }: { value: number; color?: string; className?: string }) {
  return (
    <div className={"progress-track " + className}>
      <div className="progress-fill" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, background: color ?? "var(--accent)" }} />
    </div>
  );
}

export function PriorityFlag({ p, size = 13 }: { p: Priority; size?: number }) {
  return <Flag size={size} style={{ color: PRIORITY_META[p].color, fill: p < 4 ? PRIORITY_META[p].color : "none", fillOpacity: 0.25 }} />;
}

const ICONS: Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties }>> = {
  briefcase: Briefcase, home: Home, heart: Heart, book: BookOpen, folder: Folder,
};

export function ProjectIcon({ project, size = 14 }: { project: Project; size?: number }) {
  const C = ICONS[project.icon] ?? Folder;
  return <C size={size} style={{ color: project.color }} />;
}

export function ProjectChip({ project }: { project: Project }) {
  return (
    <span className="chip" style={{ background: `color-mix(in srgb, ${project.color} 14%, transparent)`, color: project.color }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: project.color }} />
      {project.name}
    </span>
  );
}

export function Empty({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center anim-rise">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent-text)", animation: "floaty 4s ease-in-out infinite" }}>
        {icon}
      </div>
      <div className="font-display text-sm font-semibold">{title}</div>
      {sub && <div className="mt-1.5 max-w-[300px] text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{sub}</div>}
    </div>
  );
}

export function CloseBtn({ onClick }: { onClick: () => void }) {
  return (
    <button className="icon-btn" onClick={onClick} aria-label="Закрыть">
      <X size={16} />
    </button>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <span className="kbd">{children}</span>;
}