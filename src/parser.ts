import type { Priority, Recurrence } from "./types";
import { addDays, atTime, startOfDay, DAY } from "./utils/date";

/**
 * TS-зеркало крейта `parser` (pest + chrono) для интерактивного предпросмотра.
 * В десктоп-сборке те же правила живут в grammar.pest и парсятся в Rust;
 * здесь — та же семантика для живого UI.
 */

export interface Span {
  start: number;
  end: number;
  kind: "date" | "priority" | "tag" | "project" | "repeat" | "estimate";
  text: string;
}

export interface ParsedTask {
  title: string;
  due: number | null;
  hasTime: boolean;
  priority: Priority;
  tags: string[];
  project: string | null;
  recurrence: Recurrence | null;
  estimateMin: number | null;
  spans: Span[];
}

export type VoiceCommand =
  | { type: "show"; target: "today" | "all" | "upcoming" | "analytics" }
  | { type: "delete_done" }
  | { type: "focus_on" }
  | { type: "pomo_start" }
  | { type: "next_task" }
  | { type: "stop" }
  | { type: "repeat" }
  | { type: "digest" }
  | { type: "reschedule"; query: string; target: string };

export const COMMAND_HINTS: { phrase: string; desc: string }[] = [
  { phrase: "что у меня на сегодня", desc: "Дайджест: задачи на сегодня и ближайший срок" },
  { phrase: "показать на сегодня", desc: "Открыть раздел «Сегодня»" },
  { phrase: "показать все", desc: "Все задачи" },
  { phrase: "показать аналитику", desc: "Статистика и тепловая карта" },
  { phrase: "удалить выполненные", desc: "Мягкое удаление + Undo" },
  { phrase: "включить фокус", desc: "Режим фокусировки" },
  { phrase: "включи фокус на задаче отчёт", desc: "Помодоро + фокус на задаче" },
  { phrase: "старт помодоро", desc: "Запустить таймер 25/5" },
  { phrase: "следующая задача", desc: "Взять топ-задачу в работу" },
  { phrase: "перенеси задачу отчёт на завтра", desc: "Перенос срока: сегодня/завтра/через неделю/без срока" },
  { phrase: "перенеси задачу отчёт на пятницу в 15:00", desc: "Перенос на конкретный день и время" },
  { phrase: "переименуй задачу отчёт в итоги", desc: "Голосовое редактирование названия" },
  { phrase: "добавь к задаче отчёт заметку сдать до пятницы", desc: "Дописать заметку к задаче" },
  { phrase: "включи трекинг на задаче отчёт", desc: "Запустить учёт времени" },
  { phrase: "останови трекинг", desc: "Остановить таймер и трекинг" },
  { phrase: "стоп", desc: "Пауза таймера и трекинга" },
  { phrase: "повтори", desc: "Повторить последнюю фразу" },
];

const WEEKDAYS: Record<string, number> = {
  понедельник: 0, вторник: 1, среду: 2, среда: 2, четверг: 3, пятницу: 4, пятница: 4, субботу: 5, суббота: 5, воскресенье: 6,
};
const WEEKDAYS_PL: Record<string, number> = {
  понедельникам: 0, вторникам: 1, средам: 2, четвергам: 3, пятницам: 4, субботам: 5, воскресеньям: 6,
};

const num = (s: string): number => {
  const words: Record<string, number> = { час: 1, часа: 2, два: 2, две: 2, три: 3, четыре: 4, пять: 5, пару: 2, полтора: 1.5 };
  return words[s] ?? (parseFloat(s.replace(",", ".")) || 0);
};

