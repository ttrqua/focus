import { parseTask, parseCommand, COMMAND_HINTS } from "../src/parser";
import { parseVoiceCommand } from "../src/voiceCommands";
import { nextOccurrence, nextRecurrence, startOfDay, addDays, atTime, DAY } from "../src/utils/date";
import { parseCSV, toCSV, importGenericCSV, importThings, importNative } from "../src/utils/io";
import { buildPeriodReport, buildDigest } from "../src/utils/analytics";
import type { FocusSession, Project, Task } from "../src/types";

let failed = 0;
const ok = (cond: boolean, name: string, extra?: unknown) => {
  if (cond) console.log("  ✓ " + name);
  else { failed++; console.log("  ✗ FAIL: " + name, extra ?? ""); }
};

const now = new Date(2025, 2, 10, 8, 0, 0).getTime(); // Пн 10 марта 2025, 08:00

const mkTask = (over: Partial<Task>): Task => ({
  id: "t" + Math.random().toString(36).slice(2, 8),
  title: "Задача", notes: "", status: "todo", priority: 4, projectId: null, tags: [],
  due: null, hasTime: false, reminderMin: null, recurrence: null, estimateMin: null,
  subtasks: [], createdAt: now, completedAt: null, archived: false, deletedAt: null,
  order: 0, trackedSec: 0, entries: [], rescheduleCount: 0, ...over,
});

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
  const jan31 = new Date(2027, 0, 31, 9, 0).getTime();
  const feb = nextOccurrence(jan31, { kind: "monthly", monthDay: 31 });
  ok(new Date(feb).getMonth() === 1 && new Date(feb).getDate() === 28, "monthly: 31-е число клампится в 28 февраля", new Date(feb).toString());
  ok(nextRecurrence(jan31, { kind: "monthly", monthDay: 31, paused: true }) === null, "пауза серии — следующего нет");
  ok(nextRecurrence(jan31, { kind: "daily", until: jan31 + DAY / 2 }) === null, "дата окончания серии закрывает повтор");
  ok(nextRecurrence(jan31, { kind: "daily", until: jan31 + 10 * DAY }) === addDays(jan31, 1), "в пределах даты окончания повтор есть");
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

console.log("Голосовые команды (v2):");
ok(parseCommand("что у меня на сегодня?")?.type === "digest", "дайджест (parseCommand)");
ok(parseVoiceCommand("что у меня на сегодня?")?.type === "digest", "дайджест (parseVoiceCommand)");
{
  const move = parseVoiceCommand("перенеси задачу отчёт на завтра");
  ok(move?.type === "reschedule" && move.query === "отчёт" && move.target === "завтра", "перенос на завтра", move);
  const move2 = parseCommand("перенеси задачу отчёт на пятницу в 15:00");
  ok(move2?.type === "reschedule" && move2.query === "отчёт" && /пятниц/.test(move2.target) && /15:00/.test(move2.target), "перенос на пятницу 15:00", move2);
  const rename = parseVoiceCommand("переименуй задачу отчёт в итоги недели");
  ok(rename?.type === "rename_task" && rename.query === "отчёт" && rename.title === "итоги недели", "переименование", rename);
  const append = parseVoiceCommand("добавь к задаче отчёт заметку сдать до пятницы");
  ok(append?.type === "append_note" && append.query === "отчёт" && append.text === "сдать до пятницы", "заметка к задаче", append);
  const proj = parseVoiceCommand("переключись на проект Работа");
  ok(proj?.type === "project" && proj.name === "работа", "переход в проект голосом", proj);
  ok(
    COMMAND_HINTS.some((h) => /перенеси/.test(h.phrase)) &&
    COMMAND_HINTS.some((h) => /переименуй/.test(h.phrase)) &&
    COMMAND_HINTS.some((h) => /заметку/.test(h.phrase)),
    "подсказки: перенос, переименование, заметка"
  );
}

