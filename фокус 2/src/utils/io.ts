import type { AppState, Project, Task } from "../types";
import { uid } from "../types";
import { invoke, isDesktop } from "../desktop";
import { fmtDateFull } from "./date";

export function download(name: string, text: string, mime: string) {
  if (isDesktop) { void invoke("save_export", { name, data: text }).catch(() => window.alert("Не удалось сохранить файл " + name)); return; }
  const blob = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function toJSON(state: AppState): string {
  return JSON.stringify(
    { app: "fokus", version: 1, exportedAt: new Date().toISOString(), tasks: state.tasks, projects: state.projects, sessions: state.sessions, settings: state.settings },
    null, 2
  );
}

const csvCell = (v: string): string => (/[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);

export function toCSV(tasks: Task[], projects: Project[]): string {
  const head = ["title", "status", "priority", "project", "tags", "due", "estimate_min", "tracked_sec", "completed_at", "notes"];
  const rows = tasks.filter((t) => !t.deletedAt).map((t) =>
    [
      t.title, t.status, "P" + t.priority,
      projects.find((p) => p.id === t.projectId)?.name ?? "",
      t.tags.join(" "),
      t.due ? new Date(t.due).toISOString() : "",
      t.estimateMin?.toString() ?? "",
      t.trackedSec.toString(),
      t.completedAt ? new Date(t.completedAt).toISOString() : "",
      t.notes.replace(/\n/g, " "),
    ].map((c) => csvCell(String(c))).join(",")
  );
  return [head.join(","), ...rows].join("\n");
}

export function toMarkdown(tasks: Task[], projects: Project[]): string {
  const alive = tasks.filter((t) => !t.deletedAt && !t.archived);
  const groups: { name: string; items: Task[] }[] = [
    ...projects.map((p) => ({ name: p.name, items: alive.filter((t) => t.projectId === p.id) })),
    { name: "Без проекта", items: alive.filter((t) => !t.projectId) },
  ];
  let md = `# Фокус — экспорт задач\n\n_${fmtDateFull(Date.now())} · ${alive.length} задач_\n`;
  for (const g of groups) {
    if (!g.items.length) continue;
    md += `\n## ${g.name}\n\n`;
    for (const t of g.items) {
      const meta = [
        "`P" + t.priority + "`",
        t.due ? "📅 " + new Date(t.due).toLocaleDateString("ru-RU") : "",
        t.tags.map((x) => "#" + x).join(" "),
      ].filter(Boolean).join(" ");
      md += `- [${t.status === "done" ? "x" : " "}] ${t.title} ${meta}\n`;
      for (const s of t.subtasks) md += `  - [${s.done ? "x" : " "}] ${s.title}\n`;
    }
  }
  return md;
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else inQ = false;
      } else cell += c;
    } else if (c === '"') inQ = true;
    else if (c === "," || c === ";") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

const COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6"];

function normTask(raw: Record<string, unknown>, fallbackProject: string | null = null): Task {
  const dueRaw = raw.due ?? raw.date ?? raw.deadline;
  let due: number | null = null;
  if (typeof dueRaw === "number") due = dueRaw;
  else if (typeof dueRaw === "string" && dueRaw) {
    const t = Date.parse(dueRaw);
    if (!Number.isNaN(t)) due = t;
  }
  const pr = Number(raw.priority ?? 4);
  const status = ["todo", "progress", "review", "done"].includes(String(raw.status)) ? (raw.status as Task["status"]) : raw.completed ? "done" : "todo";
  return {
    id: typeof raw.id === "string" ? raw.id : uid(),
    title: String(raw.title ?? raw.content ?? raw.name ?? "Без названия").slice(0, 300),
    notes: String(raw.notes ?? raw.description ?? raw.desc ?? ""),
    status,
    priority: (pr >= 1 && pr <= 4 ? pr : 4) as Task["priority"],
    projectId: typeof raw.projectId === "string" ? raw.projectId : fallbackProject,
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : Array.isArray(raw.labels) ? raw.labels.map(String) : [],
    due, hasTime: due ? /T\d/.test(String(dueRaw)) : false,
    reminderMin: null, recurrence: null,
    estimateMin: typeof raw.estimateMin === "number" ? raw.estimateMin : null,
    subtasks: Array.isArray(raw.subtasks) ? (raw.subtasks as Task["subtasks"]) : [],
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    completedAt: status === "done" ? (typeof raw.completedAt === "number" ? raw.completedAt : Date.now()) : null,
    archived: Boolean(raw.archived), deletedAt: null,
    order: typeof raw.order === "number" ? raw.order : Math.random(),
    trackedSec: typeof raw.trackedSec === "number" ? raw.trackedSec : 0,
    entries: [],
  };
}

export function importNative(text: string): { tasks: Task[]; projects: Project[]; sessions?: AppState["sessions"] } {
  const data = JSON.parse(text);
  if (data?.version === 1 && Array.isArray(data.tasks) && Array.isArray(data.projects)) {
    const tasks = (data.tasks as Partial<Task>[]).map((t) => ({ ...normTask({}), ...t }) as Task);
    return { tasks, projects: data.projects, sessions: Array.isArray(data.sessions) ? data.sessions : undefined };
  }
  const tasks = Array.isArray(data) ? data : data.tasks;
  if (!Array.isArray(tasks)) throw new Error("Не найден массив tasks");
  const projects: Project[] = Array.isArray(data.projects)
    ? data.projects.map((p: Record<string, unknown>, i: number) => ({ id: String(p.id ?? uid()), name: String(p.name ?? "Проект"), color: String(p.color ?? COLORS[i % COLORS.length]), icon: String(p.icon ?? "folder") }))
    : [];
  return { tasks: tasks.map((t: Record<string, unknown>) => normTask(t)), projects };
}

export function importTodoist(text: string): { tasks: Task[]; projects: Project[] } {
  const data = JSON.parse(text);
  const items = data.items ?? data.tasks;
  if (!Array.isArray(items)) throw new Error("Формат Todoist: ожидается items[]");
  const prMap = new Map<string, Project>();
  for (const p of data.projects ?? []) {
    prMap.set(String(p.id), { id: "td-" + p.id, name: String(p.name), color: COLORS[prMap.size % COLORS.length], icon: "folder" });
  }
  const tasks = items.map((it: Record<string, unknown>) => {
    const t = normTask({ ...it, title: it.content, due: (it.due as Record<string, unknown> | null)?.date ?? null });
    // Todoist API: priority 4 = P1
    const tp = Number(it.priority ?? 1);
    t.priority = (tp >= 1 && tp <= 4 ? 5 - tp : 4) as Task["priority"];
    t.projectId = prMap.get(String(it.project_id))?.id ?? null;
    return t;
  });
  return { tasks, projects: [...prMap.values()] };
}

export function importTrello(text: string): { tasks: Task[]; projects: Project[] } {
  const data = JSON.parse(text);
  if (!Array.isArray(data.cards)) throw new Error("Формат Trello: ожидается cards[]");
  const lists = new Map<string, string>((data.lists ?? []).map((l: Record<string, unknown>) => [String(l.id), String(l.name).toLowerCase()]));
  const board: Project = { id: "trello-" + uid().slice(0, 6), name: String(data.name ?? "Trello"), color: "#2fd4e6", icon: "folder" };
  const tasks = data.cards.map((c: Record<string, unknown>) => {
    const ln = lists.get(String(c.idList)) ?? "";
    const status: Task["status"] = c.closed || /done|готов|выполн/.test(ln) ? "done" : /review|ревью|проверк/.test(ln) ? "review" : /doing|работ|progress/.test(ln) ? "progress" : "todo";
    const t = normTask({ title: c.name, notes: c.desc, due: c.due, status });
    t.projectId = board.id;
    return t;
  });
  return { tasks, projects: [board] };
}

export function importNotionCSV(text: string): { tasks: Task[]; projects: Project[] } {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error("CSV пуст");
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names: string[]) => head.findIndex((h) => names.some((n) => h.includes(n)));
  const iName = col("name", "назван", "task", "задач");
  const iStatus = col("status", "статус");
  const iPriority = col("priority", "приоритет");
  const iDate = col("date", "due", "срок", "дата");
  const iTags = col("tags", "теги");
  if (iName < 0) throw new Error("Не найдена колонка Name/Название");
  const tasks = rows.slice(1).map((r) => {
    const st = (r[iStatus] ?? "").toLowerCase();
    const status: Task["status"] = /done|готов|выполн/.test(st) ? "done" : /review|ревью/.test(st) ? "review" : /progress|работ/.test(st) ? "progress" : "todo";
    const prM = (r[iPriority] ?? "").match(/[1-4]/);
    return normTask({
      title: r[iName], status,
      priority: prM ? Number(prM[0]) : 4,
      due: iDate >= 0 ? r[iDate] : null,
      tags: iTags >= 0 ? (r[iTags] ?? "").split(/[, ]+/).filter(Boolean) : [],
    });
  });
  return { tasks, projects: [] };
}