export function parseCommand(raw: string): VoiceCommand | null {
  const s = raw.toLowerCase().trim().replace(/[.!?,]+$/g, "");
  // Дайджест на сегодня: «что у меня на сегодня?», «что сегодня по плану?»
  // (?![а-яёa-z]) вместо \b: в JS \b не считает кириллицу словесными символами.
  if (/^(?:что|что у меня|что там|расскажи)(?![а-яёa-z]).*(?<![а-яёa-z])(?:на сегодня|сегодня|по плану|в плане|дайджест)(?![а-яёa-z])/.test(s) && !/отч[её]т/.test(s)) {
    return { type: "digest" };
  }
  if (/^(?:дайджест|утренний дайджест|вечерний дайджест)$/.test(s)) return { type: "digest" };
  // Перенос: «перенеси задачу X на завтра», «перенеси X на пятницу в 15:00»
  const move = s.match(/^(?:перенеси|передвинь|отложи|сдвинь)\s+(?:задачу\s+)?(.+?)\s+(?:на|до)\s+(.+)$/);
  if (move) return { type: "reschedule", query: move[1].trim(), target: move[2].trim() };
  const move2 = s.match(/^задачу\s+(.+?)\s+(?:перенеси|передвинь|отложи|сдвинь)\s+(?:на|до)\s+(.+)$/);
  if (move2) return { type: "reschedule", query: move2[1].trim(), target: move2[2].trim() };
  if (/^(покажи|показать|открой|открыть)/.test(s)) {
    if (/сегодня/.test(s)) return { type: "show", target: "today" };
    if (/аналитик|статистик/.test(s)) return { type: "show", target: "analytics" };
    if (/недел|предстоящ|план/.test(s)) return { type: "show", target: "upcoming" };
    if (/все|всё/.test(s)) return { type: "show", target: "all" };
    return null; // «Показать отчёт клиенту» — это задача, а не команда
  }
  if (/удали(ть)? выполненн|очисти(ть)? выполненн/.test(s)) return { type: "delete_done" };
  if (/включи(ть)? фокус|режим фокус|фокусировк/.test(s)) return { type: "focus_on" };
  if (/(старт|запусти(ть)?|начать|включи(ть)?) (помодоро|pomodoro|таймер)|^помодоро$/.test(s)) return { type: "pomo_start" };
  if (/следующ(ая|ую) задач|дальше|что дальше/.test(s)) return { type: "next_task" };
  if (/^(стоп|пауза|останови(сь|ть)?)$/.test(s)) return { type: "stop" };
  if (/^(повтори(ть)?|ещё раз|еще раз)$/.test(s)) return { type: "repeat" };
  return null;
}