console.log("Импорт CSV общего вида:");
{
  const csv = [
    "Title,updated_at,Due,Status,Priority,Project,Tags,Notes,Estimate,Completed,Reschedule_count",
    'Позвонить в банк,2026-02-01,2026-01-15T10:00:00Z,Ждёт,P1,Работа,"дом,срочно",Взять паспорт,45,,3',
    "Собрать отчёт,2026-02-02,2026-01-16,Заблокировано,высокий,Работа,,,2 часа,,1",
    "Просто дело,2026-02-03,2026-01-17,Готово,4,,,Без заметок,,да,",
    "Отгружено,2026-02-04,2026-01-18,,P3,,,,,2026-01-12,",
  ].join("\n");
  const { tasks, projects } = importGenericCSV(csv);
  const call = tasks.find((t) => t.title === "Позвонить в банк")!;
  ok(tasks.length === 4, "четыре задачи", tasks.length);
  ok(call.status === "waiting", "статус Ждёт → waiting", call.status);
  ok(call.priority === 1, "приоритет P1", call.priority);
  ok(call.due === Date.parse("2026-01-15T10:00:00Z"), "Due берётся из due, а не updated_at", call.due);
  ok(call.hasTime === true, "hasTime по ISO со временем");
  ok(call.projectId !== null && projects.find((p) => p.id === call.projectId)?.name === "Работа", "проект создан", projects);
  ok(call.tags.join(",") === "дом,срочно", "теги", call.tags);
  ok(call.estimateMin === 45, "оценка 45", call.estimateMin);
  ok(call.completedAt === null, "пустой Completed → не выполнена", call.completedAt);
  ok(call.rescheduleCount === 3, "reschedule_count = 3", call.rescheduleCount);
  const rep = tasks.find((t) => t.title === "Собрать отчёт")!;
  ok(rep.status === "blocked", "статус Заблокировано → blocked", rep.status);
  ok(rep.priority === 2, "приоритет «высокий» → 2", rep.priority);
  ok(rep.rescheduleCount === 1, "reschedule_count = 1", rep.rescheduleCount);
  const done = tasks.find((t) => t.title === "Просто дело")!;
  ok(done.status === "done" && typeof done.completedAt === "number", "Completed=да → done с датой", done);
  ok(done.priority === 4 && done.estimateMin === null, "нет оценки → null, приоритет по умолчанию");
  const shipped = tasks.find((t) => t.title === "Отгружено")!;
  ok(shipped.status === "done" && shipped.completedAt === Date.parse("2026-01-12"), "Completed-дата → done и completedAt", shipped.completedAt);
  const noDue = importGenericCSV("Title,created_at,updated_at\nБез срока,2026-01-01,2026-02-01");
  ok(noDue.tasks[0].due === null, "без Due: updated_at не становится сроком", noDue.tasks[0].due);
  ok(noDue.tasks[0].status === "todo", "без Status → todo");
}

console.log("CSV: экспорт reschedule_count и обратный импорт:");
{
  const proj: Project = { id: "p1", name: "Работа", color: "#123456", icon: "folder" };
  const src = mkTask({
    title: 'Круговая "задача", срочно', status: "waiting", priority: 2, projectId: "p1",
    tags: ["дом", "срочно"], due: now, hasTime: true, estimateMin: 30, rescheduleCount: 4, notes: "строка",
  });
  const csvOut = toCSV([src], [proj]);
  ok(csvOut.split("\n")[0].includes("reschedule_count"), "CSV: колонка reschedule_count в заголовке");
  const back = importGenericCSV(csvOut).tasks[0];
  ok(back.title === src.title && back.status === "waiting" && back.priority === 2 && back.tags.join(" ") === "дом срочно", "CSV roundtrip: поля", back);
  ok(back.rescheduleCount === 4, "CSV roundtrip: reschedule_count", back.rescheduleCount);
  ok(back.due === src.due && back.hasTime === true, "CSV roundtrip: срок и время", [back.due, back.hasTime]);
}

console.log("Импорт Things:");
{
  const csv = [
    "Type,Title,Status,Project,Area,Tags,Notes,When,Deadline,Checklist",
    "Project,Личное,,,,,,,,",
    "To-Do,Позвонить маме,open,Дом,,семья,Купить цветы,2026-01-15,2026-01-16,- [ ] выбрать",
    "Heading,Планы на неделю,,,,,,,,",
    "To-Do,Готово дело,completed,Дом,,,Сделано,,2026-01-04,",
  ].join("\n");
  const { tasks, projects } = importThings(csv);
  ok(tasks.length === 2, "проекты и заголовки не стали задачами", tasks.map((t) => t.title));
  const call = tasks.find((t) => t.title === "Позвонить маме")!;
  ok(call.tags.join() === "семья", "теги Things", call.tags);
  ok(call.due === Date.parse("2026-01-16"), "срок Things (Deadline)", call.due && new Date(call.due).toISOString());
  ok(call.notes.includes("Купить цветы") && call.notes.includes("- [ ] выбрать"), "заметки + чек-лист", call.notes);
  ok(projects.some((p) => p.name === "Дом") && projects.some((p) => p.name === "Личное"), "проекты Things", projects.map((p) => p.name));
  ok(projects.find((p) => p.id === call.projectId)?.name === "Дом", "задача привязана к проекту");
  const done = tasks.find((t) => t.title === "Готово дело")!;
  ok(done.status === "done", "выполненная Things", done.status);
}
{
  const json = JSON.stringify([
    { type: "to-do", title: "Купить хлеб", project: "Дом", tags: ["быт"], notes: "Батон", status: "waiting", deadline: "2026-01-20T10:00:00Z", checklist: [{ title: "белый" }, "серый"] },
    { type: "heading", title: "Заголовок" },
  ]);
  const { tasks, projects } = importThings(json);
  ok(tasks.length === 1, "JSON: заголовок пропущен", tasks.map((t) => t.title));
  const t = tasks[0];
  ok(t.status === "waiting", "JSON: статус waiting", t.status);
  ok(projects.find((p) => p.id === t.projectId)?.name === "Дом", "JSON: проект");
  ok(t.tags.join() === "быт", "JSON: теги");
  ok(t.notes.includes("Батон") && t.notes.includes("- [ ] белый") && t.notes.includes("- [ ] серый"), "JSON: заметки и чек-лист", t.notes);
  ok(t.due === Date.parse("2026-01-20T10:00:00Z") && t.hasTime === true, "JSON: срок со временем", [t.due, t.hasTime]);
}
{
  const native = importNative(JSON.stringify({
    version: 1, tasks: [], projects: [],
    notes: [{ id: "n1", title: "Заметка", content: "текст", createdAt: 1, updatedAt: 1, projectId: null, tags: [], pinned: false, deletedAt: null }],
  }));
  ok(native.notes?.length === 1 && native.notes[0].title === "Заметка", "importNative возвращает заметки", native.notes);
}

