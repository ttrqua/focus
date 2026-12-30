import { invoke, isDesktop } from "./desktop";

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
  | { action: "delete_done" }
  | { action: "digest" }
  | { action: "reschedule"; query: string; target: string };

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
const MODEL_TTL_MS = 5 * 60_000;
const FAIL_TTL_MS = 20_000;

let cachedModel: { name: string; at: number } | null = null;
let failedAt = 0;
let lastStatusLog = "";

function logNluStatus(available: boolean, model: string | null, detail?: string) {
  const key = `${available ? "on" : "off"}|${model ?? ""}|${detail ?? ""}`;
  if (key === lastStatusLog) return;
  lastStatusLog = key;
  if (available && model) {
    console.info(`[NLU] работает · модель: ${model}${detail ? ` (${detail})` : ""}`);
  } else {
    console.warn(
      `[NLU] не работает · ${detail ?? "Ollama недоступна"}${model ? ` · модель: ${model}` : ""} — используется резервный парсер`
    );
  }
}

async function listModels(): Promise<string[]> {
  if (isDesktop) {
    // В приложении запрос идёт через Rust: нет CORS и не нужен доступ к localhost из webview.
    return invoke<string[]>("ollama_models");
  }
  const res = await fetch(`${OLLAMA_BASE}/api/tags`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data?.models ?? []).map((m: { name?: string; model?: string }) => String(m.name ?? m.model ?? ""));
}

async function pickModel(): Promise<string | null> {
  if (cachedModel && Date.now() - cachedModel.at < MODEL_TTL_MS) {
    logNluStatus(true, cachedModel.name);
    return cachedModel.name;
  }
  if (Date.now() - failedAt < FAIL_TTL_MS) return null;
  try {
    const names = await listModels();
    if (names.length === 0) {
      logNluStatus(false, null, "Ollama запущена, но модели не установлены");
      failedAt = Date.now();
      cachedModel = null;
      return null;
    }
    for (const pref of PREFERRED_MODELS) {
      if (names.includes(pref)) {
        cachedModel = { name: pref, at: Date.now() };
        logNluStatus(true, pref);
        return pref;
      }
    }
    const other = names.find((n) => /^qwen2\.5/i.test(n)) ?? null;
    if (other) {
      cachedModel = { name: other, at: Date.now() };
      logNluStatus(true, other, "запасная модель qwen2.5");
      return other;
    }
    logNluStatus(
      false,
      null,
      `нужна модель ${PREFERRED_MODELS.join(" или ")}, установлены: ${names.slice(0, 6).join(", ")}`
    );
  } catch (e) {
    /* Ollama не запущена или недоступна */
    logNluStatus(
      false,
      null,
      `Ollama не отвечает на 127.0.0.1:11434${e instanceof Error && e.message ? ` (${e.message})` : ""}`
    );
  }
  // Недоступность не кэшируем как модель: после запуска Ollama повторим проверку.
  failedAt = Date.now();
  cachedModel = null;
  return null;
}

/** Честная проверка доступности локальной Ollama для подсказки в интерфейсе. */
export async function ollamaStatus(): Promise<{ available: boolean; model: string | null }> {
  const model = await pickModel();
  if (model) return { available: true, model };
  try {
    const names = await listModels();
    if (names.length === 0) {
      logNluStatus(false, null, "Ollama запущена, но модели не установлены");
      return { available: false, model: null };
    }
    const compatible = PREFERRED_MODELS.find((m) => names.includes(m)) ?? names.find((n) => /^qwen2\.5/i.test(n));
    if (compatible) {
      cachedModel = { name: compatible, at: Date.now() };
      failedAt = 0;
      logNluStatus(true, compatible);
      return { available: true, model: compatible };
    }
    // pickModel уже написал в консоль, какие модели установлены.
    return { available: false, model: names[0] };
  } catch (e) {
    logNluStatus(
      false,
      null,
      `Ollama не отвечает на 127.0.0.1:11434${e instanceof Error && e.message ? ` (${e.message})` : ""}`
    );
    return { available: false, model: null };
  }
}

async function chat(body: unknown): Promise<string> {
  if (isDesktop) {
    return invoke<string>("ollama_chat", { payload: JSON.stringify(body) });
  }
  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  return String(data?.message?.content ?? "");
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
8. reschedule: query — фрагмент названия существующей задачи; target — срок словами как сказал пользователь («завтра», «сегодня», «через неделю», «в пятницу в 15:00», «без срока»). Используй для «перенеси …», «отложи …», «сдвинь срок …».
9. digest: «что у меня на сегодня?», «что по плану?», «дайджест» → {"action":"digest"}.
10. Если фраза не команда — {"action":"none"}.
11. Не добавляй поля вне примеров и текст вокруг JSON.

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
{"action":"digest"}
{"action":"reschedule","query":"...","target":"завтра"}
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
«что у меня на сегодня?» → {"action":"digest"}
«перенеси задачу отчёт на завтра» → {"action":"reschedule","query":"отчёт","target":"завтра"}
«отложи полить цветы на следующую неделю» → {"action":"reschedule","query":"полить цветы","target":"через неделю"}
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
  if (!model) {
    console.info(`[NLU] запрос «${text}»: модель недоступна → разбираю резервным парсером`);
    return { action: "none" };
  }
  console.info(`[NLU] запрос «${text}» → модель ${model}`);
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

  try {
    const raw = await chat(body);
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.action === "string") {
      console.info(`[NLU] модель ${model} вернула действие: ${parsed.action}`);
      return parsed as NluAction;
    }
    console.warn(`[NLU] модель ${model} вернула JSON без action — перехожу на парсер`);
  } catch (e) {
    /* модель недоступна или вернула не JSON — вызывающий код перейдёт к регуляркам */
    console.warn(
      `[NLU] ошибка запроса к модели ${model} — перехожу на парсер:`,
      e instanceof Error ? e.message : e
    );
    logNluStatus(false, null, `ошибка запроса к модели ${model}`);
    failedAt = Date.now();
    cachedModel = null;
  }
  return { action: "none" };
}