export function parseTask(raw: string, now = Date.now()): ParsedTask {
  const spans: Span[] = [];
  let s = raw;
  const mark = (re: RegExp, kind: Span["kind"], fn: (m: RegExpMatchArray) => void) => {
    const m = s.match(re);
    if (m && m.index !== undefined) {
      fn(m);
      spans.push({ start: m.index, end: m.index + m[0].length, kind, text: m[0] });
      s = s.slice(0, m.index) + "\u0000".repeat(m[0].length) + s.slice(m.index + m[0].length);
    }
  };

  let due: number | null = null;
  let hasTime = false;
  let hh = 9, mm = 0, timeGiven = false;
  let priority: Priority = 4;
  const tags: string[] = [];
  let project: string | null = null;
  let recurrence: Recurrence | null = null;
  let estimateMin: number | null = null;

  // приоритет
  mark(/\bp([1-4])\b/i, "priority", (m) => { priority = Number(m[1]) as Priority; });
  if (priority === 4) mark(/срочно|критично|высокий приоритет/i, "priority", (m) => { priority = /высокий/.test(m[0]) ? 2 : 1; });
  if (priority === 4) mark(/средний приоритет/i, "priority", () => { priority = 3; });
  if (priority === 4) mark(/низкий приоритет|не срочно/i, "priority", () => { priority = 4; });

  // проект и теги
  mark(/в проект[е]?\s+[«"']?([\wа-яёё -]+?)[»"']?(?=\s+(?:завтра|сегодня|послезавтра|через|кажд|по\s|в\s+\d|на\s+\d|#|p[1-4]|срочно)|[,.!?]|$)/i, "project", (m) => {
    project = m[1].trim();
  });
  let tagM: RegExpMatchArray | null;
  while ((tagM = s.match(/#([\wа-яё-]+)/i))) {
    tags.push(tagM[1].toLowerCase());
    mark(/#([\wа-яё-]+)/i, "tag", () => {});
  }

  // повторения
  mark(/каждый день|ежедневно/i, "repeat", () => { recurrence = { kind: "daily" }; });
  if (!recurrence) mark(/по будням/i, "repeat", () => { recurrence = { kind: "weekdays" }; });
  if (!recurrence) mark(/каждую неделю|еженедельно/i, "repeat", () => { recurrence = { kind: "weekly" }; });
  if (!recurrence) mark(/каждые (\d+) (?:дня|дней|день)/i, "repeat", (m) => { recurrence = { kind: "custom", interval: Number(m[1]) }; });
  if (!recurrence) {
    const pl = s.match(/по ((?:понедельникам|вторникам|средам|четвергам|пятницам|субботам|воскресеньям)(?:(?:,| и) ?(?:понедельникам|вторникам|средам|четвергам|пятницам|субботам|воскресеньям))*)/i);
    if (pl) {
      const days = pl[1].split(/,| и /).map((w) => WEEKDAYS_PL[w.trim().toLowerCase()]).filter((d) => d !== undefined);
      mark(new RegExp(pl[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "repeat", () => {
        recurrence = { kind: "weekly", weekdays: days };
      });
      const first = days.slice().sort((a, b) => a - b)[0];
      due = nextWeekday(now, first);
    }
  }

  // длительность / оценка
  mark(/на (\d+(?:[.,]\d+)?|полтора|пару|два|две|три) (часа|часов|час|минуты|минут|мин|ч)(?![а-яёa-z])/i, "estimate", (m) => {
    const n = num(m[1]);
    estimateMin = /ч/.test(m[2]) ? Math.round(n * 60) : Math.round(n);
  });

  // время
  mark(/в (\d{1,2})[:.](\d{2})/i, "date", (m) => { hh = Number(m[1]); mm = Number(m[2]); timeGiven = true; hasTime = true; });
  if (!timeGiven) mark(/в (\d{1,2}) (?:часов|часа|час)(?![а-яё])(?!\s*назад)/i, "date", (m) => { hh = Number(m[1]); mm = 0; timeGiven = true; hasTime = true; });
  if (!timeGiven) mark(/(?:^|\s)(?:к|в) (полдень|полночь)/i, "date", (m) => { hh = /полдень/.test(m[1]) ? 12 : 0; mm = 0; timeGiven = true; hasTime = true; });

  // «вечером», «утром»; «в 9» — только в конце фразы или перед другой меткой
  if (!timeGiven) mark(/(?<![а-яё\d])в (\d{1,2})(?: (утра|дня|вечера|ночи))(?![а-яё])/i, "date", (m) => {
    const h = Number(m[1]);
    hh = /дня|вечера/.test(m[2]) && h < 12 ? h + 12 : h % 24; mm = 0; timeGiven = true; hasTime = true;
  });
  if (!timeGiven) mark(/(?<![а-яё\d])в ([01]?\d|2[0-3])(?=\s*(?:$|[,.!]|#|\u0000|p[1-4]|срочно|сегодня|завтра|послезавтра))/i, "date", (m) => { hh = Number(m[1]); mm = 0; timeGiven = true; hasTime = true; });
  mark(/(?<![а-яё])(утром|дн[её]м|вечером|ночью)(?![а-яё])/i, "date", (m) => {
    const word = m[1].toLowerCase();
    if (!timeGiven) { hh = word === "утром" ? 9 : word === "вечером" ? 19 : word === "ночью" ? 23 : 13; mm = 0; timeGiven = true; hasTime = true; }
    else if (word === "вечером" && hh < 12) hh += 12;
  });

  // относительные даты
  mark(/через (день|неделю|месяц|год)(?![а-яё])/i, "date", (m) => {
    const d = new Date(now);
    const unit = m[1].toLowerCase();
    if (unit === "день") d.setDate(d.getDate() + 1);
    else if (unit === "неделю") d.setDate(d.getDate() + 7);
    else if (unit === "месяц") d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
    due = d.getTime();
  });
  mark(/через (\d+|полтора|пару|два|две|три|час|полчаса) ?(минуты|минут|мин|часов|часа|час|дня|дней|день|недели|недель|неделю)?/i, "date", (m) => {
    const rawN = m[1];
    const unit = m[2] ?? (/час/.test(rawN) ? "час" : "дня");
    let n = /полчаса/.test(rawN) ? 0.5 : /час/.test(rawN) ? 1 : num(rawN) || 1;
    if (/мин/.test(unit)) due = now + n * 60_000;
    else if (/час/.test(unit)) due = now + n * 3_600_000;
    else if (/недел/.test(unit)) due = addDays(now, n * 7);
    else due = addDays(now, n);
    if (/мин|час/.test(unit)) { hasTime = true; } // точное смещение от «сейчас», без округления к часам
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])сегодня(?![а-яёa-z0-9])/i, "date", () => { due = startOfDay(now); });
  if (due === null) mark(/(?<![а-яёa-z0-9])завтра(?![а-яёa-z0-9])/i, "date", () => { due = startOfDay(addDays(now, 1)); });
  if (due === null) mark(/(?<![а-яёa-z0-9])послезавтра(?![а-яёa-z0-9])/i, "date", () => { due = startOfDay(addDays(now, 2)); });
  if (due === null) {
    const wd = s.match(/в (понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)(?![а-яё])/i);
    if (wd) {
      const target = WEEKDAYS[wd[1].toLowerCase()];
      mark(new RegExp(wd[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "date", () => { due = nextWeekday(now, target); });
    }
  }
  if (due === null) {
    const dm = s.match(/(\d{1,2}) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)/i);
    if (dm) {
      const months = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
      mark(new RegExp(dm[0], "i"), "date", () => {
        const d = new Date(now);
        d.setMonth(months.indexOf(dm[2].toLowerCase()), Number(dm[1]));
        if (d.getTime() < startOfDay(now)) d.setFullYear(d.getFullYear() + 1);
        due = startOfDay(d.getTime());
      });
    }
  }

  if (due !== null) {
    if (timeGiven) due = atTime(due, hh, mm);
    else if (!hasTime) due = atTime(due, 9, 0); // дата без времени → 09:00, показываем только дату
  } else if (timeGiven) {
    let t = atTime(now, hh, mm);
    if (t <= now) t = addDays(t, 1);
    due = t;
  }

  // spans в координатах исходной строки
  const cleanSpans: Span[] = [];
  for (const sp of spans) {
    const text = raw.slice(sp.start, sp.end);
    if (text.trim()) cleanSpans.push({ ...sp, text });
  }
  let title = s.replace(/\u0000/g, " ").replace(/\s{2,}/g, " ").replace(/^[\s,.-]+|[\s,.-]+$/g, "").trim();
  if (title) title = title[0].toUpperCase() + title.slice(1);

  return { title, due, hasTime, priority, tags, project, recurrence, estimateMin, spans: cleanSpans };
}

function nextWeekday(now: number, mondayIdx: number): number {
  const targetJs = (mondayIdx + 1) % 7;
  let t = addDays(startOfDay(now), 1);
  for (let i = 0; i < 7; i++) {
    if (new Date(t).getDay() === targetJs) return t;
    t += DAY;
  }
  return t;
}

/** Простая fuzzy-оценка (зеркало fuzzy-matcher SkimMatcherV2). */
export function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase(), t = text.toLowerCase();
  if (!q) return 1;
  if (t.includes(q)) return 100 - t.indexOf(q);
  let qi = 0, score = 0, streak = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) { qi++; streak++; score += 2 + streak; }
    else streak = 0;
  }
  return qi === q.length ? score : 0;
}