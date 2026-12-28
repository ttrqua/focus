"use strict";

// src/utils/date.ts
var DAY = 864e5;
var startOfDay = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
var addDays = (t, n) => {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
};
var atTime = (t, h, m) => {
  const d = new Date(t);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
var fmtTime = (t) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
var nextOccurrence = (base, r) => {
  const from = Math.max(base, Date.now());
  if (r.kind === "daily") return addDays(from, 1);
  if (r.kind === "custom") return addDays(from, r.interval ?? 2);
  if (r.kind === "monthly") {
    const src = new Date(base);
    const wantDay = Math.min(31, Math.max(1, Math.floor(r.monthDay ?? src.getDate())));
    const h = src.getHours(), m = src.getMinutes();
    const build = (monthOffset) => {
      const y = src.getFullYear(), mo = src.getMonth() + monthOffset;
      const last = new Date(y, mo + 1, 0).getDate();
      const d = new Date(y, mo, Math.min(wantDay, last), h, m, 0, 0);
      return d.getTime();
    };
    let i = 0;
    let cand = build(0);
    while (cand <= from && i < 48) {
      i++;
      cand = build(i);
    }
    return cand;
  }
  if (r.kind === "weekdays") {
    let t2 = addDays(from, 1);
    while ([0, 6].includes(new Date(t2).getDay())) t2 = addDays(t2, 1);
    return t2;
  }
  const targets = (r.weekdays?.length ? r.weekdays : [(new Date(from).getDay() + 6) % 7]).map((d) => (d + 1) % 7);
  let t = addDays(from, 1);
  for (let i = 0; i < 8; i++) {
    if (targets.includes(new Date(t).getDay())) return t;
    t = addDays(t, 1);
  }
  return addDays(from, 7);
};
var nextRecurrence = (base, r) => {
  if (r.paused) return null;
  const next = nextOccurrence(base, r);
  if (r.until != null && next > r.until) return null;
  return next;
};

// src/parser.ts
var COMMAND_HINTS = [
  { phrase: "\u0447\u0442\u043E \u0443 \u043C\u0435\u043D\u044F \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F", desc: "\u0414\u0430\u0439\u0434\u0436\u0435\u0441\u0442: \u0437\u0430\u0434\u0430\u0447\u0438 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0438 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0439 \u0441\u0440\u043E\u043A" },
  { phrase: "\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F", desc: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0440\u0430\u0437\u0434\u0435\u043B \xAB\u0421\u0435\u0433\u043E\u0434\u043D\u044F\xBB" },
  { phrase: "\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0432\u0441\u0435", desc: "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438" },
  { phrase: "\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443", desc: "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u0438 \u0442\u0435\u043F\u043B\u043E\u0432\u0430\u044F \u043A\u0430\u0440\u0442\u0430" },
  { phrase: "\u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435", desc: "\u041C\u044F\u0433\u043A\u043E\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435 + Undo" },
  { phrase: "\u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0444\u043E\u043A\u0443\u0441", desc: "\u0420\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0438\u0440\u043E\u0432\u043A\u0438" },
  { phrase: "\u0432\u043A\u043B\u044E\u0447\u0438 \u0444\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 \u043E\u0442\u0447\u0451\u0442", desc: "\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E + \u0444\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435" },
  { phrase: "\u0441\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E", desc: "\u0417\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0442\u0430\u0439\u043C\u0435\u0440 25/5" },
  { phrase: "\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430", desc: "\u0412\u0437\u044F\u0442\u044C \u0442\u043E\u043F-\u0437\u0430\u0434\u0430\u0447\u0443 \u0432 \u0440\u0430\u0431\u043E\u0442\u0443" },
  { phrase: "\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0438 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430", desc: "\u041F\u0435\u0440\u0435\u043D\u043E\u0441 \u0441\u0440\u043E\u043A\u0430: \u0441\u0435\u0433\u043E\u0434\u043D\u044F/\u0437\u0430\u0432\u0442\u0440\u0430/\u0447\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E/\u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430" },
  { phrase: "\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0438 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u043D\u0430 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0432 15:00", desc: "\u041F\u0435\u0440\u0435\u043D\u043E\u0441 \u043D\u0430 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u0434\u0435\u043D\u044C \u0438 \u0432\u0440\u0435\u043C\u044F" },
  { phrase: "\u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u0443\u0439 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u0432 \u0438\u0442\u043E\u0433\u0438", desc: "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0435 \u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F" },
  { phrase: "\u0434\u043E\u0431\u0430\u0432\u044C \u043A \u0437\u0430\u0434\u0430\u0447\u0435 \u043E\u0442\u0447\u0451\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u0441\u0434\u0430\u0442\u044C \u0434\u043E \u043F\u044F\u0442\u043D\u0438\u0446\u044B", desc: "\u0414\u043E\u043F\u0438\u0441\u0430\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u043A \u0437\u0430\u0434\u0430\u0447\u0435" },
  { phrase: "\u0432\u043A\u043B\u044E\u0447\u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 \u043E\u0442\u0447\u0451\u0442", desc: "\u0417\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0443\u0447\u0451\u0442 \u0432\u0440\u0435\u043C\u0435\u043D\u0438" },
  { phrase: "\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433", desc: "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0442\u0430\u0439\u043C\u0435\u0440 \u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433" },
  { phrase: "\u0441\u0442\u043E\u043F", desc: "\u041F\u0430\u0443\u0437\u0430 \u0442\u0430\u0439\u043C\u0435\u0440\u0430 \u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433\u0430" },
  { phrase: "\u043F\u043E\u0432\u0442\u043E\u0440\u0438", desc: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u044E\u044E \u0444\u0440\u0430\u0437\u0443" }
];
var WEEKDAYS = {
  \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A: 0,
  \u0432\u0442\u043E\u0440\u043D\u0438\u043A: 1,
  \u0441\u0440\u0435\u0434\u0443: 2,
  \u0441\u0440\u0435\u0434\u0430: 2,
  \u0447\u0435\u0442\u0432\u0435\u0440\u0433: 3,
  \u043F\u044F\u0442\u043D\u0438\u0446\u0443: 4,
  \u043F\u044F\u0442\u043D\u0438\u0446\u0430: 4,
  \u0441\u0443\u0431\u0431\u043E\u0442\u0443: 5,
  \u0441\u0443\u0431\u0431\u043E\u0442\u0430: 5,
  \u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435: 6
};
var WEEKDAYS_PL = {
  \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430\u043C: 0,
  \u0432\u0442\u043E\u0440\u043D\u0438\u043A\u0430\u043C: 1,
  \u0441\u0440\u0435\u0434\u0430\u043C: 2,
  \u0447\u0435\u0442\u0432\u0435\u0440\u0433\u0430\u043C: 3,
  \u043F\u044F\u0442\u043D\u0438\u0446\u0430\u043C: 4,
  \u0441\u0443\u0431\u0431\u043E\u0442\u0430\u043C: 5,
  \u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u044F\u043C: 6
};
var num = (s) => {
  const words = { \u0447\u0430\u0441: 1, \u0447\u0430\u0441\u0430: 2, \u0434\u0432\u0430: 2, \u0434\u0432\u0435: 2, \u0442\u0440\u0438: 3, \u0447\u0435\u0442\u044B\u0440\u0435: 4, \u043F\u044F\u0442\u044C: 5, \u043F\u0430\u0440\u0443: 2, \u043F\u043E\u043B\u0442\u043E\u0440\u0430: 1.5 };
  return words[s] ?? (parseFloat(s.replace(",", ".")) || 0);
};
function parseCommand(raw) {
  const s = raw.toLowerCase().trim().replace(/[.!?,]+$/g, "");
  if (/^(?:что|что у меня|что там|расскажи)(?![а-яёa-z]).*(?<![а-яёa-z])(?:на сегодня|сегодня|по плану|в плане|дайджест)(?![а-яёa-z])/.test(s) && !/отч[её]т/.test(s)) {
    return { type: "digest" };
  }
  if (/^(?:дайджест|утренний дайджест|вечерний дайджест)$/.test(s)) return { type: "digest" };
  const move = s.match(/^(?:перенеси|передвинь|отложи|сдвинь)\s+(?:задачу\s+)?(.+?)\s+(?:на|до)\s+(.+)$/);
  if (move) return { type: "reschedule", query: move[1].trim(), target: move[2].trim() };
  const move2 = s.match(/^задачу\s+(.+?)\s+(?:перенеси|передвинь|отложи|сдвинь)\s+(?:на|до)\s+(.+)$/);
  if (move2) return { type: "reschedule", query: move2[1].trim(), target: move2[2].trim() };
  if (/^(покажи|показать|открой|открыть)/.test(s)) {
    if (/сегодня/.test(s)) return { type: "show", target: "today" };
    if (/аналитик|статистик/.test(s)) return { type: "show", target: "analytics" };
    if (/недел|предстоящ|план/.test(s)) return { type: "show", target: "upcoming" };
    if (/все|всё/.test(s)) return { type: "show", target: "all" };
    return null;
  }
  if (/удали(ть)? выполненн|очисти(ть)? выполненн/.test(s)) return { type: "delete_done" };
  if (/включи(ть)? фокус|режим фокус|фокусировк/.test(s)) return { type: "focus_on" };
  if (/(старт|запусти(ть)?|начать|включи(ть)?) (помодоро|pomodoro|таймер)|^помодоро$/.test(s)) return { type: "pomo_start" };
  if (/следующ(ая|ую) задач|дальше|что дальше/.test(s)) return { type: "next_task" };
  if (/^(стоп|пауза|останови(сь|ть)?)$/.test(s)) return { type: "stop" };
  if (/^(повтори(ть)?|ещё раз|еще раз)$/.test(s)) return { type: "repeat" };
  return null;
}
function parseTask(raw, now2 = Date.now()) {
  const spans = [];
  let s = raw;
  const mark = (re, kind, fn) => {
    const m = s.match(re);
    if (m && m.index !== void 0) {
      fn(m);
      spans.push({ start: m.index, end: m.index + m[0].length, kind, text: m[0] });
      s = s.slice(0, m.index) + "\0".repeat(m[0].length) + s.slice(m.index + m[0].length);
    }
  };
  let due = null;
  let hasTime = false;
  let hh = 9, mm = 0, timeGiven = false;
  let priority = 4;
  const tags = [];
  let project = null;
  let recurrence = null;
  let estimateMin = null;
  mark(/\bp([1-4])\b/i, "priority", (m) => {
    priority = Number(m[1]);
  });
  if (priority === 4) mark(/срочно|критично|высокий приоритет/i, "priority", (m) => {
    priority = /высокий/.test(m[0]) ? 2 : 1;
  });
  if (priority === 4) mark(/средний приоритет/i, "priority", () => {
    priority = 3;
  });
  if (priority === 4) mark(/низкий приоритет|не срочно/i, "priority", () => {
    priority = 4;
  });
  mark(/в проект[е]?\s+[«"']?([\wа-яёё -]+?)[»"']?(?=\s+(?:завтра|сегодня|послезавтра|через|кажд|по\s|в\s+\d|на\s+\d|#|p[1-4]|срочно)|[,.!?]|$)/i, "project", (m) => {
    project = m[1].trim();
  });
  let tagM;
  while (tagM = s.match(/#([\wа-яё-]+)/i)) {
    tags.push(tagM[1].toLowerCase());
    mark(/#([\wа-яё-]+)/i, "tag", () => {
    });
  }
  mark(/каждый день|ежедневно/i, "repeat", () => {
    recurrence = { kind: "daily" };
  });
  if (!recurrence) mark(/по будням/i, "repeat", () => {
    recurrence = { kind: "weekdays" };
  });
  if (!recurrence) mark(/каждую неделю|еженедельно/i, "repeat", () => {
    recurrence = { kind: "weekly" };
  });
  if (!recurrence) mark(/каждые (\d+) (?:дня|дней|день)/i, "repeat", (m) => {
    recurrence = { kind: "custom", interval: Number(m[1]) };
  });
  if (!recurrence) {
    const pl = s.match(/по ((?:понедельникам|вторникам|средам|четвергам|пятницам|субботам|воскресеньям)(?:(?:,| и) ?(?:понедельникам|вторникам|средам|четвергам|пятницам|субботам|воскресеньям))*)/i);
    if (pl) {
      const days = pl[1].split(/,| и /).map((w) => WEEKDAYS_PL[w.trim().toLowerCase()]).filter((d) => d !== void 0);
      mark(new RegExp(pl[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "repeat", () => {
        recurrence = { kind: "weekly", weekdays: days };
      });
      const first = days.slice().sort((a, b) => a - b)[0];
      due = nextWeekday(now2, first);
    }
  }
  mark(/на (\d+(?:[.,]\d+)?|полтора|пару|два|две|три) (часа|часов|час|минуты|минут|мин|ч)(?![а-яёa-z])/i, "estimate", (m) => {
    const n = num(m[1]);
    estimateMin = /ч/.test(m[2]) ? Math.round(n * 60) : Math.round(n);
  });
  mark(/в (\d{1,2})[:.](\d{2})/i, "date", (m) => {
    hh = Number(m[1]);
    mm = Number(m[2]);
    timeGiven = true;
    hasTime = true;
  });
  if (!timeGiven) mark(/в (\d{1,2}) (?:часов|часа|час)(?![а-яё])(?!\s*назад)/i, "date", (m) => {
    hh = Number(m[1]);
    mm = 0;
    timeGiven = true;
    hasTime = true;
  });
  if (!timeGiven) mark(/(?:^|\s)(?:к|в) (полдень|полночь)/i, "date", (m) => {
    hh = /полдень/.test(m[1]) ? 12 : 0;
    mm = 0;
    timeGiven = true;
    hasTime = true;
  });
  if (!timeGiven) mark(/(?<![а-яё\d])в (\d{1,2})(?: (утра|дня|вечера|ночи))(?![а-яё])/i, "date", (m) => {
    const h = Number(m[1]);
    hh = /дня|вечера/.test(m[2]) && h < 12 ? h + 12 : h % 24;
    mm = 0;
    timeGiven = true;
    hasTime = true;
  });
  if (!timeGiven) mark(/(?<![а-яё\d])в ([01]?\d|2[0-3])(?=\s*(?:$|[,.!]|#|\u0000|p[1-4]|срочно|сегодня|завтра|послезавтра))/i, "date", (m) => {
    hh = Number(m[1]);
    mm = 0;
    timeGiven = true;
    hasTime = true;
  });
  mark(/(?<![а-яё])(утром|дн[её]м|вечером|ночью)(?![а-яё])/i, "date", (m) => {
    const word = m[1].toLowerCase();
    if (!timeGiven) {
      hh = word === "\u0443\u0442\u0440\u043E\u043C" ? 9 : word === "\u0432\u0435\u0447\u0435\u0440\u043E\u043C" ? 19 : word === "\u043D\u043E\u0447\u044C\u044E" ? 23 : 13;
      mm = 0;
      timeGiven = true;
      hasTime = true;
    } else if (word === "\u0432\u0435\u0447\u0435\u0440\u043E\u043C" && hh < 12) hh += 12;
  });
  mark(/через (день|неделю|месяц|год)(?![а-яё])/i, "date", (m) => {
    const d = new Date(now2);
    const unit = m[1].toLowerCase();
    if (unit === "\u0434\u0435\u043D\u044C") d.setDate(d.getDate() + 1);
    else if (unit === "\u043D\u0435\u0434\u0435\u043B\u044E") d.setDate(d.getDate() + 7);
    else if (unit === "\u043C\u0435\u0441\u044F\u0446") d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
    due = d.getTime();
  });
  mark(/через (\d+|полтора|пару|два|две|три|час|полчаса) ?(минуты|минут|мин|часов|часа|час|дня|дней|день|недели|недель|неделю)?/i, "date", (m) => {
    const rawN = m[1];
    const unit = m[2] ?? (/час/.test(rawN) ? "\u0447\u0430\u0441" : "\u0434\u043D\u044F");
    let n = /полчаса/.test(rawN) ? 0.5 : /час/.test(rawN) ? 1 : num(rawN) || 1;
    if (/мин/.test(unit)) due = now2 + n * 6e4;
    else if (/час/.test(unit)) due = now2 + n * 36e5;
    else if (/недел/.test(unit)) due = addDays(now2, n * 7);
    else due = addDays(now2, n);
    if (/мин|час/.test(unit)) {
      hasTime = true;
    }
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])сегодня(?![а-яёa-z0-9])/i, "date", () => {
    due = startOfDay(now2);
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])завтра(?![а-яёa-z0-9])/i, "date", () => {
    due = startOfDay(addDays(now2, 1));
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])послезавтра(?![а-яёa-z0-9])/i, "date", () => {
    due = startOfDay(addDays(now2, 2));
  });
  if (due === null) {
    const wd = s.match(/в (понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)(?![а-яё])/i);
    if (wd) {
      const target = WEEKDAYS[wd[1].toLowerCase()];
      mark(new RegExp(wd[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "date", () => {
        due = nextWeekday(now2, target);
      });
    }
  }
  if (due === null) {
    const dm = s.match(/(\d{1,2}) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)/i);
    if (dm) {
      const months = ["\u044F\u043D\u0432\u0430\u0440\u044F", "\u0444\u0435\u0432\u0440\u0430\u043B\u044F", "\u043C\u0430\u0440\u0442\u0430", "\u0430\u043F\u0440\u0435\u043B\u044F", "\u043C\u0430\u044F", "\u0438\u044E\u043D\u044F", "\u0438\u044E\u043B\u044F", "\u0430\u0432\u0433\u0443\u0441\u0442\u0430", "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044F", "\u043E\u043A\u0442\u044F\u0431\u0440\u044F", "\u043D\u043E\u044F\u0431\u0440\u044F", "\u0434\u0435\u043A\u0430\u0431\u0440\u044F"];
      mark(new RegExp(dm[0], "i"), "date", () => {
        const d = new Date(now2);
        d.setMonth(months.indexOf(dm[2].toLowerCase()), Number(dm[1]));
        if (d.getTime() < startOfDay(now2)) d.setFullYear(d.getFullYear() + 1);
        due = startOfDay(d.getTime());
      });
    }
  }
  if (due !== null) {
    if (timeGiven) due = atTime(due, hh, mm);
    else if (!hasTime) due = atTime(due, 9, 0);
  } else if (timeGiven) {
    let t = atTime(now2, hh, mm);
    if (t <= now2) t = addDays(t, 1);
    due = t;
  }
  const cleanSpans = [];
  for (const sp of spans) {
    const text = raw.slice(sp.start, sp.end);
    if (text.trim()) cleanSpans.push({ ...sp, text });
  }
  let title = s.replace(/\u0000/g, " ").replace(/\s{2,}/g, " ").replace(/^[\s,.-]+|[\s,.-]+$/g, "").trim();
  if (title) title = title[0].toUpperCase() + title.slice(1);
  return { title, due, hasTime, priority, tags, project, recurrence, estimateMin, spans: cleanSpans };
}
function nextWeekday(now2, mondayIdx) {
  const targetJs = (mondayIdx + 1) % 7;
  let t = addDays(startOfDay(now2), 1);
  for (let i = 0; i < 7; i++) {
    if (new Date(t).getDay() === targetJs) return t;
    t += DAY;
  }
  return t;
}

// src/voiceCommands.ts
function parseVoiceCommand(raw) {
  const text = raw.trim().toLowerCase().replace(/[.,!?]+$/g, "");
  if (!text) return null;
  const noteMatch = text.match(/^(?:заметка|заметку|запиши|записать|напиши)\s+(.+)/i);
  if (noteMatch) return { type: "note", text: noteMatch[1].trim() };
  if (/^(?:что(?:\s+у\s+меня|\s+там)?|расскажи)(?![а-яёa-z]).*(?<![а-яёa-z])(?:на сегодня|сегодня|по плану|в плане|дайджест)(?![а-яёa-z])/.test(text) && !/отч[её]т/.test(text)) return { type: "digest" };
  if (/^(?:утренний|вечерний)?\s*дайджест$/.test(text)) return { type: "digest" };
  const move = text.match(/^(?:перенеси|передвинь|отложи|сдвинь)\s+(?:задачу\s+)?(.+?)\s+(?:на|до)\s+(.+)$/);
  if (move) return { type: "reschedule", query: move[1].trim(), target: move[2].trim() };
  const move2 = text.match(/^задачу\s+(.+?)\s+(?:перенеси|передвинь|отложи|сдвинь)\s+(?:на|до)\s+(.+)$/);
  if (move2) return { type: "reschedule", query: move2[1].trim(), target: move2[2].trim() };
  const rename = text.match(/^(?:переименуй|назови)\s+(?:задачу\s+)?(.+?)\s+(?:в|как)\s+(.+)$/);
  if (rename) return { type: "rename_task", query: rename[1].trim(), title: rename[2].trim() };
  const append = text.match(/^(?:добавь|допиши|запиши)\s+(?:к|в)\s+задаче\s+(.+?)\s*(?:заметку|в заметки|комментарий|:)\s*[:\s]\s*(.+)$/);
  if (append) return { type: "append_note", query: append[1].trim(), text: append[2].trim() };
  if (/(покажи|открой|перейди)\s+(сегодня|на сегодня)/.test(text)) return { type: "show", target: "today" };
  if (/(покажи|открой|перейди)\s+(все задачи|все|задачи)/.test(text)) return { type: "show", target: "all" };
  if (/(покажи|открой|перейди)\s+(план|предстоящие|календарь)/.test(text)) return { type: "show", target: "upcoming" };
  if (/(покажи|открой|перейди)\s+(аналитику|статистику)/.test(text)) return { type: "show", target: "analytics" };
  const proj = text.match(/(?:переключись|открой|покажи)\s+(?:на\s+)?проект[е]?\s+(.+)/);
  if (proj) return { type: "project", name: proj[1].trim() };
  if (/(запусти|начни|включи|старт|запускай)\s+(помодор\w*|помидор\w*|таймер|фокус)/.test(text)) return { type: "pomo_start" };
  if (/(помодор|помидор)/.test(text)) return { type: "pomo_start" };
  if (/(режим\s+)?фокус/.test(text)) return { type: "focus_on" };
  if (/(останови|стоп|пауза)/.test(text)) return { type: "stop" };
  if (/(заверши|выполни|сделай)\s+(текущую|задачу|эту)/.test(text)) return { type: "complete_current" };
  if (/(следующая|следующую)\s+задачу/.test(text)) return { type: "next_task" };
  if (/(удали|очисти)\s+(выполненные|готовые)/.test(text)) return { type: "delete_done" };
  if (/^(повтори|ещё раз|еще раз)$/.test(text)) return { type: "repeat" };
  return null;
}

// src/types.ts
var uid = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);

// src/desktop.ts
var import_core = require("@tauri-apps/api/core");
var import_plugin_updater = require("@tauri-apps/plugin-updater");
var import_plugin_process = require("@tauri-apps/plugin-process");
var isDesktop = typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);

// src/utils/io.ts
var csvCell = (v) => /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
function toCSV(tasks, projects) {
  const head = ["title", "status", "priority", "project", "tags", "due", "estimate_min", "tracked_sec", "completed_at", "reschedule_count", "notes"];
  const rows = tasks.filter((t) => !t.deletedAt).map(
    (t) => [
      t.title,
      t.status,
      "P" + t.priority,
      projects.find((p) => p.id === t.projectId)?.name ?? "",
      t.tags.join(" "),
      t.due ? new Date(t.due).toISOString() : "",
      t.estimateMin?.toString() ?? "",
      t.trackedSec.toString(),
      t.completedAt ? new Date(t.completedAt).toISOString() : "",
      String(t.rescheduleCount ?? 0),
      t.notes.replace(/\n/g, " ")
    ].map((c) => csvCell(String(c))).join(",")
  );
  return [head.join(","), ...rows].join("\n");
}
function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQ = false;
      } else cell += c;
    } else if (c === '"') inQ = true;
    else if (c === "," || c === ";") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
var COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6"];
function parseDateCell(raw) {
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
function normStatus(raw, completed = false) {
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
function normPriority(raw) {
  if (typeof raw === "number") return raw >= 1 && raw <= 4 ? raw : 4;
  const s = String(raw ?? "").toLowerCase().trim();
  const p = s.match(/^p\s*([1-4])$/);
  if (p) return Number(p[1]);
  if (/^[1-4]$/.test(s)) return Number(s);
  if (/urgent|critical|срочн|критич|самый высокий/.test(s)) return 1;
  if (/high|высок/.test(s)) return 2;
  if (/medium|normal|средн|обычн/.test(s)) return 3;
  if (/low|низк|минимал/.test(s)) return 4;
  return 4;
}
function projectRegistry() {
  const projects = [];
  const byName = /* @__PURE__ */ new Map();
  const idFor = (raw) => {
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
var splitTags = (raw) => Array.isArray(raw) ? raw.map((x) => String(x).trim().replace(/^#/, "").toLowerCase()).filter(Boolean) : String(raw ?? "").split(/[,;]\s*|\s+/).map((x) => x.trim().replace(/^#/, "").toLowerCase()).filter(Boolean);
function normTask(raw, fallbackProject = null) {
  const dueRaw = raw.due ?? raw.date ?? raw.deadline;
  const due = parseDateCell(dueRaw);
  const pr = Number(raw.priority ?? 4);
  const status = normStatus(raw.status, Boolean(raw.completed));
  const hasTime = typeof raw.hasTime === "boolean" ? raw.hasTime : due !== null && typeof dueRaw === "string" && /[T ]\d{1,2}:\d{2}/.test(dueRaw);
  const resched = Number(raw.rescheduleCount ?? raw.reschedule_count ?? 0);
  return {
    id: typeof raw.id === "string" ? raw.id : uid(),
    title: String(raw.title ?? raw.content ?? raw.name ?? "\u0411\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F").slice(0, 300),
    notes: String(raw.notes ?? raw.description ?? raw.desc ?? ""),
    status,
    priority: pr >= 1 && pr <= 4 ? pr : 4,
    projectId: typeof raw.projectId === "string" ? raw.projectId : fallbackProject,
    tags: splitTags(raw.tags ?? raw.labels),
    due,
    hasTime,
    reminderMin: null,
    recurrence: null,
    estimateMin: typeof raw.estimateMin === "number" ? raw.estimateMin : null,
    subtasks: Array.isArray(raw.subtasks) ? raw.subtasks : [],
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    completedAt: status === "done" ? typeof raw.completedAt === "number" ? raw.completedAt : Date.now() : null,
    archived: Boolean(raw.archived),
    deletedAt: null,
    order: typeof raw.order === "number" ? raw.order : Math.random(),
    trackedSec: typeof raw.trackedSec === "number" ? raw.trackedSec : 0,
    entries: Array.isArray(raw.entries) ? raw.entries : [],
    rescheduleCount: Number.isFinite(resched) && resched > 0 ? Math.round(resched) : 0
  };
}
function importNative(text) {
  const data = JSON.parse(text);
  const notes = Array.isArray(data?.notes) ? data.notes : void 0;
  if (data?.version === 1 && Array.isArray(data.tasks) && Array.isArray(data.projects)) {
    const tasks2 = data.tasks.map((t) => ({ ...normTask({}), ...t }));
    return { tasks: tasks2, projects: data.projects, sessions: Array.isArray(data.sessions) ? data.sessions : void 0, notes };
  }
  const tasks = Array.isArray(data) ? data : data.tasks;
  if (!Array.isArray(tasks)) throw new Error("\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u043C\u0430\u0441\u0441\u0438\u0432 tasks");
  const projects = Array.isArray(data.projects) ? data.projects.map((p, i) => ({ id: String(p.id ?? uid()), name: String(p.name ?? "\u041F\u0440\u043E\u0435\u043A\u0442"), color: String(p.color ?? COLORS[i % COLORS.length]), icon: String(p.icon ?? "folder") })) : [];
  return { tasks: tasks.map((t) => normTask(t)), projects, notes };
}
function importGenericCSV(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error("CSV \u043F\u0443\u0441\u0442");
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/^\uFEFF/, ""));
  const isDateMeta = (h) => /(?:^|[\s_])(?:completed|updated|created|imported|reschedule)(?:$|[\s_]|_)|выполн|обновл|создан|перенос/.test(h);
  const col = (...names) => {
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
  const iName = col("title", "name", "task", "\u0437\u0430\u0434\u0430\u0447\u0430", "\u043D\u0430\u0437\u0432\u0430\u043D", "content", "summary", "todo");
  if (iName < 0) throw new Error("\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430 \u043A\u043E\u043B\u043E\u043D\u043A\u0430 Title/Name/\u0417\u0430\u0434\u0430\u0447\u0430");
  const iStatus = col("status", "\u0441\u0442\u0430\u0442\u0443\u0441", "state");
  const iPriority = col("priority", "\u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442", "prio");
  const dateCol = col("due", "deadline", "date", "\u0441\u0440\u043E\u043A", "\u0434\u0430\u0442\u0430");
  const iDate = dateCol >= 0 && !isDateMeta(head[dateCol]) ? dateCol : -1;
  const iProject = col("project", "\u043F\u0440\u043E\u0435\u043A\u0442", "list", "\u0441\u043F\u0438\u0441\u043E\u043A", "folder");
  const iTags = col("tags", "labels", "\u0442\u0435\u0433\u0438", "\u043C\u0435\u0442\u043A\u0438");
  const iNotes = col("notes", "description", "desc", "\u043E\u043F\u0438\u0441\u0430\u043D", "\u0437\u0430\u043C\u0435\u0442\u043A", "comment");
  const iEst = col("estimate", "\u043E\u0446\u0435\u043D\u043A", "duration");
  const iDone = col("completed", "completed_at", "\u0434\u0430\u0442\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F");
  const iResch = col("reschedule", "\u043F\u0435\u0440\u0435\u043D\u043E\u0441");
  const iArch = col("archived", "\u0430\u0440\u0445\u0438\u0432");
  const reg = projectRegistry();
  const tasks = [];
  for (const r of rows.slice(1)) {
    const title = (r[iName] ?? "").trim();
    if (!title) continue;
    const doneRaw = iDone >= 0 ? (r[iDone] ?? "").trim() : "";
    const doneDate = doneRaw ? parseDateCell(doneRaw) : null;
    const doneFlag = doneDate !== null || /^(?:1|true|yes|да|x|✓|done|готово|выполнено|завершено)$/i.test(doneRaw);
    const status = normStatus(iStatus >= 0 ? r[iStatus] : void 0, doneFlag);
    let completedAt = doneDate !== null ? doneDate : void 0;
    if (status === "done" && completedAt === void 0) completedAt = Date.now();
    const projectName = iProject >= 0 ? (r[iProject] ?? "").trim() : "";
    const tags = iTags >= 0 ? splitTags(r[iTags]) : [];
    const estStr = iEst >= 0 ? (r[iEst] ?? "").replace(",", ".") : "";
    const estNum = Number(estStr.replace(/[^\d.]/g, ""));
    const reschStr = iResch >= 0 ? r[iResch] ?? "" : "";
    const reschNum = Number(reschStr.replace(/[^\d]/g, ""));
    const dueRaw = iDate >= 0 ? r[iDate] ?? "" : "";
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
      archived
    }));
  }
  if (!tasks.length) throw new Error("\u0412 CSV \u043D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447");
  return { tasks, projects: reg.projects };
}
function importThings(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    const data = JSON.parse(trimmed);
    const items = Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : Array.isArray(data.tasks) ? data.tasks : Array.isArray(data.todos) ? data.todos : [];
    if (!items.length) throw new Error("\u0424\u043E\u0440\u043C\u0430\u0442 Things JSON: \u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F \u043C\u0430\u0441\u0441\u0438\u0432 \u0437\u0430\u0434\u0430\u0447");
    const reg2 = projectRegistry();
    const tasks2 = [];
    for (const it of items) {
      const type = String(it.type ?? "to-do").toLowerCase();
      const title = String(it.title ?? it.name ?? it.content ?? "").trim();
      if (!title) continue;
      const projectName = String(it.project ?? it.list ?? it.area ?? "").trim();
      const projectId = reg2.idFor(projectName);
      if (/^(project|heading|area|проект|заголовок|область)$/.test(type)) continue;
      const checklist = Array.isArray(it.checklist) ? it.checklist.map((c) => typeof c === "string" ? c : String(c?.title ?? c?.name ?? "")).filter(Boolean).map((c) => `- [ ] ${c}`).join("\n") : String(it.checklist ?? "");
      const notes = [String(it.notes ?? it.note ?? ""), checklist].filter((x) => x.trim()).join("\n");
      const done = Boolean(it.completed) || normStatus(it.status ?? (it.done ? "done" : "todo")) === "done";
      const rawTags = it.tags ?? it.labels ?? "";
      tasks2.push(normTask({
        title,
        notes,
        status: done ? "done" : normStatus(it.status),
        priority: normPriority(it.priority ?? ""),
        projectId,
        due: it.due ?? it.deadline ?? it.when ?? it.startDate ?? it.start ?? null,
        tags: splitTags(rawTags),
        estimateMin: typeof it.estimateMin === "number" ? it.estimateMin : null,
        completedAt: done ? parseDateCell(it.completedAt ?? it.completed) ?? Date.now() : null
      }));
    }
    if (!tasks2.length) throw new Error("\u0412 Things JSON \u043D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447");
    return { tasks: tasks2, projects: reg2.projects };
  }
  const rows = parseCSV(trimmed);
  if (rows.length < 2) throw new Error("CSV \u043F\u0443\u0441\u0442");
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/^\uFEFF/, ""));
  const col = (...names) => {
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
  const iType = col("type", "\u0442\u0438\u043F");
  const iName = col("title", "name", "to-do", "todo", "task", "\u043D\u0430\u0437\u0432\u0430\u043D", "\u0437\u0430\u0434\u0430\u0447");
  if (iName < 0) throw new Error("\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430 \u043A\u043E\u043B\u043E\u043D\u043A\u0430 Title/To-Do");
  const iNotes = col("notes", "note", "\u0437\u0430\u043C\u0435\u0442\u043A", "\u043E\u043F\u0438\u0441\u0430\u043D");
  const iStatus = col("status", "completed", "done", "\u0441\u0442\u0430\u0442\u0443\u0441", "\u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D");
  const iDue = col("due", "deadline", "when", "start", "\u0441\u0440\u043E\u043A", "\u0434\u0430\u0442\u0430");
  const iProj = col("project", "area", "list", "\u043F\u0440\u043E\u0435\u043A\u0442", "\u043E\u0431\u043B\u0430\u0441\u0442\u044C", "\u0441\u043F\u0438\u0441\u043E\u043A");
  const iTags = col("tags", "labels", "\u0442\u0435\u0433\u0438", "\u043C\u0435\u0442\u043A\u0438");
  const iChecklist = col("checklist", "subtasks", "\u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438");
  const reg = projectRegistry();
  const tasks = [];
  for (const r of rows.slice(1)) {
    const type = iType >= 0 ? (r[iType] ?? "").trim().toLowerCase() : "";
    const title = (r[iName] ?? "").trim();
    if (!title) continue;
    const projectName = iProj >= 0 ? (r[iProj] ?? "").trim() : "";
    if (/^(project|area|проект|область)$/.test(type)) {
      reg.idFor(projectName || title);
      continue;
    }
    if (/^(heading|заголовок)$/.test(type)) continue;
    const statusRaw = iStatus >= 0 ? (r[iStatus] ?? "").trim() : "";
    const completed = /^(true|yes|да|x|✓|1)$/i.test(statusRaw) || /done|complete|completed|выполн|готов|заверш/i.test(statusRaw);
    const dueRaw = iDue >= 0 ? (r[iDue] ?? "").trim() : "";
    const checklist = iChecklist >= 0 ? (r[iChecklist] ?? "").trim() : "";
    const notes = [iNotes >= 0 ? (r[iNotes] ?? "").trim() : "", checklist ? checklist.split(/\n|;/).map((c) => c.trim()).filter(Boolean).map((c) => /^\[[ xX]\]|^- /.test(c) ? c : `- [ ] ${c}`).join("\n") : ""].filter(Boolean).join("\n");
    tasks.push(normTask({
      title,
      notes,
      status: completed ? "done" : normStatus(statusRaw),
      priority: 4,
      projectId: reg.idFor(projectName),
      due: dueRaw || null,
      tags: iTags >= 0 ? splitTags(r[iTags]) : [],
      completedAt: completed ? Date.now() : null
    }));
  }
  if (!tasks.length) throw new Error("\u0412 Things CSV \u043D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447");
  return { tasks, projects: reg.projects };
}

