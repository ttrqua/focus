import type { VoiceCommand } from "./parser";

export type VoiceAction =
  | VoiceCommand
  | { type: "project"; name: string }
  | { type: "complete_current" }
  | { type: "note"; text: string };

/** Расширенный разбор голосовых команд. Возвращает null, если фраза не команда. */
export function parseVoiceCommand(raw: string): VoiceAction | null {
  const text = raw.trim().toLowerCase().replace(/[.,!?]+$/g, "");
  if (!text) return null;
  const noteMatch = text.match(/^(?:заметка|заметку|запиши|записать|напиши)\s+(.+)/i);
  if (noteMatch) return { type: "note", text: noteMatch[1].trim() };

  // Показать разделы
  if (/(покажи|открой|перейди)\s+(сегодня|на сегодня)/.test(text)) return { type: "show", target: "today" };
  if (/(покажи|открой|перейди)\s+(все задачи|все|задачи)/.test(text)) return { type: "show", target: "all" };
  if (/(покажи|открой|перейди)\s+(план|предстоящие|календарь)/.test(text)) return { type: "show", target: "upcoming" };
  if (/(покажи|открой|перейди)\s+(аналитику|статистику)/.test(text)) return { type: "show", target: "analytics" };

  // Переключиться на проект
  const proj = text.match(/(?:переключись|открой|покажи)\s+(?:на\s+)?проект[е]?\s+(.+)/);
  if (proj) return { type: "project", name: proj[1].trim() };

  // Помодоро / фокус
  if (/(запусти|начни|включи|старт|запускай)\s+(помодор\w*|помидор\w*|таймер|фокус)/.test(text)) return { type: "pomo_start" };
  if (/(помодор|помидор)/.test(text)) return { type: "pomo_start" };
  if (/(режим\s+)?фокус/.test(text)) return { type: "focus_on" }
  if (/(останови|стоп|пауза)/.test(text)) return { type: "stop" };

  // Завершить текущую задачу
  if (/(заверши|выполни|сделай)\s+(текущую|задачу|эту)/.test(text)) return { type: "complete_current" };

  // Следующая задача
  if (/(следующая|следующую)\s+задачу/.test(text)) return { type: "next_task" };

  // Удалить выполненные
  if (/(удали|очисти)\s+(выполненные|готовые)/.test(text)) return { type: "delete_done" };

  // Повторить
  if (/^(повтори|ещё раз|еще раз)$/.test(text)) return { type: "repeat" };

  return null;
}