/* Полный UI-смоук в jsdom: монтирование, навигация, создание/выполнение/undo, палитра, голос, помодоро. */
import { JSDOM } from "jsdom";

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: "http://localhost/", pretendToBeVisual: true });
const g = globalThis as Record<string, unknown>;
const define = (key: string, value: unknown) =>
  Object.defineProperty(g, key, { value, configurable: true, writable: true });
define("window", dom.window);
define("location", dom.window.location);
define("document", dom.window.document);
define("navigator", dom.window.navigator);
define("localStorage", dom.window.localStorage);
define("HTMLElement", dom.window.HTMLElement);
define("Element", dom.window.Element);
define("Node", dom.window.Node);
define("Event", dom.window.Event);
define("KeyboardEvent", dom.window.KeyboardEvent);
define("MouseEvent", dom.window.MouseEvent);
g.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
g.requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(() => cb(Date.now()), 16);
g.cancelAnimationFrame = clearTimeout;
g.IS_REACT_ACT_ENVIRONMENT = true;
dom.window.Element.prototype.scrollTo = () => {};
dom.window.HTMLElement.prototype.scrollIntoView = () => {};

let failed = 0;
const ok = (cond: boolean, name: string, extra?: unknown) => {
  if (cond) console.log("  ✓ " + name);
  else { failed++; console.log("  ✗ FAIL: " + name, extra ?? ""); }
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { act } = React;
  const App = (await import("../src/App")).default;
  const doc = dom.window.document;
  const text = () => doc.body.textContent ?? "";
  const click = async (el: Element | null | undefined, name: string) => {
    if (!el) { ok(false, name + " (элемент не найден)"); return; }
    await act(async () => { el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true })); });
  };
  const byText = (sel: string, t: string) => [...doc.querySelectorAll(sel)].find((e) => (e.textContent ?? "").includes(t));
  const key = async (k: string, opts: Record<string, unknown> = {}) => {
    await act(async () => { dom.window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: k, bubbles: true, ...opts })); });
  };
  const setInput = async (input: Element, value: string) => {
    const proto = input.tagName === "TEXTAREA" ? dom.window.HTMLTextAreaElement.prototype : dom.window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    await act(async () => {
      setter?.call(input, value);
      input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    });
  };
  const setSelect = async (select: Element, value: string) => {
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value")?.set;
    await act(async () => {
      setter?.call(select, value);
      select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
  };

  const root = createRoot(doc.getElementById("root")!);
  await act(async () => { root.render(React.createElement(App)); });

  console.log("Первый запуск:");
  ok(!text().includes("Подготовить релиз") && text().includes("Задач пока нет"), "список пуст, без чужой истории");
  await click(byText("button", "Показать на примерах"), "примеры");
  console.log("Монтирование:");
  ok(text().includes("ФОКУС"), "логотип");
  ok(text().includes("Подготовить релиз v0.9.2"), "сид-задача видна");
  ok(text().includes("Сегодня"), "раздел Сегодня");
  ok(!text().includes("подряд") && !!byText("button", "Доска") && !!byText("button", "Таймлайн"), "доска и таймлайн видны по умолчанию, достижения скрыты");

  console.log("Быстрое добавление + парсер:");
  const qa = doc.querySelector('input[placeholder*="Что нужно сделать"]')!;
  await setInput(qa, "Тестовая задача завтра p1 #проверка");
  ok(text().includes("P1 · Критичный"), "чип приоритета в превью");
  ok(text().includes("завтра"), "чип даты");
  await act(async () => { qa.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  ok(text().includes("Тестовая задача"), "задача создана");

  console.log("Выполнение + повтор:");
  const checks = doc.querySelectorAll(".task-check");
  await click(checks[0], "чекбокс");
  ok(doc.querySelectorAll(".task-check.checked").length > 0, "чек отмечен");
  // повторяющаяся задача: Полить растения (custom 3)
  const repRow = byText(".card", "Полить растения");
  await click(repRow?.querySelector(".task-check"), "чек повтора");
  ok(text().includes("Повтор создан"), "следующее вхождение создано");

  console.log("Undo удаления:");
  await click(byText("button", "Все задачи"), "переход во Все задачи");
  const row = byText(".card", "Тестовая задача");
  await click(row?.querySelector('button[title="Удалить"]'), "удаление");
  ok(text().includes("Задача удалена"), "тост удаления");
  ok(doc.querySelectorAll(".toast-banner").length === 1, "один баннер за раз");
  ok(doc.querySelector(".toast-layer")?.parentElement === doc.body, "слой тостов вынесен в body через портал");
  await click(byText("button", "Вернуть"), "undo");
  ok(text().includes("Восстановлено"), "восстановлено");

  console.log("Виды:");
  await click(byText("button", "Настройки"), "настройки");
  {
    const sw = doc.querySelectorAll('[role="switch"]');
    ok(sw.length >= 4 && sw[1].getAttribute("aria-checked") === "true", "доска и таймлайн включены по умолчанию");
    await click(sw[2], "достижения");
  }
  await click(byText("button", "Все задачи"), "все задачи");
  await click(byText("button", "Доска"), "доска");
  ok(doc.querySelectorAll(".kanban-col").length === 6 && ["К работе", "В работе", "Ревью", "Ждёт", "Заблокировано", "Готово"].every((l) => text().includes(l)), "канбан: 6 колонок, включая Ждёт и Заблокировано");
  await click(byText("button", "Календарь"), "календарь");
  ok(doc.querySelectorAll(".cal-day").length === 42, "42 ячейки календаря");
  await click(byText("button", "Неделя"), "неделя календаря");
  ok(text().includes("пн") && text().includes("вс") && [...doc.querySelectorAll('[aria-label^="Открыть "]')].filter((b) => /^Открыть \d/.test(b.getAttribute("aria-label") ?? "")).length === 7, "календарь: недельный вид");
  await click(byText("button", "День"), "день календаря");
  ok(text().includes("Весь день") && text().includes("08:00") && text().includes("21:00"), "календарь: дневной вид с сеткой часов");
  await click(byText("button", "Месяц"), "месяц календаря");
  await click(byText("button", "Таймлайн"), "таймлайн");
  ok(text().includes("ближайшие 14 дней"), "таймлайн");
  await click(byText("button", "Список"), "список");

  console.log("Дравер:");
  await click(byText(".card", "Подготовить релиз"), "открыть дравер");
  ok(text().includes("Подзадачи · любая вложенность"), "дравер открыт");
  ok(text().includes("Повторение"), "поля повтора");
  await key("Escape");
  ok(!text().includes("Подзадачи · любая вложенность"), "дравер закрыт по Esc");

  console.log("Фокус ввода в редакторе:");
  await click(byText(".card", "Подготовить релиз"), "открыть редактор");
  const notes = doc.querySelector('textarea[placeholder*="Markdown"]') as HTMLTextAreaElement;
  await setInput(notes, "а");
  await setInput(notes, "аб");
  ok(notes.isConnected && notes.value === "аб", "поле не пересоздаётся при вводе");
  await key("Escape");

  console.log("Палитра команд:");
  await key("k", { code: "KeyK", ctrlKey: true });
  ok(text().includes("Команды") && text().includes("Старт помодоро"), "палитра открыта");
  const palInput = doc.querySelector('input[placeholder*="Команда, задача или заметка"]')!;
  await setInput(palInput, "аналит");
  await act(async () => { palInput.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  ok(text().includes("Тепловая карта активности"), "переход в аналитику через палитру");

  console.log("Аналитика:");
  ok(doc.querySelectorAll(".heat-cell").length > 100, "heatmap отрисована");
  ok(text().includes("Достижения"), "достижения");
  ok(text().includes("Время по проектам"), "донат");

  console.log("Настройки и архитектура:");
  await click(byText("button", "Настройки"), "настройки");
  ok(text().includes("Liquid Glass") && text().includes("Внешний вид"), "настройки: вкладка внешнего вида");
  await click(byText('[role="tab"]', "Голос"), "вкладка Голос");
  ok(text().includes("Язык распознавания"), "настройки голоса");
  await click(byText('[role="tab"]', "Данные"), "вкладка Данные");
  ok(text().includes("Опасная зона"), "danger zone");
  await click(byText("button", "Для разработчика"), "архитектура");
  ok(text().includes("Дерево проекта") && text().includes("crates/"), "workspace-таб");
  await click(byText("button", "parser · pest"), "таб парсера");
  ok(text().includes("grammar.pest") && text().includes("repeat_weekly"), "pest-грамматика");
  ok(doc.querySelectorAll(".tok-kw").length > 20, "подсветка синтаксиса");
  await click(byText("button", "Сборка и запуск"), "таб сборки");
  ok(text().includes("cargo tauri build"), "инструкция сборки");

  console.log("Голосовой пайплайн:");
  await click(byText("button", "Сегодня"), "назад в сегодня");
  await click(doc.querySelector('button[title="Голосовой ввод (V)"]'), "микрофон");
  ok(text().includes("Голосовой ввод"), "модалка голоса");
  const vin = doc.querySelector('input[placeholder*="Купить билеты"]')!;
  await setInput(vin, "Купить билеты завтра p2 #отдых");
  await click(byText("button", "Распознать"), "распознать");
  await act(async () => { await sleep(1200); });
  ok(text().includes("Создать задачу"), "превью сущностей");
  await click(byText("button", "Создать задачу"), "создать из голоса");
  ok(text().includes("Задача создана"), "результат голосового ввода");
  await key("Escape");

  console.log("Помодоро:");
  const clockBefore = text().match(/2[45]:\d\d/)?.[0];
  await click(byText("button", "Старт"), "старт помодоро");
  await act(async () => { await sleep(1300); });
  const clockAfter = text().match(/2[45]:\d\d/)?.[0];
  ok(!!clockBefore && !!clockAfter && clockBefore !== clockAfter, "таймер тикает", { clockBefore, clockAfter });
  await click(doc.querySelector('button[title="Режим фокуса"]'), "фокус-оверлей");
  ok(text().includes("глубокий фокус"), "оверлей фокуса");
  await key("Escape");
  ok(!text().includes("глубокий фокус"), "выход из фокуса");

  console.log("Персистентность:");
  const saved = JSON.parse(dom.window.localStorage.getItem("fokus-state-v2") ?? "{}");
  ok(Array.isArray(saved.tasks) && saved.tasks.some((t: { title: string }) => t.title === "Тестовая задача"), "состояние сохранено");

  const stored = () => JSON.parse(dom.window.localStorage.getItem("fokus-state-v2") ?? "{}");
  const find = (title: string) => stored().tasks.find((t: { title: string; deletedAt: number | null }) => t.title.startsWith(title));
  const wait = () => act(async () => { await sleep(350); });
  const add = async (value: string) => {
    const el = doc.querySelector('input[placeholder*="Что нужно сделать"]')!;
    await setInput(el, value);
    await act(async () => { el.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  };
  const undoKey = () => key("я", { code: "KeyZ", ctrlKey: true });

  console.log("Перенос, выбор, отмена (русская раскладка):");
  await click(byText("button", "Все задачи"), "все");
  await add("Альфа p1 в проект Работа #метка");
  await add("Бета p1");
  await click(byText(".card", "Альфа")?.querySelector('button[title="Перенести"]'), "меню переноса");
  await click(byText("button", "Завтра"), "на завтра");
  await wait();
  ok(new Date(find("Альфа").due).getDate() === new Date(Date.now() + 86400000).getDate(), "перенесено на завтра");
  await undoKey(); await wait();
  ok(find("Альфа").due === null, "Ctrl+Z вернул дату");
  await click(byText(".card", "Альфа")?.querySelector('button[title="Выбрать"]'), "выбрать");
  await click(byText(".card", "Бета"), "выбрать вторую");
  ok(text().includes("Выбрано: 2"), "панель выбора");
  await click(byText('[role="toolbar"] button', "Готово"), "готово");
  await wait();
  ok(find("Альфа").status === "done" && find("Бета").status === "done", "обе выполнены");
  await undoKey(); await wait();
  ok(find("Альфа").status === "todo" && find("Бета").status === "todo", "отмена массового действия");

  console.log("Проекты и теги:");
  await click(doc.querySelector('button[aria-label="Изменить проект Работа"]'), "редактор проекта");
  ok(
    !!doc.querySelector("#ed-goal") && !!doc.querySelector("#ed-desc") && !!doc.querySelector("#ed-deadline") &&
      !!doc.querySelector('button[aria-label="Ниже в списке"]') && !!doc.querySelector('[role="switch"][aria-label="В архиве"]'),
    "редактор проекта: цель, описание, срок, архив и сортировка"
  );
  await setInput(doc.querySelector('input[aria-label="Название"]')!, "Офис");
  await click(byText("button", "Сохранить"), "сохранить"); await wait();
  ok(stored().projects.some((p: { name: string }) => p.name === "Офис"), "проект переименован");
  await click(byText("button", "Все теги"), "все теги в сайдбаре");
  await click(byText("button", "#метка"), "тег");
  await click(byText("button", "Переименовать тег"), "редактор тега");
  await setInput(doc.querySelector('input[aria-label="Название"]')!, "ярлык");
  await click(byText("button", "Сохранить"), "сохранить"); await wait();
  ok(find("Альфа").tags.join() === "ярлык", "тег переименован");

  console.log("Подзадачи по Enter:");
  await click(byText(".card", "Альфа"), "открыть");
  await click([...doc.querySelectorAll("aside button")].find((b) => b.textContent === "Добавить"), "подзадача");
  const first = doc.querySelector('input[placeholder^="Подзадача"]')!;
  await act(async () => { first.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  const subs = doc.querySelectorAll('input[placeholder^="Подзадача"]');
  ok(subs.length === 2 && doc.activeElement === subs[1], "вторая создана и в фокусе");
  await key("Escape");

  console.log("Копия и восстановление:");
  await click(byText("button", "Настройки"), "настройки");
  await click(byText('[role="tab"]', "Напоминания"), "вкладка Напоминания");
  await click(byText("button", "Создать бэкап сейчас"), "копия"); await wait();
  const count = stored().tasks.length;
  const repeats = stored().tasks.filter((t: { recurrence: unknown }) => t.recurrence).length;
  const origConfirm = dom.window.confirm;
  dom.window.confirm = () => true;
  await click(byText("button", "Восстановить"), "восстановить"); await wait();
  dom.window.confirm = origConfirm;
  ok(text().includes("Копия восстановлена"), "восстановление подтверждено");
  ok(stored().tasks.length === count, "без дублей", [count, stored().tasks.length]);
  ok(stored().tasks.filter((t: { recurrence: unknown }) => t.recurrence).length === repeats && repeats > 0, "повторы сохранены");

  console.log("Сохранение таймера:");
  if (byText("button", "Старт")) await click(byText("button", "Старт"), "старт"); await wait();
  ok(JSON.parse(dom.window.localStorage.getItem("fokus-pomo") ?? "{}").running === true, "таймер записан");

  console.log("Убрать примеры:");
  await click(byText("button", "Настройки"), "настройки"); await click(byText('[role="tab"]', "Данные"), "данные"); await click([...doc.querySelectorAll("button")].find((b) => b.textContent === "Убрать"), "убрать"); await wait();
  ok(!!find("Альфа") && !find("Подготовить релиз"), "свои задачи остались");

  console.log("Новые статусы и фильтр:");
  await click(byText("button", "Все задачи"), "все задачи"); await wait();
  {
    const betaBefore = stored().tasks.find((t: { title: string }) => t.title === "Бета");
    ok(betaBefore?.status === "todo", "Бета пока к выполнению", betaBefore?.status);
    await click(byText(".card", "Бета"), "открыть Бету");
    await click([...doc.querySelectorAll("aside button")].find((b) => b.textContent === "Ждёт"), "статус Ждёт");
    await wait();
    ok(stored().tasks.find((t: { title: string }) => t.title === "Бета").status === "waiting", "статус Ждёт сохранён");
    await click([...doc.querySelectorAll("aside button")].find((b) => b.textContent === "Заблокировано"), "статус Заблокировано");
    await wait();
    const beta = stored().tasks.find((t: { title: string }) => t.title === "Бета");
    ok(beta.status === "blocked" && beta.completedAt === null, "статус Заблокировано сохранён и не считается выполнением", beta);
    await key("Escape");
    const filter = doc.querySelector('select[title="Фильтр по статусу"]')!;
    await setSelect(filter, "blocked"); await wait();
    ok(text().includes("Статус: Заблокировано"), "чип активного фильтра статуса");
    ok(!!byText(".card", "Бета") && !byText(".card", "Альфа"), "фильтр оставляет только заблокированные задачи");
    await click(doc.querySelector('button[title="Сбросить фильтр статуса"]'), "сбросить фильтр"); await wait();
    ok(!!byText(".card", "Альфа") && !text().includes("Статус: Заблокировано"), "фильтр статуса сброшен");
  }

  console.log("Отчёт за день и неделю:");
  await click(byText("button", "Сегодня"), "сегодня"); await wait();
  {
    await add("Отчёт сделано"); await wait();
    await click(byText(".card", "Отчёт сделано")?.querySelector(".task-check"), "выполнить для отчёта"); await wait();
    ok(find("Отчёт сделано").status === "done", "задача выполнена сегодня");

    await add("Отчёт просрочено"); await wait();
    await click(byText(".card", "Отчёт просрочено"), "открыть просроченную"); await wait();
    const dateInput = doc.querySelector('aside input[type="date"][aria-label="Дедлайн"]') as HTMLInputElement;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const ymd = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    const dateSetter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value")?.set;
    await act(async () => {
      dateSetter?.call(dateInput, ymd);
      dateInput.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
      dateInput.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
    await wait();
    await key("Escape"); await wait();
    const overdue = find("Отчёт просрочено");
    ok(overdue.due !== null && new Date(overdue.due).getDate() === yesterday.getDate(), "срок перенесён на вчера", overdue.due && new Date(overdue.due).toString());

    await add("Отчёт перенос"); await wait();
    await click(byText("button", "Все задачи"), "все задачи"); await wait();
    await click(byText(".card", "Отчёт перенос")?.querySelector('button[title="Перенести"]'), "меню переноса отчётной задачи");
    await click(byText("button", "Завтра"), "перенести на завтра"); await wait();
    const moved = find("Отчёт перенос");
    ok(moved.rescheduleCount === 1 && new Date(moved.due).getDate() === new Date(Date.now() + 86_400_000).getDate(), "перенос на завтра учтён", moved);

    await click(byText("button", "Аналитика"), "аналитика"); await wait();
    const reportText = () => {
      const c = [...doc.querySelectorAll(".card")].find((x) => (x.textContent ?? "").includes("Отчёт ·"));
      return c?.textContent ?? "";
    };
    ok(reportText().includes("Отчёт · сегодня"), "отчёт за сегодня открыт", reportText().slice(0, 80));
    ok(/Сделано\s*1\s*задач завершено/.test(reportText()), "отчёт: сделано 1", reportText());
    ok(/Просрочено\s*1\s*активных/.test(reportText()), "отчёт: просрочено 1", reportText());
    ok(reportText().includes("Куда ушло время") && reportText().includes("Чаще всего переносились"), "отчёт: блоки времени и переносов");
    ok(reportText().includes("Отчёт перенос") && /×\s*1/.test(reportText()), "отчёт: самая переносимая задача с ×1");
    await click(byText("button", "Неделя"), "неделя"); await wait();
    ok(reportText().includes("Отчёт · 7 дней") && /Сделано\s*1\s*задач завершено/.test(reportText()), "отчёт за 7 дней", reportText().slice(0, 100));
    await click(byText("button", "День"), "день"); await wait();
  }

  console.log("Захват из буфера:");
  {
    await click(byText("button", "Все задачи"), "все задачи"); await wait();
    await act(async () => { dom.window.dispatchEvent(new dom.window.CustomEvent("fokus:clipboard", { detail: "Из буфера в проект Буфер завтра p1 #буфер" })); });
    await wait();
    const capTitle = doc.querySelector('aside textarea[placeholder^="Название задачи"]') as HTMLTextAreaElement | null;
    ok(capTitle?.value === "Из буфера", "текст из буфера разобран и открыт в редакторе", capTitle?.value);
    ok(text().includes("Из буфера:"), "тост захвата из буфера");
    await act(async () => { capTitle!.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
    await wait();
    const fromClip = find("Из буфера");
    const clipProject = stored().projects.find((p: { id: string }) => p.id === fromClip?.projectId);
    ok(
      !!fromClip && fromClip.priority === 1 && fromClip.tags.includes("буфер") && clipProject?.name === "Буфер" &&
        new Date(fromClip.due).getDate() === new Date(Date.now() + 86_400_000).getDate(),
      "задача из буфера сохранена с проектом, приоритетом, тегом и сроком",
      { fromClip, clipProject }
    );
    ok(!doc.querySelector('aside textarea[placeholder^="Название задачи"]'), "редактор закрыт после создания");
    await act(async () => { dom.window.dispatchEvent(new dom.window.CustomEvent("fokus:clipboard", { detail: "   " })); });
    await wait();
    ok(text().includes("Буфер обмена пуст или в нём нет текста"), "пустой буфер — тост");
    ok(!doc.querySelector('aside textarea[placeholder^="Название задачи"]'), "пустой буфер не открывает редактор");
  }

  console.log("Импорт CSV и Things:");
  await click(byText("button", "Настройки"), "настройки"); await wait();
  await click(byText('[role="tab"]', "Данные"), "данные"); await wait();
  {
    const importFile = async (buttonName: string, name: string, content: string, type: string) => {
      await click(byText("button", buttonName), buttonName);
      const inp = doc.querySelector('input[type="file"]') as HTMLInputElement;
      const file = new dom.window.File([content], name, { type });
      Object.defineProperty(inp, "files", { value: [file], configurable: true });
      await act(async () => { inp.dispatchEvent(new dom.window.Event("change", { bubbles: true })); await sleep(80); });
      await wait();
    };
    const csv = "Title,Status,Priority,Due,Project,Tags,Notes,Estimate,Completed,Reschedule_count\nИмпорт CSV,Ждёт,P1,,Импорт-проект,обмен,Из таблицы,45,,2";
    await importFile("Таблица CSV", "tasks.csv", csv, "text/csv");
    const imported = find("Импорт CSV");
    const importedProject = stored().projects.find((p: { id: string }) => p.id === imported?.projectId);
    ok(
      !!imported && imported.status === "waiting" && imported.priority === 1 && imported.estimateMin === 45 && imported.rescheduleCount === 2,
      "CSV общего вида: статус, приоритет, оценка и счётчик переносов",
      imported
    );
    ok(importedProject?.name === "Импорт-проект" && imported.tags.includes("обмен"), "CSV: проект и теги", importedProject);
    ok(text().includes("Добавлено задач: 1"), "CSV: тост импорта");

    const things = [
      "Type,Title,Status,Project,Tags,Notes,Deadline,Checklist",
      'To-Do,Импорт Things,open,Дом,семья,"Купить хлеб",2026-01-20,"- [ ] белый"',
    ].join("\n");
    await importFile("Things", "things.csv", things, "text/csv");
    const fromThings = find("Импорт Things");
    const thingsProject = stored().projects.find((p: { id: string }) => p.id === fromThings?.projectId);
    ok(
      !!fromThings && thingsProject?.name === "Дом" && fromThings.tags.includes("семья") &&
        fromThings.notes.includes("Купить хлеб") && fromThings.notes.includes("- [ ] белый"),
      "Things CSV: проект, теги, заметки и чек-лист",
      { fromThings, thingsProject }
    );
    ok(text().includes("Добавлено задач: 1"), "Things: тост импорта");
  }

  console.log("Лимит копий и реальное восстановление:");
  await click(byText('[role="tab"]', "Напоминания"), "вкладка Напоминания");
  {
    const keepSel = [...doc.querySelectorAll("select")].find((s) => [...(s as HTMLSelectElement).options].some((o) => o.textContent === "200 шт.")) as HTMLSelectElement | undefined;
    ok(!!keepSel, "настройка «Хранить копий» найдена");
    await setSelect(keepSel!, "5"); await wait();
    ok(stored().settings.backupKeep === 5, "лимит копий = 5", stored().settings.backupKeep);
    for (let i = 0; i < 7; i++) {
      await click(byText("button", "Создать бэкап сейчас"), "копия " + (i + 1));
      await wait();
    }
    const localBackups = JSON.parse(dom.window.localStorage.getItem("fokus-backups") ?? "[]");
    ok(stored().backups.length === 5 && localBackups.length === 5, "в памяти и хранилище осталось 5 копий", [stored().backups.length, localBackups.length]);
    ok(text().includes("Копии в памяти · 5 из 5"), "счётчик копий в интерфейсе");

    await click(byText("button", "Все задачи"), "все задачи"); await wait();
    await add("После копии"); await wait();
    ok(!!find("После копии"), "задача после снимка добавлена");
    await click(byText("button", "Настройки"), "настройки"); await wait();
    await click(byText('[role="tab"]', "Напоминания"), "вкладка Напоминания"); await wait();

    const confirmBefore = dom.window.confirm;
    let asks = 0;
    dom.window.confirm = () => { asks++; return false; };
    await click(byText("button", "Восстановить"), "восстановить с отказом"); await wait();
    ok(asks === 1 && !!find("После копии"), "отказ в подтверждении не меняет задачи", asks);
    dom.window.confirm = () => { asks++; return true; };
    await click(byText("button", "Восстановить"), "восстановить с подтверждением"); await wait();
    dom.window.confirm = confirmBefore;
    ok(asks === 2 && !find("После копии"), "подтверждённое восстановление вернуло снимок", asks);
    ok(text().includes("Копия восстановлена"), "тост восстановления");
    ok(!!find("Импорт CSV") && !!find("Импорт Things"), "импортированные задачи сохранились в копии");
  }

  console.log("Подсказка о числе задач на сегодня:");
  await click(byText("button", "Сегодня"), "сегодня"); await wait();
  {
    await click(byText(".card", "Отчёт просрочено")?.querySelector(".task-check"), "закрыть задачу с планом на сегодня перед подсчётом");
    await wait();
    for (let i = 1; i <= 4; i++) { await add(`Дневное дело ${i}`); await wait(); }
    ok(!text().includes("задача на сегодня"), "на 4 задачах подсказки нет");
    await add("Дневное дело 5"); await wait();
    ok(text().includes("Это уже 5-я задача на сегодня"), "на 5-й задаче — ненавязчивая подсказка");
    await add("Дневное дело 6"); await wait();
    ok(text().includes("Это уже 6-я задача на сегодня"), "на 6-й задаче счётчик равен 6");
  }

  console.log("Новые возможности (обзор, план, фильтры, заметки):");
  {
    await click(byText("button", "Обзор"), "обзор"); await wait();
    ok(
      text().includes("Утренний план") && text().includes("Загрузка дня") && text().includes("Вечерний разбор") && text().includes("Недельное ревью"),
      "обзор: утренний план, загрузка дня, вечерний разбор и недельное ревью"
    );
    ok(text().includes("доступного времени") && /\d+%/.test(text()), "обзор: загрузка дня по оценкам против доступного времени");

    await click(byText("button", "Когда-нибудь"), "когда-нибудь"); await wait();
    ok(text().includes("Когда-нибудь") && text().includes("Бэклог"), "раздел «Когда-нибудь» открывается");

    await click(byText("button", "Сегодня"), "сегодня"); await wait();
    await add("План без срока"); await wait();
    const planned = find("План без срока");
    ok(
      planned?.due === null && planned?.planDate != null && new Date(planned.planDate).getDate() === new Date().getDate(),
      "«Сегодня» ставит задачу в план на сегодня без дедлайна",
      planned
    );
    await click(byText(".card", "План без срока")?.querySelector('button[title="Напомнить через 15 минут"]'), "снуз из карточки"); await wait();
    const snoozed = find("План без срока");
    const remAt = snoozed?.reminderAt as number | null;
    ok(
      remAt != null && remAt >= Date.now() + 14 * 60_000 && remAt <= Date.now() + 16 * 60_000 && snoozed.due === null,
      "снуз из карточки ставит напоминание через 15 минут и не двигает срок",
      snoozed
    );

    await click(byText("button", "Все задачи"), "все задачи"); await wait();
    await click(byText("button", "Фильтры"), "панель фильтров"); await wait();
    await setSelect(doc.querySelector('select[aria-label="Фильтр по приоритету"]')!, "1"); await wait();
    ok(text().includes("Приоритет: P1 · Критичный"), "фильтр по приоритету");
    await click(byText("button", "Сохранить как список"), "сохранить как список");
    await setInput(doc.querySelector('input[aria-label="Название умного списка"]')!, "Срочное");
    await click(byText("button", "Сохранить"), "сохранить умный список"); await wait();
    ok((stored().savedFilters ?? []).some((f: { name: string }) => f.name === "Срочное"), "сохранённый умный список в состоянии");
    await click(doc.querySelector('button[title="Сбросить фильтр приоритета"]'), "сбросить приоритет"); await wait();
    await click(byText("button", "Срочное"), "открыть умный список"); await wait();
    ok(text().includes("Приоритет: P1 · Критичный"), "умный список применяет сохранённый фильтр");
    await click(doc.querySelector('button[title="Сбросить фильтр приоритета"]'), "сбросить приоритет снова"); await wait();

    const ctrlClick = async (el: Element | null | undefined) => {
      if (!el) { ok(false, "элемент для выбора не найден"); return; }
      await act(async () => { el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, ctrlKey: true })); });
    };
    await ctrlClick(byText(".card", "Дневное дело 2"));
    await ctrlClick(byText(".card", "Дневное дело 3"));
    ok(text().includes("Выбрано: 2"), "выбор двух задач для массовых действий");
    await setSelect(doc.querySelector('select[aria-label="Массово сменить приоритет"]')!, "1"); await wait();
    await setSelect(doc.querySelector('select[aria-label="Массово сменить статус"]')!, "waiting"); await wait();
    const bulkTag = doc.querySelector('input[aria-label="Добавить тег выбранным"]')!;
    await setInput(bulkTag, "масс");
    await act(async () => { bulkTag.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
    await wait();
    const b2 = find("Дневное дело 2");
    const b3 = find("Дневное дело 3");
    ok(
      b2?.priority === 1 && b3?.priority === 1 && b2?.status === "waiting" && b3?.status === "waiting" && b2?.tags.includes("масс"),
      "массовые действия: приоритет, статус и тег",
      { b2, b3 }
    );
    await click(doc.querySelector('button[aria-label="Снять выделение"]'), "снять выделение"); await wait();
    ok(!text().includes("Выбрано: 2"), "выделение снято после массовых действий");

    await click(byText("button", "Заметки"), "заметки"); await wait();
    await click(byText("button", "Новая заметка"), "новая заметка"); await wait();
    const noteProj = stored().projects[0]?.id as string;
    await setSelect(doc.querySelector('select[aria-label="Проект заметки"]')!, noteProj); await wait();
    await setInput(doc.querySelector('input[aria-label="Контекст заметки"]')!, "работа"); await wait();
    const noteTag = doc.querySelector('input[aria-label="Добавить тег к заметке"]')!;
    await setInput(noteTag, "идея");
    await act(async () => { noteTag.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
    await wait();
    const note = (stored().notes ?? [])[0];
    ok(
      note?.projectId === noteProj && note?.context === "работа" && note?.tags?.includes("идея"),
      "заметка привязана к проекту, контексту и тегу",
      note
    );
  }

  console.log("Переполнение хранилища:");
  const proto = Object.getPrototypeOf(dom.window.localStorage);
  const orig = proto.setItem;
  proto.setItem = () => { throw new Error("quota"); };
  await click(byText("button", "Все задачи"), "все");
  await add("Гамма"); await wait();
  ok(text().includes("Изменения не сохраняются"), "предупреждение видно");
  proto.setItem = orig;

  console.log("Перезапуск:");
  await add("Дельта"); await wait();
  await act(async () => { root.unmount(); });
  const host = doc.createElement("div"); doc.body.appendChild(host);
  const root2 = createRoot(host);
  await act(async () => { root2.render(React.createElement(App)); });
  ok(text().includes("Пауза") && !!find("Дельта"), "таймер и задачи восстановились");
  await act(async () => { root2.unmount(); });
  console.log(failed === 0 ? "\nUI SMOKE: ALL PASS" : `\nUI SMOKE: ${failed} FAILED`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.error("CRASH:", e); process.exit(1); });