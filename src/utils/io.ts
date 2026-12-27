import type { AppState, Priority, Project, Task } from "../types";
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
  const head = ["title", "status", "priority", "project", "tags", "due", "estimate_min", "tracked_sec", "completed_at", "reschedule_count", "notes"];
  const rows = tasks.filter((t) => !t.deletedAt).map((t) =>
    [
      t.title, t.status, "P" + t.priority,
      projects.find((p) => p.id === t.projectId)?.name ?? "",
      t.tags.join(" "),
      t.due ? new Date(t.due).toISOString() : "",
      t.estimateMin?.toString() ?? "",
      t.trackedSec.toString(),
      t.completedAt ? new Date(t.completedAt).toISOString() : "",
      String(t.rescheduleCount ?? 0),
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

/** Дата из ячейки импорта: ISO, «27.12.2026», «27/12/2026 15:00» и т.п. */
function parseDateCell(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s) return null;
  const direct = Date.parse(s);
  if (!Number.isNaN(direct)) return direct;
  const m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (m) {
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] ?? 18), Number(m[5] ?? 0)).getTime();
  }
  return null;
}

/** Статус из внешнего источника: латиница/кириллица, Todoist/Trello/Things/CSV. */
export function normStatus(raw: unknown, completed = false): Task["status"] {
  if (completed) return "done";
  const s = String(raw ?? "").toLowerCase().trim();
  if (!s) return "todo";
  if (/done|complete|completed|closed|finished|готов|выполн|заверш|сделан|^\[x\]/.test(s)) return "done";
  if (/block|блок|застрял/.test(s)) return "blocked";
  if (/wait|ожид|жд[её]т|on\s*hold|pause|отложен|в ожидании/.test(s)) return "waiting";
  if (/review|ревью|проверк|verify|на проверке/.test(s)) return "review";
  if (/progress|doing|in[-_\s]?progress|работ|active|started|в процессе/.test(s)) return "progress";
  return "todo";
}

/** Приоритет из внешнего источника: P1..P4, 1..4, слова «высокий/средний/низкий». */
export function normPriority(raw: unknown): Priority {
  if (typeof raw === "number") return raw >= 1 && raw <= 4 ? (raw as Priority) : 4;
  const s = String(raw ?? "").toLowerCase().trim();
  const p = s.match(/^p\s*([1-4])$/);
  if (p) return Number(p[1]) as Priority;
  if (/^[1-4]$/.test(s)) return Number(s) as Priority;
  if (/urgent|critical|срочн|критич|самый высокий/.test(s)) return 1;
  if (/high|высок/.test(s)) return 2;
  if (/medium|normal|средн|обычн/.test(s)) return 3;
  if (/low|низк|минимал/.test(s)) return 4;
  return 4;
}

function projectRegistry() {
  const projects: Project[] = [];
  const byName = new Map<string, Project>();
  const idFor = (raw: string): string | null => {
    const name = raw.trim();
    if (!name) return null;
    const key = name.toLowerCase();
    let p = byName.get(key);
    if (!p) {
      p = { id: "imp-" + uid().slice(0, 8), name, color: COLORS[projects.length % COLORS.length], icon: "folder" };
      byName.set(key, p);
      projects.push(p);
    }
    return p.id;
  };
  return { projects, idFor };
}

