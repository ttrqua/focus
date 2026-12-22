import { parseTask, parseCommand } from "../src/parser";
import { nextOccurrence, startOfDay, addDays, atTime } from "../src/utils/date";
import { parseCSV, toCSV } from "../src/utils/io";
import type { Task } from "../src/types";

let failed = 0;
const ok = (cond: boolean, name: string, extra?: unknown) => {
  if (cond) console.log("  ✓ " + name);
  else { failed++; console.log("  ✗ FAIL: " + name, extra ?? ""); }
};

const now = new Date(2025, 2, 10, 8, 0, 0).getTime(); // Пн 10 марта 2025, 08:00

console.log("parseTask:");
{
  const p = parseTask("Позвонить в банк завтра в 15:00 p1 #дела", now);
  ok(p.title === "Позвонить в банк", "title", p.title);
  ok(p.priority === 1, "priority p1", p.priority);
  ok(p.tags.join() === "дела", "tag", p.tags);
  ok(p.due === atTime(addDays(startOfDay(now), 1), 15, 0), "due завтра 15:00", p.due && new Date(p.due).toString());
  ok(p.hasTime === true, "hasTime");
}
{
  const p = parseTask("Полить цветы каждый день в проект Дом", now);
  ok(p.recurrence?.kind === "daily", "daily", p.recurrence);
  ok(p.project === "Дом", "project", p.project);
  ok(p.title === "Полить цветы", "title", p.title);
}
{
  const p = parseTask("Задача через 2 часа срочно", now);
  ok(p.due !== null && Math.abs(p.due - (now + 2 * 3600_000)) < 60_000, "через 2 часа точно", p.due && new Date(p.due).toString());
  ok(p.priority === 1, "срочно → P1");
  ok(p.hasTime === true, "точное время");
}
{
  const p = parseTask("Отчёт по спринту в пятницу срочно на 2 часа", now);
  ok(p.estimateMin === 120, "на 2 часа → 120 мин", p.estimateMin);
  ok(p.due !== null && new Date(p.due).getDay() === 5, "пятница", p.due && new Date(p.due).toString());
  ok(p.title === "Отчёт по спринту", "title", p.title);
}
{
  const p = parseTask("Йога по понедельникам и средам в 08:00", now);
  ok(p.recurrence?.kind === "weekly" && JSON.stringify(p.recurrence.weekdays) === "[0,2]", "weekly [0,2]", p.recurrence);
  ok(p.hasTime && p.due !== null && new Date(p.due).getHours() === 8, "время 08:00");
}
{
  const p = parseTask("Свести бюджет каждые 3 дня", now);
  ok(p.recurrence?.kind === "custom" && p.recurrence.interval === 3, "custom 3", p.recurrence);
}
{
  const p = parseTask("Встреча в 12:30", now);
  ok(p.due !== null && new Date(p.due).getHours() === 12 && new Date(p.due).getDate() === 10, "сегодня 12:30", p.due && new Date(p.due).toString());
}
{
  const p = parseTask("Налоги 25 марта высокий приоритет", now);
  ok(p.due !== null && new Date(p.due).getDate() === 25 && new Date(p.due).getMonth() === 2, "25 марта", p.due && new Date(p.due).toString());
  ok(p.priority === 2, "высокий → P2", p.priority);
}
{
  const p = parseTask("Просто задача без всего", now);
  ok(p.title === "Просто задача без всего" && p.due === null && p.priority === 4, "чистая задача", p);
}
{
  const p = parseTask("Стендап по будням в 09:30", now);
  ok(p.recurrence?.kind === "weekdays", "по будням", p.recurrence);
}
{
  const p = parseTask("Звонок через полтора часа", now);
  ok(p.due !== null && Math.abs(p.due - (now + 1.5 * 3600_000)) < 60_000, "через полтора часа", p.due && new Date(p.due).toString());
}

{
  const day = (s: string) => new Date(parseTask(s, now).due!);
  ok(day("Отчёт через неделю").getDate() === 17, "через неделю");
  ok(day("Оплата через месяц").getMonth() === 3, "через месяц");
  ok(day("Звонок завтра в 9").getHours() === 9 && day("Звонок завтра в 9").getDate() === 11, "в 9");
  ok(day("Встреча в пятницу вечером").getHours() === 19, "вечером");
  ok(day("Звонок в 7 вечера").getHours() === 19, "в 7 вечера");
  ok(parseTask("Сдать отчёт в 2 корпусе", now).due === null, "«в 2 корпусе» — не время");
}

console.log("parseCommand:");
ok(parseCommand("показать на сегодня")?.type === "show", "показать на сегодня");
ok(parseCommand("Показать отчёт клиенту") === null, "«Показать отчёт» — не команда");
ok(parseCommand("старт помодоро")?.type === "pomo_start", "старт помодоро");
ok(parseCommand("удалить выполненные")?.type === "delete_done", "удалить выполненные");
ok(parseCommand("включить фокус")?.type === "focus_on", "включить фокус");
ok(parseCommand("следующая задача")?.type === "next_task", "следующая задача");
ok(parseCommand("стоп")?.type === "stop", "стоп");
ok(parseCommand("повтори")?.type === "repeat", "повтори");
ok(parseCommand("показать аналитику")?.type === "show", "аналитика");

console.log("nextOccurrence:");
{
  const wd = nextOccurrence(atTime(now, 9, 0), { kind: "weekdays" });
  ok(![0, 6].includes(new Date(wd).getDay()), "weekdays не выходные");
  const d3 = nextOccurrence(now, { kind: "custom", interval: 3 });
  ok(startOfDay(d3) === addDays(startOfDay(Math.max(now, Date.now())), 3), "custom +3");
}

console.log("CSV:");
{
  const rows = parseCSV('a,b,c\n"хвост, с запятой","он сказал ""да""",3\n');
  ok(rows.length === 2 && rows[1][0] === "хвост, с запятой" && rows[1][1] === 'он сказал "да"', "кавычки и запятые", rows);
  const task = { title: 'Задача "тест", срочно', status: "todo", priority: 1, projectId: null, tags: ["дом"], due: now, estimateMin: 30, trackedSec: 0, completedAt: null, notes: "строка\nвторая", deletedAt: null } as unknown as Task;
  const csv = toCSV([task], []);
  const back = parseCSV(csv);
  ok(back[1][0] === 'Задача "тест", срочно', "roundtrip заголовка", back[1]);
}

console.log(failed === 0 ? "\nALL PASS" : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);