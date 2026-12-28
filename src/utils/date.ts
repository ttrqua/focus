export const DAY = 86_400_000;
export const startOfDay = (t: number): number => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const dayKey = (t: number): string => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const addDays = (t: number, n: number): number => {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
};
export const atTime = (t: number, h: number, m: number): number => {
  const d = new Date(t);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
export const endOfDay = (t: number): number => {
  const d = new Date(t);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const MONTHS_FULL = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const WD = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

export const fmtTime = (t: number): string => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const fmtDate = (t: number): string => {
  const d = new Date(t);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const fmtDateFull = (t: number): string => {
  const d = new Date(t);
  return `${d.getDate()} ${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
};
export const fmtWeekday = (t: number): string => WD[new Date(t).getDay()];

export const humanDue = (t: number, hasTime: boolean): { text: string; tone: "overdue" | "today" | "soon" | "normal" } => {
  const now = Date.now();
  const today = startOfDay(now);
  const day = startOfDay(t);
  const time = hasTime ? " " + fmtTime(t) : "";
  if (t < now && day <= today) {
    if (day === today) return { text: hasTime ? "сегодня " + fmtTime(t) : "сегодня", tone: "overdue" };
    const diff = Math.round((today - day) / DAY);
    return { text: diff === 1 ? "вчера" + time : `${fmtDate(t)}`, tone: "overdue" };
  }
  if (day === today) return { text: "сегодня" + time, tone: "today" };
  if (day === today + DAY) return { text: "завтра" + time, tone: "soon" };
  if (day < today + 7 * DAY) return { text: fmtWeekday(t) + time, tone: "soon" };
  return { text: fmtDate(t) + time, tone: "normal" };
};

export const fmtDur = (sec: number): string => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}ч ${m}м`;
  if (m > 0) return `${m}м`;
  return `${Math.round(sec)}с`;
};
export const fmtMin = (min: number): string => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h > 0 && m > 0) return `${h} ч ${m} м`;
  if (h > 0) return `${h} ч`;
  return `${m} мин`;
};
export const fmtClock = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export const relTime = (t: number): string => {
  const diff = Date.now() - t;
  if (diff < 60_000) return "только что";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} мин назад`;
  if (diff < DAY) return `${Math.floor(diff / 3_600_000)} ч назад`;
  return fmtDate(t);
};

/** Следующее вхождение повторения после базовой даты (зеркало core::Recurrence::next_after). */
export const nextOccurrence = (base: number, r: { kind: string; interval?: number; weekdays?: number[]; monthDay?: number }): number => {
  const from = Math.max(base, Date.now());
  if (r.kind === "daily") return addDays(from, 1);
  if (r.kind === "custom") return addDays(from, r.interval ?? 2);
  if (r.kind === "monthly") {
    const src = new Date(base);
    const wantDay = Math.min(31, Math.max(1, Math.floor(r.monthDay ?? src.getDate())));
    const h = src.getHours(), m = src.getMinutes();
    const build = (monthOffset: number): number => {
      const y = src.getFullYear(), mo = src.getMonth() + monthOffset;
      const last = new Date(y, mo + 1, 0).getDate();
      const d = new Date(y, mo, Math.min(wantDay, last), h, m, 0, 0);
      return d.getTime();
    };
    // Кандидат в текущем месяце (относительно base), если он ещё впереди — берём его.
    let i = 0;
    let cand = build(0);
    while (cand <= from && i < 48) { i++; cand = build(i); }
    return cand;
  }
  if (r.kind === "weekdays") {
    let t = addDays(from, 1);
    while ([0, 6].includes(new Date(t).getDay())) t = addDays(t, 1);
    return t;
  }
  // weekly
  const targets = (r.weekdays?.length ? r.weekdays : [((new Date(from).getDay() + 6) % 7)]).map((d) => (d + 1) % 7);
  let t = addDays(from, 1);
  for (let i = 0; i < 8; i++) {
    if (targets.includes(new Date(t).getDay())) return t;
    t = addDays(t, 1);
  }
  return addDays(from, 7);
};

/**
 * Следующее вхождение серии с учётом паузы и даты окончания.
 * null — серия на паузе или закончилась.
 */
export const nextRecurrence = (
  base: number,
  r: { kind: string; interval?: number; weekdays?: number[]; monthDay?: number; until?: number | null; paused?: boolean }
): number | null => {
  if (r.paused) return null;
  const next = nextOccurrence(base, r);
  if (r.until != null && next > r.until) return null;
  return next;
};