// src/utils/analytics.ts
function buildPeriodReport(tasks, sessions, projects, period, now2 = Date.now()) {
  const to = now2;
  const from = period === "today" ? startOfDay(now2) : startOfDay(now2) - 6 * DAY;
  const alive = tasks.filter((t) => !t.deletedAt);
  const done = alive.filter((t) => t.status === "done" && t.completedAt !== null && t.completedAt >= from && t.completedAt <= to).length;
  const overdue = alive.filter((t) => !t.archived && t.status !== "done" && t.due !== null && t.due < to).length;
  const perProject = /* @__PURE__ */ new Map();
  const addTime = (projectId, minutes) => {
    if (minutes <= 0) return;
    perProject.set(projectId, (perProject.get(projectId) ?? 0) + minutes);
  };
  let trackedMin = 0;
  for (const t of alive) {
    const projectId = t.projectId ?? null;
    for (const e of t.entries) {
      const end = e.end ?? to;
      const s = Math.max(e.start, from);
      const f = Math.min(end, to);
      if (f > s) {
        const m = (f - s) / 6e4;
        trackedMin += m;
        addTime(projectId, m);
      }
    }
  }
  let focusMin = 0;
  const projectByTask = new Map(alive.map((t) => [t.id, t.projectId ?? null]));
  for (const s of sessions) {
    if (s.kind !== "focus" || s.start < from || s.start > to) continue;
    focusMin += s.minutes;
    addTime(s.taskId && projectByTask.get(s.taskId) || null, s.minutes);
  }
  const byProject = [...perProject.entries()].map(([id, minutes]) => {
    const p = id ? projects.find((x) => x.id === id) : void 0;
    return { id, name: p?.name ?? "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430", color: p?.color ?? "#8b93a7", minutes: Math.round(minutes) };
  }).filter((x) => x.minutes > 0).sort((a, b) => b.minutes - a.minutes);
  const topRescheduled = alive.filter((t) => (t.rescheduleCount ?? 0) > 0).sort((a, b) => (b.rescheduleCount ?? 0) - (a.rescheduleCount ?? 0) || a.priority - b.priority).slice(0, 5).map((t) => ({ id: t.id, title: t.title, count: t.rescheduleCount ?? 0 }));
  return {
    period,
    from,
    to,
    done,
    overdue,
    focusMin: Math.round(focusMin),
    trackedMin: Math.round(trackedMin),
    totalMin: Math.round(focusMin + trackedMin),
    byProject,
    topRescheduled
  };
}
function buildDigest(tasks, now2 = Date.now()) {
  const start = startOfDay(now2);
  const end = start + DAY;
  const alive = tasks.filter((t) => !t.deletedAt && !t.archived);
  const active = alive.filter((t) => t.status !== "done");
  const today = active.filter((t) => t.due !== null && t.due >= start && t.due < end).sort((a, b) => (a.due ?? 0) - (b.due ?? 0) || a.priority - b.priority);
  const overdue = active.filter((t) => t.due !== null && t.due < start).sort((a, b) => (a.due ?? 0) - (b.due ?? 0) || a.priority - b.priority);
  const doneToday = alive.filter((t) => t.status === "done" && t.completedAt !== null && t.completedAt >= start && t.completedAt < end);
  const count = (n) => `${n} ${n === 1 ? "\u0437\u0430\u0434\u0430\u0447\u0430" : n >= 2 && n <= 4 ? "\u0437\u0430\u0434\u0430\u0447\u0438" : "\u0437\u0430\u0434\u0430\u0447"}`;
  if (today.length === 0 && overdue.length === 0) {
    return `\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u043D\u0435\u0442 \u2014 \u0441\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u0434\u0435\u043D\u044C. \u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F: ${doneToday.length}.`;
  }
  const head = today.length === 0 ? "\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0437\u0430\u0434\u0430\u0447 \u0441 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u043E\u043C \u043D\u0435\u0442." : `\u0421\u0435\u0433\u043E\u0434\u043D\u044F: ${count(today.length)}${overdue.length ? `, \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E ${overdue.length}` : ""}.`;
  const fmt = (t) => `${t.due && t.hasTime ? fmtTime(t.due) + " \u2014 " : ""}${t.title}`;
  const parts = [head];
  if (today.length) {
    parts.push(`\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435: ${today.slice(0, 3).map(fmt).join("; ")}${today.length > 3 ? ` \u0438 \u0435\u0449\u0451 ${today.length - 3}` : ""}.`);
  }
  if (overdue.length) {
    parts.push(`\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E: ${overdue.slice(0, 2).map((t) => t.title).join("; ")}${overdue.length > 2 ? ` \u0438 \u0435\u0449\u0451 ${overdue.length - 2}` : ""}.`);
  }
  parts.push(`\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F: ${doneToday.length}.`);
  return parts.join(" ");
}

