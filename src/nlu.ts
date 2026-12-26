export type NluSection = "today" | "all" | "upcoming" | "archive" | "analytics" | "settings" | "notes";

export type NluAction =
  | { action: "none" }
  | { action: "create_task"; title: string; due?: string | null; priority?: number | null; project?: string | null }
  | { action: "edit_task"; query: string; title?: string | null; notesAppend?: string | null; notesReplace?: string | null; due?: string | null; priority?: number | null; project?: string | null }
  | { action: "complete_task"; query?: string | null }
  | { action: "delete_task"; query: string }
  | { action: "start_track"; query: string }
  | { action: "stop_track" }
  | { action: "focus_task"; query: string }
  | { action: "create_note"; title?: string | null; text: string }
  | { action: "edit_note"; query: string; title?: string | null; append?: string | null; prepend?: string | null; replace?: string | null }
  | { action: "open"; section?: NluSection | null; project?: string | null; tag?: string | null; note?: string | null }
  | { action: "start_pomo" }
  | { action: "stop" }
  | { action: "delete_done" };

export interface NluContext {
  today: string;
  dateTable: string;
  nowTime: string;
  projects: string[];
  tasks: string[];
  notes: string[];
  currentSection: string;
  selectedTask?: string | null;
  selectedNote?: string | null;
  pomoTask?: string | null;
}

const OLLAMA_BASE = "http://127.0.0.1:11434";
const PREFERRED_MODELS = ["qwen2.5:3b", "qwen2.5:1.5b"];

