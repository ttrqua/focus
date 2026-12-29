import React, { useEffect, useRef } from "react";
import { Flag, X, Briefcase, Home, Heart, BookOpen, Folder } from "lucide-react";
import type { Priority, Project } from "../types";
import { PRIORITY_META } from "../types";

/**
 * Модальное окно: role="dialog", aria-modal, ловушка фокуса (Tab), возврат фокуса
 * на элемент, открывший окно, и закрытие по Escape / клику по подложке.
 */
export function Modal({
  open,
  onClose,
  children,
  width = 560,
  top = false,
  label = "Диалог",
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
  top?: boolean;
  label?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // Запоминаем элемент, с которого открыли окно, ещё до autoFocus внутри него.
  const prevFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current) prevFocus.current = document.activeElement as HTMLElement | null;
  wasOpen.current = open;

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = (): HTMLElement[] => {
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };
    // Если внутри уже есть фокус (autoFocus у поля), не перебиваем его.
    if (panel && !panel.contains(document.activeElement)) {
      const first = focusables()[0];
      (first ?? panel).focus?.();
    }

    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        panel?.focus?.();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !panel?.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel?.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("keydown", h);
      // Возвращаем фокус туда, откуда открыли диалог (если элемент ещё в документе).
      const prev = prevFocus.current;
      if (prev && prev.isConnected) prev.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="glass-scrim anim-fade fixed inset-0 z-[70] flex justify-center px-4"
      style={{
        alignItems: top ? "flex-start" : "center",
        paddingTop: top ? "12vh" : 0,
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="glass-sheet anim-pop w-full overflow-hidden outline-none"
        style={{ maxWidth: width, boxShadow: "var(--glass-shadow)", maxHeight: "80vh", display: "flex", flexDirection: "column" }}
      >
        {children}
      </div>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Доступное имя переключателя (для скринридера). */
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="relative h-[26px] w-[44px] flex-none cursor-pointer rounded-full transition-all disabled:cursor-not-allowed disabled:opacity-50"
      style={{
        background: checked
          ? "linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #ffffff), var(--accent))"
          : "color-mix(in srgb, var(--text) 16%, transparent)",
        boxShadow: checked
          ? "inset 0 1px 2px rgba(0,0,0,.12), inset 0 0 0 1px color-mix(in srgb, var(--accent) 60%, #000), 0 6px 14px -8px color-mix(in srgb, var(--accent) 70%, transparent)"
          : "inset 0 1px 2px rgba(0,0,0,.18), inset 0 0 0 1px color-mix(in srgb, var(--text) 10%, transparent)",
      }}
    >
      <span
        className="absolute top-[3px] h-[20px] w-[20px] rounded-full transition-all"
        style={{
          left: checked ? 21 : 3,
          background: "linear-gradient(180deg, #ffffff, #f1f0ec)",
          boxShadow: "0 2px 5px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 1px rgba(0,0,0,.06)",
        }}
      />
    </button>
  );
}

export function Bar({ value, color, className = "" }: { value: number; color?: string; className?: string }) {
  return (
    <div className={"progress-track " + className}>
      <div
        className="progress-fill"
        style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, background: color ?? "var(--accent)" }}
      />
    </div>
  );
}

export function PriorityFlag({ p, size = 13 }: { p: Priority; size?: number }) {
  return <Flag size={size} style={{ color: PRIORITY_META[p].color, fill: p < 4 ? PRIORITY_META[p].color : "none", fillOpacity: 0.25 }} />;
}

const ICONS: Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties; className?: string }>> = {
  briefcase: Briefcase,
  home: Home,
  heart: Heart,
  book: BookOpen,
  folder: Folder,
};

export function ProjectIcon({ project, size = 14 }: { project: Project; size?: number }) {
  const C = ICONS[project.icon] ?? Folder;
  return <C size={size} className="project-color" style={{ "--pc": project.color } as React.CSSProperties} />;
}

export function ProjectChip({ project }: { project: Project }) {
  return (
    <span className="chip project-chip" style={{ "--pc": project.color } as React.CSSProperties}>
      <span className="project-dot h-1.5 w-1.5 rounded-full" />
      {project.name}
    </span>
  );
}

export function Empty({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="anim-rise flex flex-col items-center justify-center py-16 text-center">
      <div
        className="mb-4 grid h-16 w-16 place-items-center rounded-2xl"
        style={{ background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent-text)", animation: "floaty 4s ease-in-out infinite" }}
      >
        {icon}
      </div>
      <div className="font-display text-sm font-semibold">{title}</div>
      {sub && <div className="mt-1.5 max-w-[340px] text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{sub}</div>}
    </div>
  );
}

export function CloseBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="icon-btn" onClick={onClick} aria-label="Закрыть" title="Закрыть">
      <X size={16} />
    </button>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <span className="kbd">{children}</span>;
}