const splitTags = (raw: unknown): string[] =>
  Array.isArray(raw)
    ? raw.map((x) => String(x).trim().replace(/^#/, "").toLowerCase()).filter(Boolean)
    : String(raw ?? "").split(/[,;]\s*|\s+/).map((x) => x.trim().replace(/^#/, "").toLowerCase()).filter(Boolean);

function normTask(raw: Record<string, unknown>, fallbackProject: string | null = null): Task {
  const dueRaw = raw.due ?? raw.date ?? raw.deadline;
  const due = parseDateCell(dueRaw);
  const pr = Number(raw.priority ?? 4);
  const status = normStatus(raw.status, Boolean(raw.completed));
  const hasTime = typeof raw.hasTime === "boolean"
    ? raw.hasTime
    : due !== null && typeof dueRaw === "string" && /[T ]\d{1,2}:\d{2}/.test(dueRaw);
  const resched = Number(raw.rescheduleCount ?? raw.reschedule_count ?? 0);
  return {
    id: typeof raw.id === "string" ? raw.id : uid(),
    title: String(raw.title ?? raw.content ?? raw.name ?? "Без названия").slice(0, 300),
    notes: String(raw.notes ?? raw.description ?? raw.desc ?? ""),
    status,
    priority: (pr >= 1 && pr <= 4 ? pr : 4) as Priority,
    projectId: typeof raw.projectId === "string" ? raw.projectId : fallbackProject,
    tags: splitTags(raw.tags ?? raw.labels),
    due, hasTime,
    reminderMin: null, recurrence: null,
    estimateMin: typeof raw.estimateMin === "number" ? raw.estimateMin : null,
    subtasks: Array.isArray(raw.subtasks) ? (raw.subtasks as Task["subtasks"]) : [],
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    completedAt: status === "done" ? (typeof raw.completedAt === "number" ? raw.completedAt : Date.now()) : null,
    archived: Boolean(raw.archived), deletedAt: null,
    order: typeof raw.order === "number" ? raw.order : Math.random(),
    trackedSec: typeof raw.trackedSec === "number" ? raw.trackedSec : 0,
    entries: Array.isArray(raw.entries) ? (raw.entries as Task["entries"]) : [],
    rescheduleCount: Number.isFinite(resched) && resched > 0 ? Math.round(resched) : 0,
  };
}

export function importNative(text: string): { tasks: Task[]; projects: Project[]; sessions?: AppState["sessions"]; notes?: AppState["notes"] } {
  const data = JSON.parse(text);
  const notes = Array.isArray(data?.notes) ? (data.notes as AppState["notes"]) : undefined;
  if (data?.version === 1 && Array.isArray(data.tasks) && Array.isArray(data.projects)) {
    const tasks = (data.tasks as Partial<Task>[]).map((t) => ({ ...normTask({}), ...t }) as Task);
    return { tasks, projects: data.projects, sessions: Array.isArray(data.sessions) ? data.sessions : undefined, notes };
  }
  const tasks = Array.isArray(data) ? data : data.tasks;
  if (!Array.isArray(tasks)) throw new Error("Не найден массив tasks");
  const projects: Project[] = Array.isArray(data.projects)
    ? data.projects.map((p: Record<string, unknown>, i: number) => ({ id: String(p.id ?? uid()), name: String(p.name ?? "Проект"), color: String(p.color ?? COLORS[i % COLORS.length]), icon: String(p.icon ?? "folder") }))
    : [];
  return { tasks: tasks.map((t: Record<string, unknown>) => normTask(t)), projects, notes };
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
    const t = normTask({ ...it, title: it.content, due: (it.due as Record<string, unknown> | null)?.date ?? null, completed: Boolean(it.checked) });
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
    const status = normStatus(ln, Boolean(c.closed));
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
    return normTask({
      title: r[iName],
      status: iStatus >= 0 ? r[iStatus] : undefined,
      priority: iPriority >= 0 ? normPriority(r[iPriority]) : 4,
      due: iDate >= 0 ? r[iDate] : null,
      tags: iTags >= 0 ? splitTags(r[iTags]) : [],
    });
  });
  return { tasks, projects: [] };
}

/**
 * Импорт CSV общего вида: колонки Title/Name/Задача, Status, Priority, Due/Срок,
 * Project, Tags, Notes, Estimate, Completed, Reschedule_count. Подходит для таблиц
 * из Trello CSV, Excel/Google Sheets и самодельных списков.
 */
export function importGenericCSV(text: string): { tasks: Task[]; projects: Project[] } {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error("CSV пуст");
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/^\uFEFF/, ""));
  // Служебные колонки дат: не должны становиться дедлайном (Due).
  const isDateMeta = (h: string) => /(?:^|[\s_])(?:completed|updated|created|imported|reschedule)(?:$|[\s_]|_)|выполн|обновл|создан|перенос/.test(h);
  // Сопоставление колонок: точное имя → «Due Date»/«Due_at»/«Due (ISO)» → вхождение.
  const col = (...names: string[]) => {
    for (const n of names) {
      const i = head.findIndex((h) => h === n);
      if (i >= 0) return i;
    }
    for (const n of names) {
      const i = head.findIndex((h) => h.startsWith(n + " ") || h.startsWith(n + "_") || h.startsWith(n + "-") || h.startsWith(n + "("));
      if (i >= 0) return i;
    }
    for (const n of names) {
      const i = head.findIndex((h) => h.includes(n));
      if (i >= 0) return i;
    }
    return -1;
  };
  const iName = col("title", "name", "task", "задача", "назван", "content", "summary", "todo");
  if (iName < 0) throw new Error("Не найдена колонка Title/Name/Задача");
  const iStatus = col("status", "статус", "state");
  const iPriority = col("priority", "приоритет", "prio");
  const dateCol = col("due", "deadline", "date", "срок", "дата");
  const iDate = dateCol >= 0 && !isDateMeta(head[dateCol]) ? dateCol : -1;
  const iProject = col("project", "проект", "list", "список", "folder");
  const iTags = col("tags", "labels", "теги", "метки");
  const iNotes = col("notes", "description", "desc", "описан", "заметк", "comment");
  const iEst = col("estimate", "оценк", "duration");
  const iDone = col("completed", "completed_at", "дата выполнения");
  const iResch = col("reschedule", "перенос");
  const iArch = col("archived", "архив");
  const reg = projectRegistry();
  const tasks: Task[] = [];

  for (const r of rows.slice(1)) {
    const title = (r[iName] ?? "").trim();
    if (!title) continue;
    const doneRaw = iDone >= 0 ? (r[iDone] ?? "").trim() : "";
    const doneDate = doneRaw ? parseDateCell(doneRaw) : null;
    const doneFlag = doneDate !== null || /^(?:1|true|yes|да|x|✓|done|готово|выполнено|завершено)$/i.test(doneRaw);
    const status = normStatus(iStatus >= 0 ? r[iStatus] : undefined, doneFlag);
    let completedAt: number | undefined = doneDate !== null ? doneDate : undefined;
    if (status === "done" && completedAt === undefined) completedAt = Date.now();
    const projectName = iProject >= 0 ? (r[iProject] ?? "").trim() : "";
    const tags = iTags >= 0 ? splitTags(r[iTags]) : [];
    const estStr = iEst >= 0 ? (r[iEst] ?? "").replace(",", ".") : "";
    const estNum = Number(estStr.replace(/[^\d.]/g, ""));
    const reschStr = iResch >= 0 ? (r[iResch] ?? "") : "";
    const reschNum = Number(reschStr.replace(/[^\d]/g, ""));
    const dueRaw = iDate >= 0 ? (r[iDate] ?? "") : "";
    const archived = iArch >= 0 ? /^(1|true|yes|да|архив)/i.test((r[iArch] ?? "").trim()) : false;
    tasks.push(normTask({
      title,
      notes: iNotes >= 0 ? r[iNotes] ?? "" : "",
      status,
      priority: iPriority >= 0 ? normPriority(r[iPriority]) : 4,
      projectId: reg.idFor(projectName),
      due: dueRaw || null,
      tags,
      estimateMin: Number.isFinite(estNum) && estNum > 0 ? estNum : null,
      completedAt: completedAt ?? null,
      rescheduleCount: Number.isFinite(reschNum) ? reschNum : 0,
      archived,
    }));
  }
  if (!tasks.length) throw new Error("В CSV нет задач");
  return { tasks, projects: reg.projects };
}