let cachedModel: string | null = null;
async function pickModel(): Promise<string> {
  if (cachedModel) return cachedModel;
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/tags`);
    if (res.ok) {
      const data = await res.json();
      const names: string[] = (data?.models ?? []).map((m: any) => String(m.name ?? m.model ?? ""));
      for (const pref of PREFERRED_MODELS) {
        if (names.includes(pref)) { cachedModel = pref; return pref; }
      }
    }
  } catch { /* ignore */ }
  cachedModel = PREFERRED_MODELS[PREFERRED_MODELS.length - 1];
  return cachedModel;
}

function systemPrompt(ctx: NluContext): string {
  return `Ты — голосовой помощник приложения «Фокус» (задачи, проекты, заметки, трекинг, помодоро).
Верни СТРОГО один JSON-объект без пояснений и без markdown. Никаких других полей.

Дата и время:
Сегодня: ${ctx.today}, сейчас ${ctx.nowTime}.
Таблица дат (используй только эти даты для «сегодня», «завтра», «послезавтра», дней недели):
${ctx.dateTable}

Проекты пользователя: ${ctx.projects.length ? ctx.projects.join(", ") : "нет"}.
Активные задачи: ${ctx.tasks.length ? ctx.tasks.join(" | ") : "нет"}.
Заметки: ${ctx.notes.length ? ctx.notes.join(" | ") : "нет"}.
Текущий раздел: ${ctx.currentSection}.
Выбранная задача: ${ctx.selectedTask ?? "нет"}.
Выбранная заметка: ${ctx.selectedNote ?? "нет"}.
Задача в помодоро: ${ctx.pomoTask ?? "нет"}.

Правила:
1. Даты: формат "YYYY-MM-DDTHH:mm" (локальное время). Если время не названо — 18:00. Если дата не названа — due = null.
   «завтра» = строка «Завтра» в таблице; «послезавтра» = «Послезавтра»; «в пятницу» = ближайший подходящий день из таблицы.
2. project: указывай ТОЛЬКО если пользователь явно сказал «в проект X» / «проект X» / «в X», где X — один из проектов. Иначе null. Не придумывай проект.
3. title задачи: убери «нужно», «надо», «пожалуйста», даты, время, «проект …», теги, приоритет. Оставь суть.
4. edit_task: query — фрагмент существующего названия задачи. notesAppend — дописать в описание; notesReplace — заменить описание; title — новое название; due/priority/project — если меняются.
5. create_note: text — содержимое. edit_note: query — фрагмент названия/содержимого; append — дописать; prepend — в начало; replace — заменить целиком.
6. open: section = today|all|upcoming|archive|analytics|settings|notes; project — имя проекта; tag — тег; note — фрагмент названия заметки.
7. start_track / focus_task / complete_task / delete_task: query — фрагмент названия существующей задачи. Если задачи с таким названием НЕТ в списке «Активные задачи» — НЕ создавай задачу, верни {"action":"none"}.
8. Если фраза не команда — {"action":"none"}.
9. Не добавляй поля вне примеров и текст вокруг JSON.

Формат:
{"action":"create_task","title":"...","due":"2026-12-26T12:00","priority":null,"project":null}
{"action":"edit_task","query":"...","title":null,"notesAppend":"...","notesReplace":null,"due":null,"priority":null,"project":null}
{"action":"complete_task","query":"..."}
{"action":"delete_task","query":"..."}
{"action":"start_track","query":"..."}
{"action":"stop_track"}
{"action":"focus_task","query":"..."}
{"action":"create_note","title":null,"text":"..."}
{"action":"edit_note","query":"...","title":null,"append":"...","prepend":null,"replace":null}
{"action":"open","section":"notes","project":null,"tag":null,"note":null}
{"action":"start_pomo"}
{"action":"stop"}
{"action":"delete_done"}
{"action":"none"}

Примеры:
«завтра в 12.00 нужно полить цветы» → {"action":"create_task","title":"полить цветы","due":"2026-12-26T12:00","priority":null,"project":null}
«добавь задачу купить молоко в проект Дом» → {"action":"create_task","title":"купить молоко","due":null,"priority":null,"project":"Дом"}
«покажи настройки» → {"action":"open","section":"settings","project":null,"tag":null,"note":null}
«открой настройки» → {"action":"open","section":"settings","project":null,"tag":null,"note":null}
«открой заметки» → {"action":"open","section":"notes","project":null,"tag":null,"note":null}
«покажи аналитику» → {"action":"open","section":"analytics","project":null,"tag":null,"note":null}
«открой проект Работа» → {"action":"open","section":null,"project":"Работа","tag":null,"note":null}
«создай заметку идея для релиза» → {"action":"create_note","title":null,"text":"идея для релиза"}
«допиши в заметку идея для релиза: добавить тёмную тему» → {"action":"edit_note","query":"идея для релиза","title":null,"append":"добавить тёмную тему","prepend":null,"replace":null}
«включи трекинг на задаче полить цветы» → {"action":"start_track","query":"полить цветы"}
«включи трекинг на задачу полить орхидеи» → {"action":"start_track","query":"полить орхидеи"}
«включи трекинг на полить орхидеи» → {"action":"start_track","query":"полить орхидеи"}
«останови трекинг» → {"action":"stop_track"}
«включи фокус на задаче отчёт» → {"action":"focus_task","query":"отчёт"}
«включи фокус на задачу полить орхидеи» → {"action":"focus_task","query":"полить орхидеи"}
«включи фокус на задачи полить орхидеи» → {"action":"focus_task","query":"полить орхидеи"}
«фокус на полить орхидеи» → {"action":"focus_task","query":"полить орхидеи"}
«заверши задачу полить цветы» → {"action":"complete_task","query":"полить цветы"}
«как дела» → {"action":"none"}`;
}

export async function nlu(text: string, rawCtx: Partial<NluContext> | undefined): Promise<NluAction> {
  const now = new Date();
  const ctx: NluContext = {
    today: rawCtx?.today ?? now.toLocaleDateString("ru-RU"),
    dateTable: rawCtx?.dateTable ?? "",
    nowTime: rawCtx?.nowTime ?? now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
    projects: Array.isArray(rawCtx?.projects) ? rawCtx!.projects! : [],
    tasks: Array.isArray(rawCtx?.tasks) ? rawCtx!.tasks! : [],
    notes: Array.isArray(rawCtx?.notes) ? rawCtx!.notes! : [],
    currentSection: rawCtx?.currentSection ?? "",
    selectedTask: rawCtx?.selectedTask ?? null,
    selectedNote: rawCtx?.selectedNote ?? null,
    pomoTask: rawCtx?.pomoTask ?? null,
  };

  const model = await pickModel();
  console.log("[nlu] model:", model);
  const body = {
    model,
    stream: false,
    format: "json",
    messages: [
      { role: "system", content: systemPrompt(ctx) },
      { role: "user", content: text },
    ],
    options: { temperature: 0, num_predict: 220, num_ctx: 2048 },
  };

  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) return { action: "none" };
  const data = await res.json();
  const raw = data?.message?.content ?? "";
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.action === "string") return parsed as NluAction;
    return { action: "none" };
  } catch {
    return { action: "none" };
  }
}