// scripts/test-parser.ts
var failed = 0;
var ok = (cond, name, extra) => {
  if (cond) console.log("  \u2713 " + name);
  else {
    failed++;
    console.log("  \u2717 FAIL: " + name, extra ?? "");
  }
};
var now = new Date(2025, 2, 10, 8, 0, 0).getTime();
var mkTask = (over) => ({
  id: "t" + Math.random().toString(36).slice(2, 8),
  title: "\u0417\u0430\u0434\u0430\u0447\u0430",
  notes: "",
  status: "todo",
  priority: 4,
  projectId: null,
  tags: [],
  due: null,
  hasTime: false,
  reminderMin: null,
  recurrence: null,
  estimateMin: null,
  subtasks: [],
  createdAt: now,
  completedAt: null,
  archived: false,
  deletedAt: null,
  order: 0,
  trackedSec: 0,
  entries: [],
  rescheduleCount: 0,
  ...over
});
console.log("parseTask:");
{
  const p = parseTask("\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0432 \u0431\u0430\u043D\u043A \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 15:00 p1 #\u0434\u0435\u043B\u0430", now);
  ok(p.title === "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0432 \u0431\u0430\u043D\u043A", "title", p.title);
  ok(p.priority === 1, "priority p1", p.priority);
  ok(p.tags.join() === "\u0434\u0435\u043B\u0430", "tag", p.tags);
  ok(p.due === atTime(addDays(startOfDay(now), 1), 15, 0), "due \u0437\u0430\u0432\u0442\u0440\u0430 15:00", p.due && new Date(p.due).toString());
  ok(p.hasTime === true, "hasTime");
}
{
  const p = parseTask("\u041F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B \u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C \u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0414\u043E\u043C", now);
  ok(p.recurrence?.kind === "daily", "daily", p.recurrence);
  ok(p.project === "\u0414\u043E\u043C", "project", p.project);
  ok(p.title === "\u041F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B", "title", p.title);
}
{
  const p = parseTask("\u0417\u0430\u0434\u0430\u0447\u0430 \u0447\u0435\u0440\u0435\u0437 2 \u0447\u0430\u0441\u0430 \u0441\u0440\u043E\u0447\u043D\u043E", now);
  ok(p.due !== null && Math.abs(p.due - (now + 2 * 36e5)) < 6e4, "\u0447\u0435\u0440\u0435\u0437 2 \u0447\u0430\u0441\u0430 \u0442\u043E\u0447\u043D\u043E", p.due && new Date(p.due).toString());
  ok(p.priority === 1, "\u0441\u0440\u043E\u0447\u043D\u043E \u2192 P1");
  ok(p.hasTime === true, "\u0442\u043E\u0447\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F");
}
{
  const p = parseTask("\u041E\u0442\u0447\u0451\u0442 \u043F\u043E \u0441\u043F\u0440\u0438\u043D\u0442\u0443 \u0432 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0441\u0440\u043E\u0447\u043D\u043E \u043D\u0430 2 \u0447\u0430\u0441\u0430", now);
  ok(p.estimateMin === 120, "\u043D\u0430 2 \u0447\u0430\u0441\u0430 \u2192 120 \u043C\u0438\u043D", p.estimateMin);
  ok(p.due !== null && new Date(p.due).getDay() === 5, "\u043F\u044F\u0442\u043D\u0438\u0446\u0430", p.due && new Date(p.due).toString());
  ok(p.title === "\u041E\u0442\u0447\u0451\u0442 \u043F\u043E \u0441\u043F\u0440\u0438\u043D\u0442\u0443", "title", p.title);
}
{
  const p = parseTask("\u0419\u043E\u0433\u0430 \u043F\u043E \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430\u043C \u0438 \u0441\u0440\u0435\u0434\u0430\u043C \u0432 08:00", now);
  ok(p.recurrence?.kind === "weekly" && JSON.stringify(p.recurrence.weekdays) === "[0,2]", "weekly [0,2]", p.recurrence);
  ok(p.hasTime && p.due !== null && new Date(p.due).getHours() === 8, "\u0432\u0440\u0435\u043C\u044F 08:00");
}
{
  const p = parseTask("\u0421\u0432\u0435\u0441\u0442\u0438 \u0431\u044E\u0434\u0436\u0435\u0442 \u043A\u0430\u0436\u0434\u044B\u0435 3 \u0434\u043D\u044F", now);
  ok(p.recurrence?.kind === "custom" && p.recurrence.interval === 3, "custom 3", p.recurrence);
}
{
  const p = parseTask("\u0412\u0441\u0442\u0440\u0435\u0447\u0430 \u0432 12:30", now);
  ok(p.due !== null && new Date(p.due).getHours() === 12 && new Date(p.due).getDate() === 10, "\u0441\u0435\u0433\u043E\u0434\u043D\u044F 12:30", p.due && new Date(p.due).toString());
}
{
  const p = parseTask("\u041D\u0430\u043B\u043E\u0433\u0438 25 \u043C\u0430\u0440\u0442\u0430 \u0432\u044B\u0441\u043E\u043A\u0438\u0439 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442", now);
  ok(p.due !== null && new Date(p.due).getDate() === 25 && new Date(p.due).getMonth() === 2, "25 \u043C\u0430\u0440\u0442\u0430", p.due && new Date(p.due).toString());
  ok(p.priority === 2, "\u0432\u044B\u0441\u043E\u043A\u0438\u0439 \u2192 P2", p.priority);
}
{
  const p = parseTask("\u041F\u0440\u043E\u0441\u0442\u043E \u0437\u0430\u0434\u0430\u0447\u0430 \u0431\u0435\u0437 \u0432\u0441\u0435\u0433\u043E", now);
  ok(p.title === "\u041F\u0440\u043E\u0441\u0442\u043E \u0437\u0430\u0434\u0430\u0447\u0430 \u0431\u0435\u0437 \u0432\u0441\u0435\u0433\u043E" && p.due === null && p.priority === 4, "\u0447\u0438\u0441\u0442\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430", p);
}
{
  const p = parseTask("\u0421\u0442\u0435\u043D\u0434\u0430\u043F \u043F\u043E \u0431\u0443\u0434\u043D\u044F\u043C \u0432 09:30", now);
  ok(p.recurrence?.kind === "weekdays", "\u043F\u043E \u0431\u0443\u0434\u043D\u044F\u043C", p.recurrence);
}
{
  const p = parseTask("\u0417\u0432\u043E\u043D\u043E\u043A \u0447\u0435\u0440\u0435\u0437 \u043F\u043E\u043B\u0442\u043E\u0440\u0430 \u0447\u0430\u0441\u0430", now);
  ok(p.due !== null && Math.abs(p.due - (now + 1.5 * 36e5)) < 6e4, "\u0447\u0435\u0440\u0435\u0437 \u043F\u043E\u043B\u0442\u043E\u0440\u0430 \u0447\u0430\u0441\u0430", p.due && new Date(p.due).toString());
}
{
  const day = (s) => new Date(parseTask(s, now).due);
  ok(day("\u041E\u0442\u0447\u0451\u0442 \u0447\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E").getDate() === 17, "\u0447\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E");
  ok(day("\u041E\u043F\u043B\u0430\u0442\u0430 \u0447\u0435\u0440\u0435\u0437 \u043C\u0435\u0441\u044F\u0446").getMonth() === 3, "\u0447\u0435\u0440\u0435\u0437 \u043C\u0435\u0441\u044F\u0446");
  ok(day("\u0417\u0432\u043E\u043D\u043E\u043A \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 9").getHours() === 9 && day("\u0417\u0432\u043E\u043D\u043E\u043A \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 9").getDate() === 11, "\u0432 9");
  ok(day("\u0412\u0441\u0442\u0440\u0435\u0447\u0430 \u0432 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0432\u0435\u0447\u0435\u0440\u043E\u043C").getHours() === 19, "\u0432\u0435\u0447\u0435\u0440\u043E\u043C");
  ok(day("\u0417\u0432\u043E\u043D\u043E\u043A \u0432 7 \u0432\u0435\u0447\u0435\u0440\u0430").getHours() === 19, "\u0432 7 \u0432\u0435\u0447\u0435\u0440\u0430");
  ok(parseTask("\u0421\u0434\u0430\u0442\u044C \u043E\u0442\u0447\u0451\u0442 \u0432 2 \u043A\u043E\u0440\u043F\u0443\u0441\u0435", now).due === null, "\xAB\u0432 2 \u043A\u043E\u0440\u043F\u0443\u0441\u0435\xBB \u2014 \u043D\u0435 \u0432\u0440\u0435\u043C\u044F");
}
console.log("parseCommand:");
ok(parseCommand("\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F")?.type === "show", "\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F");
ok(parseCommand("\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043E\u0442\u0447\u0451\u0442 \u043A\u043B\u0438\u0435\u043D\u0442\u0443") === null, "\xAB\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043E\u0442\u0447\u0451\u0442\xBB \u2014 \u043D\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u0430");
ok(parseCommand("\u0441\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E")?.type === "pomo_start", "\u0441\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E");
ok(parseCommand("\u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435")?.type === "delete_done", "\u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435");
ok(parseCommand("\u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0444\u043E\u043A\u0443\u0441")?.type === "focus_on", "\u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0444\u043E\u043A\u0443\u0441");
ok(parseCommand("\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430")?.type === "next_task", "\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430");
ok(parseCommand("\u0441\u0442\u043E\u043F")?.type === "stop", "\u0441\u0442\u043E\u043F");
ok(parseCommand("\u043F\u043E\u0432\u0442\u043E\u0440\u0438")?.type === "repeat", "\u043F\u043E\u0432\u0442\u043E\u0440\u0438");
ok(parseCommand("\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443")?.type === "show", "\u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430");
console.log("nextOccurrence:");
{
  const wd = nextOccurrence(atTime(now, 9, 0), { kind: "weekdays" });
  ok(![0, 6].includes(new Date(wd).getDay()), "weekdays \u043D\u0435 \u0432\u044B\u0445\u043E\u0434\u043D\u044B\u0435");
  const d3 = nextOccurrence(now, { kind: "custom", interval: 3 });
  ok(startOfDay(d3) === addDays(startOfDay(Math.max(now, Date.now())), 3), "custom +3");
  const jan31 = new Date(2027, 0, 31, 9, 0).getTime();
  const feb = nextOccurrence(jan31, { kind: "monthly", monthDay: 31 });
  ok(new Date(feb).getMonth() === 1 && new Date(feb).getDate() === 28, "monthly: 31-\u0435 \u0447\u0438\u0441\u043B\u043E \u043A\u043B\u0430\u043C\u043F\u0438\u0442\u0441\u044F \u0432 28 \u0444\u0435\u0432\u0440\u0430\u043B\u044F", new Date(feb).toString());
  ok(nextRecurrence(jan31, { kind: "monthly", monthDay: 31, paused: true }) === null, "\u043F\u0430\u0443\u0437\u0430 \u0441\u0435\u0440\u0438\u0438 \u2014 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u043D\u0435\u0442");
  ok(nextRecurrence(jan31, { kind: "daily", until: jan31 + DAY / 2 }) === null, "\u0434\u0430\u0442\u0430 \u043E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u044F \u0441\u0435\u0440\u0438\u0438 \u0437\u0430\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u043F\u043E\u0432\u0442\u043E\u0440");
  ok(nextRecurrence(jan31, { kind: "daily", until: jan31 + 10 * DAY }) === addDays(jan31, 1), "\u0432 \u043F\u0440\u0435\u0434\u0435\u043B\u0430\u0445 \u0434\u0430\u0442\u044B \u043E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u044F \u043F\u043E\u0432\u0442\u043E\u0440 \u0435\u0441\u0442\u044C");
}
console.log("CSV:");
{
  const rows = parseCSV('a,b,c\n"\u0445\u0432\u043E\u0441\u0442, \u0441 \u0437\u0430\u043F\u044F\u0442\u043E\u0439","\u043E\u043D \u0441\u043A\u0430\u0437\u0430\u043B ""\u0434\u0430""",3\n');
  ok(rows.length === 2 && rows[1][0] === "\u0445\u0432\u043E\u0441\u0442, \u0441 \u0437\u0430\u043F\u044F\u0442\u043E\u0439" && rows[1][1] === '\u043E\u043D \u0441\u043A\u0430\u0437\u0430\u043B "\u0434\u0430"', "\u043A\u0430\u0432\u044B\u0447\u043A\u0438 \u0438 \u0437\u0430\u043F\u044F\u0442\u044B\u0435", rows);
  const task = { title: '\u0417\u0430\u0434\u0430\u0447\u0430 "\u0442\u0435\u0441\u0442", \u0441\u0440\u043E\u0447\u043D\u043E', status: "todo", priority: 1, projectId: null, tags: ["\u0434\u043E\u043C"], due: now, estimateMin: 30, trackedSec: 0, completedAt: null, notes: "\u0441\u0442\u0440\u043E\u043A\u0430\n\u0432\u0442\u043E\u0440\u0430\u044F", deletedAt: null };
  const csv = toCSV([task], []);
  const back = parseCSV(csv);
  ok(back[1][0] === '\u0417\u0430\u0434\u0430\u0447\u0430 "\u0442\u0435\u0441\u0442", \u0441\u0440\u043E\u0447\u043D\u043E', "roundtrip \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0430", back[1]);
}
console.log("\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u044B\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u044B (v2):");
ok(parseCommand("\u0447\u0442\u043E \u0443 \u043C\u0435\u043D\u044F \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F?")?.type === "digest", "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442 (parseCommand)");
ok(parseVoiceCommand("\u0447\u0442\u043E \u0443 \u043C\u0435\u043D\u044F \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F?")?.type === "digest", "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442 (parseVoiceCommand)");
{
  const move = parseVoiceCommand("\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0438 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430");
  ok(move?.type === "reschedule" && move.query === "\u043E\u0442\u0447\u0451\u0442" && move.target === "\u0437\u0430\u0432\u0442\u0440\u0430", "\u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430", move);
  const move2 = parseCommand("\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0438 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u043D\u0430 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0432 15:00");
  ok(move2?.type === "reschedule" && move2.query === "\u043E\u0442\u0447\u0451\u0442" && /пятниц/.test(move2.target) && /15:00/.test(move2.target), "\u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u043D\u0430 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 15:00", move2);
  const rename = parseVoiceCommand("\u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u0443\u0439 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u0432 \u0438\u0442\u043E\u0433\u0438 \u043D\u0435\u0434\u0435\u043B\u0438");
  ok(rename?.type === "rename_task" && rename.query === "\u043E\u0442\u0447\u0451\u0442" && rename.title === "\u0438\u0442\u043E\u0433\u0438 \u043D\u0435\u0434\u0435\u043B\u0438", "\u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D\u0438\u0435", rename);
  const append = parseVoiceCommand("\u0434\u043E\u0431\u0430\u0432\u044C \u043A \u0437\u0430\u0434\u0430\u0447\u0435 \u043E\u0442\u0447\u0451\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u0441\u0434\u0430\u0442\u044C \u0434\u043E \u043F\u044F\u0442\u043D\u0438\u0446\u044B");
  ok(append?.type === "append_note" && append.query === "\u043E\u0442\u0447\u0451\u0442" && append.text === "\u0441\u0434\u0430\u0442\u044C \u0434\u043E \u043F\u044F\u0442\u043D\u0438\u0446\u044B", "\u0437\u0430\u043C\u0435\u0442\u043A\u0430 \u043A \u0437\u0430\u0434\u0430\u0447\u0435", append);
  const proj = parseVoiceCommand("\u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0441\u044C \u043D\u0430 \u043F\u0440\u043E\u0435\u043A\u0442 \u0420\u0430\u0431\u043E\u0442\u0430");
  ok(proj?.type === "project" && proj.name === "\u0440\u0430\u0431\u043E\u0442\u0430", "\u043F\u0435\u0440\u0435\u0445\u043E\u0434 \u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0433\u043E\u043B\u043E\u0441\u043E\u043C", proj);
  ok(
    COMMAND_HINTS.some((h) => /перенеси/.test(h.phrase)) && COMMAND_HINTS.some((h) => /переименуй/.test(h.phrase)) && COMMAND_HINTS.some((h) => /заметку/.test(h.phrase)),
    "\u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0438: \u043F\u0435\u0440\u0435\u043D\u043E\u0441, \u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D\u0438\u0435, \u0437\u0430\u043C\u0435\u0442\u043A\u0430"
  );
}
console.log("\u0418\u043C\u043F\u043E\u0440\u0442 CSV \u043E\u0431\u0449\u0435\u0433\u043E \u0432\u0438\u0434\u0430:");
{
  const csv = [
    "Title,updated_at,Due,Status,Priority,Project,Tags,Notes,Estimate,Completed,Reschedule_count",
    '\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0432 \u0431\u0430\u043D\u043A,2026-02-01,2026-01-15T10:00:00Z,\u0416\u0434\u0451\u0442,P1,\u0420\u0430\u0431\u043E\u0442\u0430,"\u0434\u043E\u043C,\u0441\u0440\u043E\u0447\u043D\u043E",\u0412\u0437\u044F\u0442\u044C \u043F\u0430\u0441\u043F\u043E\u0440\u0442,45,,3',
    "\u0421\u043E\u0431\u0440\u0430\u0442\u044C \u043E\u0442\u0447\u0451\u0442,2026-02-02,2026-01-16,\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E,\u0432\u044B\u0441\u043E\u043A\u0438\u0439,\u0420\u0430\u0431\u043E\u0442\u0430,,,2 \u0447\u0430\u0441\u0430,,1",
    "\u041F\u0440\u043E\u0441\u0442\u043E \u0434\u0435\u043B\u043E,2026-02-03,2026-01-17,\u0413\u043E\u0442\u043E\u0432\u043E,4,,,\u0411\u0435\u0437 \u0437\u0430\u043C\u0435\u0442\u043E\u043A,,\u0434\u0430,",
    "\u041E\u0442\u0433\u0440\u0443\u0436\u0435\u043D\u043E,2026-02-04,2026-01-18,,P3,,,,,2026-01-12,"
  ].join("\n");
  const { tasks, projects } = importGenericCSV(csv);
  const call = tasks.find((t) => t.title === "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0432 \u0431\u0430\u043D\u043A");
  ok(tasks.length === 4, "\u0447\u0435\u0442\u044B\u0440\u0435 \u0437\u0430\u0434\u0430\u0447\u0438", tasks.length);
  ok(call.status === "waiting", "\u0441\u0442\u0430\u0442\u0443\u0441 \u0416\u0434\u0451\u0442 \u2192 waiting", call.status);
  ok(call.priority === 1, "\u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442 P1", call.priority);
  ok(call.due === Date.parse("2026-01-15T10:00:00Z"), "Due \u0431\u0435\u0440\u0451\u0442\u0441\u044F \u0438\u0437 due, \u0430 \u043D\u0435 updated_at", call.due);
  ok(call.hasTime === true, "hasTime \u043F\u043E ISO \u0441\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0435\u043C");
  ok(call.projectId !== null && projects.find((p) => p.id === call.projectId)?.name === "\u0420\u0430\u0431\u043E\u0442\u0430", "\u043F\u0440\u043E\u0435\u043A\u0442 \u0441\u043E\u0437\u0434\u0430\u043D", projects);
  ok(call.tags.join(",") === "\u0434\u043E\u043C,\u0441\u0440\u043E\u0447\u043D\u043E", "\u0442\u0435\u0433\u0438", call.tags);
  ok(call.estimateMin === 45, "\u043E\u0446\u0435\u043D\u043A\u0430 45", call.estimateMin);
  ok(call.completedAt === null, "\u043F\u0443\u0441\u0442\u043E\u0439 Completed \u2192 \u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430", call.completedAt);
  ok(call.rescheduleCount === 3, "reschedule_count = 3", call.rescheduleCount);
  const rep = tasks.find((t) => t.title === "\u0421\u043E\u0431\u0440\u0430\u0442\u044C \u043E\u0442\u0447\u0451\u0442");
  ok(rep.status === "blocked", "\u0441\u0442\u0430\u0442\u0443\u0441 \u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u2192 blocked", rep.status);
  ok(rep.priority === 2, "\u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442 \xAB\u0432\u044B\u0441\u043E\u043A\u0438\u0439\xBB \u2192 2", rep.priority);
  ok(rep.rescheduleCount === 1, "reschedule_count = 1", rep.rescheduleCount);
  const done = tasks.find((t) => t.title === "\u041F\u0440\u043E\u0441\u0442\u043E \u0434\u0435\u043B\u043E");
  ok(done.status === "done" && typeof done.completedAt === "number", "Completed=\u0434\u0430 \u2192 done \u0441 \u0434\u0430\u0442\u043E\u0439", done);
  ok(done.priority === 4 && done.estimateMin === null, "\u043D\u0435\u0442 \u043E\u0446\u0435\u043D\u043A\u0438 \u2192 null, \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E");
  const shipped = tasks.find((t) => t.title === "\u041E\u0442\u0433\u0440\u0443\u0436\u0435\u043D\u043E");
  ok(shipped.status === "done" && shipped.completedAt === Date.parse("2026-01-12"), "Completed-\u0434\u0430\u0442\u0430 \u2192 done \u0438 completedAt", shipped.completedAt);
  const noDue = importGenericCSV("Title,created_at,updated_at\n\u0411\u0435\u0437 \u0441\u0440\u043E\u043A\u0430,2026-01-01,2026-02-01");
  ok(noDue.tasks[0].due === null, "\u0431\u0435\u0437 Due: updated_at \u043D\u0435 \u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0441\u044F \u0441\u0440\u043E\u043A\u043E\u043C", noDue.tasks[0].due);
  ok(noDue.tasks[0].status === "todo", "\u0431\u0435\u0437 Status \u2192 todo");
}
console.log("CSV: \u044D\u043A\u0441\u043F\u043E\u0440\u0442 reschedule_count \u0438 \u043E\u0431\u0440\u0430\u0442\u043D\u044B\u0439 \u0438\u043C\u043F\u043E\u0440\u0442:");
{
  const proj = { id: "p1", name: "\u0420\u0430\u0431\u043E\u0442\u0430", color: "#123456", icon: "folder" };
  const src = mkTask({
    title: '\u041A\u0440\u0443\u0433\u043E\u0432\u0430\u044F "\u0437\u0430\u0434\u0430\u0447\u0430", \u0441\u0440\u043E\u0447\u043D\u043E',
    status: "waiting",
    priority: 2,
    projectId: "p1",
    tags: ["\u0434\u043E\u043C", "\u0441\u0440\u043E\u0447\u043D\u043E"],
    due: now,
    hasTime: true,
    estimateMin: 30,
    rescheduleCount: 4,
    notes: "\u0441\u0442\u0440\u043E\u043A\u0430"
  });
  const csvOut = toCSV([src], [proj]);
  ok(csvOut.split("\n")[0].includes("reschedule_count"), "CSV: \u043A\u043E\u043B\u043E\u043D\u043A\u0430 reschedule_count \u0432 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0435");
  const back = importGenericCSV(csvOut).tasks[0];
  ok(back.title === src.title && back.status === "waiting" && back.priority === 2 && back.tags.join(" ") === "\u0434\u043E\u043C \u0441\u0440\u043E\u0447\u043D\u043E", "CSV roundtrip: \u043F\u043E\u043B\u044F", back);
  ok(back.rescheduleCount === 4, "CSV roundtrip: reschedule_count", back.rescheduleCount);
  ok(back.due === src.due && back.hasTime === true, "CSV roundtrip: \u0441\u0440\u043E\u043A \u0438 \u0432\u0440\u0435\u043C\u044F", [back.due, back.hasTime]);
}
console.log("\u0418\u043C\u043F\u043E\u0440\u0442 Things:");
{
  const csv = [
    "Type,Title,Status,Project,Area,Tags,Notes,When,Deadline,Checklist",
    "Project,\u041B\u0438\u0447\u043D\u043E\u0435,,,,,,,,",
    "To-Do,\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u043C\u0430\u043C\u0435,open,\u0414\u043E\u043C,,\u0441\u0435\u043C\u044C\u044F,\u041A\u0443\u043F\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B,2026-01-15,2026-01-16,- [ ] \u0432\u044B\u0431\u0440\u0430\u0442\u044C",
    "Heading,\u041F\u043B\u0430\u043D\u044B \u043D\u0430 \u043D\u0435\u0434\u0435\u043B\u044E,,,,,,,,",
    "To-Do,\u0413\u043E\u0442\u043E\u0432\u043E \u0434\u0435\u043B\u043E,completed,\u0414\u043E\u043C,,,\u0421\u0434\u0435\u043B\u0430\u043D\u043E,,2026-01-04,"
  ].join("\n");
  const { tasks, projects } = importThings(csv);
  ok(tasks.length === 2, "\u043F\u0440\u043E\u0435\u043A\u0442\u044B \u0438 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u043D\u0435 \u0441\u0442\u0430\u043B\u0438 \u0437\u0430\u0434\u0430\u0447\u0430\u043C\u0438", tasks.map((t) => t.title));
  const call = tasks.find((t) => t.title === "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u043C\u0430\u043C\u0435");
  ok(call.tags.join() === "\u0441\u0435\u043C\u044C\u044F", "\u0442\u0435\u0433\u0438 Things", call.tags);
  ok(call.due === Date.parse("2026-01-16"), "\u0441\u0440\u043E\u043A Things (Deadline)", call.due && new Date(call.due).toISOString());
  ok(call.notes.includes("\u041A\u0443\u043F\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B") && call.notes.includes("- [ ] \u0432\u044B\u0431\u0440\u0430\u0442\u044C"), "\u0437\u0430\u043C\u0435\u0442\u043A\u0438 + \u0447\u0435\u043A-\u043B\u0438\u0441\u0442", call.notes);
  ok(projects.some((p) => p.name === "\u0414\u043E\u043C") && projects.some((p) => p.name === "\u041B\u0438\u0447\u043D\u043E\u0435"), "\u043F\u0440\u043E\u0435\u043A\u0442\u044B Things", projects.map((p) => p.name));
  ok(projects.find((p) => p.id === call.projectId)?.name === "\u0414\u043E\u043C", "\u0437\u0430\u0434\u0430\u0447\u0430 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u0430 \u043A \u043F\u0440\u043E\u0435\u043A\u0442\u0443");
  const done = tasks.find((t) => t.title === "\u0413\u043E\u0442\u043E\u0432\u043E \u0434\u0435\u043B\u043E");
  ok(done.status === "done", "\u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u0430\u044F Things", done.status);
}
{
  const json = JSON.stringify([
    { type: "to-do", title: "\u041A\u0443\u043F\u0438\u0442\u044C \u0445\u043B\u0435\u0431", project: "\u0414\u043E\u043C", tags: ["\u0431\u044B\u0442"], notes: "\u0411\u0430\u0442\u043E\u043D", status: "waiting", deadline: "2026-01-20T10:00:00Z", checklist: [{ title: "\u0431\u0435\u043B\u044B\u0439" }, "\u0441\u0435\u0440\u044B\u0439"] },
    { type: "heading", title: "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A" }
  ]);
  const { tasks, projects } = importThings(json);
  ok(tasks.length === 1, "JSON: \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D", tasks.map((t2) => t2.title));
  const t = tasks[0];
  ok(t.status === "waiting", "JSON: \u0441\u0442\u0430\u0442\u0443\u0441 waiting", t.status);
  ok(projects.find((p) => p.id === t.projectId)?.name === "\u0414\u043E\u043C", "JSON: \u043F\u0440\u043E\u0435\u043A\u0442");
  ok(t.tags.join() === "\u0431\u044B\u0442", "JSON: \u0442\u0435\u0433\u0438");
  ok(t.notes.includes("\u0411\u0430\u0442\u043E\u043D") && t.notes.includes("- [ ] \u0431\u0435\u043B\u044B\u0439") && t.notes.includes("- [ ] \u0441\u0435\u0440\u044B\u0439"), "JSON: \u0437\u0430\u043C\u0435\u0442\u043A\u0438 \u0438 \u0447\u0435\u043A-\u043B\u0438\u0441\u0442", t.notes);
  ok(t.due === Date.parse("2026-01-20T10:00:00Z") && t.hasTime === true, "JSON: \u0441\u0440\u043E\u043A \u0441\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0435\u043C", [t.due, t.hasTime]);
}
{
  const native = importNative(JSON.stringify({
    version: 1,
    tasks: [],
    projects: [],
    notes: [{ id: "n1", title: "\u0417\u0430\u043C\u0435\u0442\u043A\u0430", content: "\u0442\u0435\u043A\u0441\u0442", createdAt: 1, updatedAt: 1, projectId: null, tags: [], pinned: false, deletedAt: null }]
  }));
  ok(native.notes?.length === 1 && native.notes[0].title === "\u0417\u0430\u043C\u0435\u0442\u043A\u0430", "importNative \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0438", native.notes);
}
console.log("\u0414\u0430\u0439\u0434\u0436\u0435\u0441\u0442 \u0438 \u043E\u0442\u0447\u0451\u0442:");
{
  const dayStart = startOfDay(now);
  const todayTask = mkTask({ title: "\u0421\u043E\u0437\u0432\u043E\u043D \u0441 \u043A\u043E\u043C\u0430\u043D\u0434\u043E\u0439", due: atTime(dayStart, 15, 0), hasTime: true });
  const overdueTask = mkTask({ title: "\u0421\u0442\u0430\u0440\u044B\u0439 \u0434\u043E\u043B\u0433", due: addDays(dayStart, -1) + 12 * 36e5 });
  const doneTask = mkTask({ title: "\u0421\u0434\u0435\u043B\u0430\u043D\u043E \u0443\u0442\u0440\u043E\u043C", status: "done", completedAt: now - 36e5 });
  const futureTask = mkTask({ title: "\u041D\u0430 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0439 \u043D\u0435\u0434\u0435\u043B\u0435", due: addDays(dayStart, 8) });
  const digest = buildDigest([todayTask, overdueTask, doneTask, futureTask], now);
  ok(digest.includes("\u0421\u0435\u0433\u043E\u0434\u043D\u044F: 1 \u0437\u0430\u0434\u0430\u0447\u0430"), "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442: \u0441\u0447\u0451\u0442\u0447\u0438\u043A \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F", digest);
  ok(digest.includes("15:00 \u2014 \u0421\u043E\u0437\u0432\u043E\u043D \u0441 \u043A\u043E\u043C\u0430\u043D\u0434\u043E\u0439"), "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442: \u0432\u0440\u0435\u043C\u044F \u0438 \u0437\u0430\u0434\u0430\u0447\u0430", digest);
  ok(digest.includes("\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E 1"), "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442: \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0430", digest);
  ok(digest.includes("\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F: 1") && !digest.includes("\u041D\u0430 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0439 \u043D\u0435\u0434\u0435\u043B\u0435"), "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442: \u0441\u0434\u0435\u043B\u0430\u043D\u043E \u0438 \u0431\u0435\u0437 \u0431\u0443\u0434\u0443\u0449\u0438\u0445", digest);
  ok(buildDigest([doneTask], now).includes("\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u043D\u0435\u0442"), "\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442: \u043F\u0443\u0441\u0442\u043E\u0439 \u0434\u0435\u043D\u044C");
  const p = { id: "p1", name: "\u0420\u0430\u0431\u043E\u0442\u0430", color: "#3b6ef6", icon: "folder" };
  const t1 = mkTask({
    id: "t1",
    title: "\u0421\u0434\u0435\u043B\u0430\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F",
    status: "done",
    completedAt: now - 36e5,
    projectId: "p1",
    rescheduleCount: 2,
    trackedSec: 3600,
    entries: [{ id: "e1", start: now - 2 * 36e5, end: now - 36e5 }]
  });
  const t2 = mkTask({
    id: "t2",
    title: "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E",
    status: "waiting",
    due: addDays(startOfDay(now), -1),
    rescheduleCount: 1,
    trackedSec: 1800,
    entries: [{ id: "e2", start: now - 3 * DAY, end: now - 3 * DAY + 30 * 6e4 }]
  });
  const t3 = mkTask({ id: "t3", title: "\u0411\u0443\u0434\u0443\u0449\u0435\u0435", due: addDays(startOfDay(now), 1), projectId: "p1" });
  const t4 = mkTask({ id: "t4", title: "\u0421\u0434\u0435\u043B\u0430\u043D\u043E \u0434\u0430\u0432\u043D\u043E", status: "done", completedAt: now - 10 * DAY, projectId: "p1" });
  const sessions = [
    { id: "s1", taskId: "t1", taskTitle: t1.title, start: now - 40 * 6e4, minutes: 25, kind: "focus" },
    { id: "s2", taskId: "t1", taskTitle: t1.title, start: now - 10 * DAY, minutes: 50, kind: "focus" },
    { id: "s3", taskId: null, taskTitle: "\u041F\u0435\u0440\u0435\u0440\u044B\u0432", start: now - 20 * 6e4, minutes: 5, kind: "break" }
  ];
  const all = [t1, t2, t3, t4];
  const day = buildPeriodReport(all, sessions, [p], "today", now);
  ok(day.done === 1, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C: \u0441\u0434\u0435\u043B\u0430\u043D\u043E", day.done);
  ok(day.overdue === 1, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C: \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E", day.overdue);
  ok(day.focusMin === 25, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C: \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E 25 \u043C\u0438\u043D", day.focusMin);
  ok(day.trackedMin === 60, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C: \u0442\u0440\u0435\u043A\u0438\u043D\u0433 60 \u043C\u0438\u043D", day.trackedMin);
  ok(day.totalMin === 85, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C: \u0432\u0441\u0435\u0433\u043E 85 \u043C\u0438\u043D", day.totalMin);
  ok(day.byProject.length === 1 && day.byProject[0].id === "p1" && day.byProject[0].minutes === 85, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C: \u0432\u0440\u0435\u043C\u044F \u043F\u0440\u043E\u0435\u043A\u0442\u0430 \u0420\u0430\u0431\u043E\u0442\u0430 = 85", day.byProject);
  ok(day.topRescheduled.map((x) => [x.title, x.count].join("=")).join("|") === "\u0421\u0434\u0435\u043B\u0430\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F=2|\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E=1", "\u0442\u043E\u043F \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u043E\u0432", day.topRescheduled);
  const week = buildPeriodReport(all, sessions, [p], "week", now);
  ok(week.done === 1, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E: \u0441\u0434\u0435\u043B\u0430\u043D\u043E (\u0441\u0442\u0430\u0440\u043E\u0435 \u043D\u0435 \u0432 \u0441\u0447\u0451\u0442)", week.done);
  ok(week.focusMin === 25, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E: \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E (\u0441\u0442\u0430\u0440\u0430\u044F \u0441\u0435\u0441\u0441\u0438\u044F \u043D\u0435 \u0432 \u0441\u0447\u0451\u0442)", week.focusMin);
  ok(week.trackedMin === 90, "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E: \u0442\u0440\u0435\u043A\u0438\u043D\u0433 90 \u043C\u0438\u043D", week.trackedMin);
  const none = week.byProject.find((x) => x.id === null);
  ok(none?.minutes === 30 && none.name === "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430", "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E: \u0432\u0440\u0435\u043C\u044F \u0431\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430", week.byProject);
}
console.log(failed === 0 ? "\nALL PASS" : `
${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