console.log("Дайджест и отчёт:");
{
  const dayStart = startOfDay(now);
  const todayTask = mkTask({ title: "Созвон с командой", due: atTime(dayStart, 15, 0), hasTime: true });
  const overdueTask = mkTask({ title: "Старый долг", due: addDays(dayStart, -1) + 12 * 3600_000 });
  const doneTask = mkTask({ title: "Сделано утром", status: "done", completedAt: now - 3600_000 });
  const futureTask = mkTask({ title: "На следующей неделе", due: addDays(dayStart, 8) });
  const digest = buildDigest([todayTask, overdueTask, doneTask, futureTask], now);
  ok(digest.includes("Сегодня: 1 задача"), "дайджест: счётчик на сегодня", digest);
  ok(digest.includes("15:00 — Созвон с командой"), "дайджест: время и задача", digest);
  ok(digest.includes("просрочено 1"), "дайджест: просрочка", digest);
  ok(digest.includes("Выполнено сегодня: 1") && !digest.includes("На следующей неделе"), "дайджест: сделано и без будущих", digest);
  ok(buildDigest([doneTask], now).includes("На сегодня активных задач нет"), "дайджест: пустой день");

  const p: Project = { id: "p1", name: "Работа", color: "#3b6ef6", icon: "folder" };
  const t1 = mkTask({
    id: "t1", title: "Сделано сегодня", status: "done", completedAt: now - 3600_000, projectId: "p1",
    rescheduleCount: 2, trackedSec: 3600, entries: [{ id: "e1", start: now - 2 * 3600_000, end: now - 3600_000 }],
  });
  const t2 = mkTask({
    id: "t2", title: "Просрочено", status: "waiting", due: addDays(startOfDay(now), -1), rescheduleCount: 1,
    trackedSec: 1800, entries: [{ id: "e2", start: now - 3 * DAY, end: now - 3 * DAY + 30 * 60_000 }],
  });
  const t3 = mkTask({ id: "t3", title: "Будущее", due: addDays(startOfDay(now), 1), projectId: "p1" });
  const t4 = mkTask({ id: "t4", title: "Сделано давно", status: "done", completedAt: now - 10 * DAY, projectId: "p1" });
  const sessions: FocusSession[] = [
    { id: "s1", taskId: "t1", taskTitle: t1.title, start: now - 40 * 60_000, minutes: 25, kind: "focus" },
    { id: "s2", taskId: "t1", taskTitle: t1.title, start: now - 10 * DAY, minutes: 50, kind: "focus" },
    { id: "s3", taskId: null, taskTitle: "Перерыв", start: now - 20 * 60_000, minutes: 5, kind: "break" },
  ];
  const all = [t1, t2, t3, t4];
  const day = buildPeriodReport(all, sessions, [p], "today", now);
  ok(day.done === 1, "отчёт за день: сделано", day.done);
  ok(day.overdue === 1, "отчёт за день: просрочено", day.overdue);
  ok(day.focusMin === 25, "отчёт за день: помодоро 25 мин", day.focusMin);
  ok(day.trackedMin === 60, "отчёт за день: трекинг 60 мин", day.trackedMin);
  ok(day.totalMin === 85, "отчёт за день: всего 85 мин", day.totalMin);
  ok(day.byProject.length === 1 && day.byProject[0].id === "p1" && day.byProject[0].minutes === 85, "отчёт за день: время проекта Работа = 85", day.byProject);
  ok(day.topRescheduled.map((x) => [x.title, x.count].join("=")).join("|") === "Сделано сегодня=2|Просрочено=1", "топ переносов", day.topRescheduled);
  const week = buildPeriodReport(all, sessions, [p], "week", now);
  ok(week.done === 1, "отчёт за неделю: сделано (старое не в счёт)", week.done);
  ok(week.focusMin === 25, "отчёт за неделю: помодоро (старая сессия не в счёт)", week.focusMin);
  ok(week.trackedMin === 90, "отчёт за неделю: трекинг 90 мин", week.trackedMin);
  const none = week.byProject.find((x) => x.id === null);
  ok(none?.minutes === 30 && none.name === "Без проекта", "отчёт за неделю: время без проекта", week.byProject);
}

console.log(failed === 0 ? "\nALL PASS" : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);