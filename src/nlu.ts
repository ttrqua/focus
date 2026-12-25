// src/nlu.ts
export type NluAction =
  | { action: "create_task"; title: string; due?: string | null; priority?: number | null; project?: string | null }
  | { action: "add_note"; text: string }
  | { action: "complete_current" }
  | { action: "show"; section: "today" | "all" | "upcoming" | "analytics" }
  | { action: "start_pomo" }
  | { action: "stop" }
  | { action: "delete_done" }
  | { action: "none" };

const OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL = "qwen2.5:1.5b";

export async function nlu(text: string, context: {
  today: string;
  projects: string[];
  currentTaskTitle?: string | null;
}): Promise<NluAction> {
  const system = `Ты — помощник приложения для задач. Верни СТРОГО один JSON-объект без пояснений.
Сегодня: ${context.today}.
Проекты пользователя: ${context.projects.join(", ") || "нет"}.
Текущая задача: ${context.currentTaskTitle ?? "нет"}.

Доступные действия:
- create_task: {"action":"create_task","title":"...","due":"ISO-дата или null","priority":1-4 или null,"project":"имя или null"}
- add_note: {"action":"add_note","text":"..."}
- complete_current: {"action":"complete_current"}
- show: {"action":"show","section":"today|all|upcoming|analytics"}
- start_pomo: {"action":"start_pomo"}
- stop: {"action":"stop"}
- delete_done: {"action":"delete_done"}
- none: {"action":"none"} — если фраза не является командой.

Примеры:
"позвонить Семёну завтра в 18:00" → {"action":"create_task","title":"позвонить Семёну","due":"2026-12-26T18:00","priority":null,"project":null}
"заверши эту задачу" → {"action":"complete_current"}
"покажи что на сегодня" → {"action":"show","section":"today"}
"как дела" → {"action":"none"}`;

  const body = {
    model: MODEL,
    stream: false,
    format: "json",
    messages: [
      { role: "system", content: system },
      { role: "user", content: text },
    ],
    options: { temperature: 0.1, num_predict: 120 },
  };

  const res = await fetch(OLLAMA_URL, {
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