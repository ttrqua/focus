import type { VoiceCommand } from "./parser";

export type VoiceAction =
  | VoiceCommand
  | { type: "project"; name: string }
  | { type: "complete_current" }
  | { type: "note"; text: string }
  | { type: "rename_task"; query: string; title: string }
  | { type: "append_note"; query: string; text: string };

/** Расширенный разбор голосовых команд. Возвращает null, если фраза не команда. */
export function parseVoiceCommand(raw: string): VoiceAction | null {
  const text = raw.trim().toLowerCase().replace(/[.,!?]+$/g, "");
  if (!text) return null;
  const noteMatch = text.match(/^(?:заметка|заметку|запиши|записать|напиши)\s+(.+)/i);
  if (noteMatch) return { type: "note", text: noteMatch[1].trim() };

  // Дайджест на сегодня (без \b: JS не считает кириллицу \w-символами)
  if (
    /^(?:что(?:\s+у\s+меня|\s+там)?|расскажи)(?![а-яёa-z]).*(?<![а-яёa-z])(?:на сегодня|сегодня|по плану|в плане|дайджест)(?![а-яёa-z])/.test(text) &&
    !/отч[её]т/.test(text)
  ) return { type: "digest" };
  if (/^(?:утренний|вечерний)?\s*дайджест$/.test(text)) return { type: "digest" };

  // Перенос срока: «перенеси задачу X на завтра», «X перенеси на пятницу в 15:00»
  const move = text.match(/^(?:перенеси|передвинь|отложи|сдвинь)\s+(?:задачу\s+)?(.+?)\s+(?:на|до)\s+(.+)$/);
  if (move) return { type: "reschedule", query: move[1].trim(), target: move[2].trim() };
  const move2 = text.match(/^задачу\s+(.+?)\s+(?:перенеси|передвинь|отложи|сдвинь)\s+(?:на|до)\s+(.+)$/);
  if (move2) return { type: "reschedule", query: move2[1].trim(), target: move2[2].trim() };

  // Переименование: «переименуй задачу X в Y», «назови задачу X как Y»
  const rename = text.match(/^(?:переименуй|назови)\s+(?:задачу\s+)?(.+?)\s+(?:в|как)\s+(.+)$/);
  if (rename) return { type: "rename_task", query: rename[1].trim(), title: rename[2].trim() };

  // Заметка к задаче: «добавь к задаче X заметку Y», «допиши к задаче X: Y»
  const append = text.match(/^(?:добавь|допиши|запиши)\s+(?:к|в)\s+задаче\s+(.+?)\s*(?:заметку|в заметки|комментарий|:)\s*[:\s]\s*(.+)$/);
  if (append) return { type: "append_note", query: append[1].trim(), text: append[2].trim() };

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
  if (/(режим\s+)?фокус/.test(text)) return { type: "focus_on" };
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