/**
 * Импорт Things (CSV или JSON): To-Do/задачи с проектами, областью, тегами,
 * сроком, заметками и чек-листом. Заголовки и проекты из CSV не превращаются в задачи.
 */
export function importThings(text: string): { tasks: Task[]; projects: Project[] } {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    const data = JSON.parse(trimmed);
    const items: Record<string, unknown>[] = Array.isArray(data)
      ? data
      : Array.isArray(data.items) ? data.items
      : Array.isArray(data.tasks) ? data.tasks
      : Array.isArray(data.todos) ? data.todos
      : [];
    if (!items.length) throw new Error("Формат Things JSON: ожидается массив задач");
    const reg = projectRegistry();
    const tasks: Task[] = [];
    for (const it of items) {
      const type = String(it.type ?? "to-do").toLowerCase();
      const title = String(it.title ?? it.name ?? it.content ?? "").trim();
      if (!title) continue;
      const projectName = String(it.project ?? it.list ?? it.area ?? "").trim();
      const projectId = reg.idFor(projectName);
      if (/^(project|heading|area|проект|заголовок|область)$/.test(type)) continue;
      const checklist = Array.isArray(it.checklist)
        ? (it.checklist as unknown[]).map((c) => typeof c === "string" ? c : String((c as Record<string, unknown>)?.title ?? (c as Record<string, unknown>)?.name ?? "")).filter(Boolean).map((c) => `- [ ] ${c}`).join("\n")
        : String(it.checklist ?? "");
      const notes = [String(it.notes ?? it.note ?? ""), checklist].filter((x) => x.trim()).join("\n");
      const done = Boolean(it.completed) || normStatus(it.status ?? (it.done ? "done" : "todo")) === "done";
      const rawTags = it.tags ?? it.labels ?? "";
      tasks.push(normTask({
        title, notes,
        status: done ? "done" : normStatus(it.status),
        priority: normPriority(it.priority ?? ""),
        projectId,
        due: it.due ?? it.deadline ?? it.when ?? it.startDate ?? it.start ?? null,
        tags: splitTags(rawTags),
        estimateMin: typeof it.estimateMin === "number" ? it.estimateMin : null,
        completedAt: done ? (parseDateCell(it.completedAt ?? it.completed) ?? Date.now()) : null,
      }));
    }
    if (!tasks.length) throw new Error("В Things JSON нет задач");
    return { tasks, projects: reg.projects };
  }

  const rows = parseCSV(trimmed);
  if (rows.length < 2) throw new Error("CSV пуст");
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/^\uFEFF/, ""));
  // Приоритет у точного имени колонки, затем по порядку кандидатов («deadline»
  // важнее «when», даже если колонка When стоит в файле раньше).
  const col = (...names: string[]) => {
    for (const n of names) {
      const i = head.findIndex((h) => h === n);
      if (i >= 0) return i;
    }
    for (const n of names) {
      const i = head.findIndex((h) => h.includes(n));
      if (i >= 0) return i;
    }
    return -1;
  };
  const iType = col("type", "тип");
  const iName = col("title", "name", "to-do", "todo", "task", "назван", "задач");
  if (iName < 0) throw new Error("Не найдена колонка Title/To-Do");
  const iNotes = col("notes", "note", "заметк", "описан");
  const iStatus = col("status", "completed", "done", "статус", "выполнен");
  const iDue = col("due", "deadline", "when", "start", "срок", "дата");
  const iProj = col("project", "area", "list", "проект", "область", "список");
  const iTags = col("tags", "labels", "теги", "метки");
  const iChecklist = col("checklist", "subtasks", "подзадачи");
  const reg = projectRegistry();
  const tasks: Task[] = [];

  for (const r of rows.slice(1)) {
    const type = iType >= 0 ? (r[iType] ?? "").trim().toLowerCase() : "";
    const title = (r[iName] ?? "").trim();
    if (!title) continue;
    const projectName = iProj >= 0 ? (r[iProj] ?? "").trim() : "";
    if (/^(project|area|проект|область)$/.test(type)) { reg.idFor(projectName || title); continue; }
    if (/^(heading|заголовок)$/.test(type)) continue;
    const statusRaw = iStatus >= 0 ? (r[iStatus] ?? "").trim() : "";
    const completed = /^(true|yes|да|x|✓|1)$/i.test(statusRaw) || /done|complete|completed|выполн|готов|заверш/i.test(statusRaw);
    const dueRaw = iDue >= 0 ? (r[iDue] ?? "").trim() : "";
    const checklist = iChecklist >= 0 ? (r[iChecklist] ?? "").trim() : "";
    const notes = [iNotes >= 0 ? (r[iNotes] ?? "").trim() : "", checklist ? checklist.split(/\n|;/).map((c) => c.trim()).filter(Boolean).map((c) => /^\[[ xX]\]|^- /.test(c) ? c : `- [ ] ${c}`).join("\n") : ""].filter(Boolean).join("\n");
    tasks.push(normTask({
      title, notes,
      status: completed ? "done" : normStatus(statusRaw),
      priority: 4,
      projectId: reg.idFor(projectName),
      due: dueRaw || null,
      tags: iTags >= 0 ? splitTags(r[iTags]) : [],
      completedAt: completed ? Date.now() : null,
    }));
  }
  if (!tasks.length) throw new Error("В Things CSV нет задач");
  return { tasks, projects: reg.projects };
}