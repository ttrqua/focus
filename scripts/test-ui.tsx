/* Полный UI-смоук в jsdom: монтирование, навигация, создание/выполнение/undo, палитра, голос, помодоро. */
import { JSDOM } from "jsdom";

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: "http://localhost/", pretendToBeVisual: true });
const g = globalThis as Record<string, unknown>;
g.window = dom.window;
g.location = dom.window.location;
g.document = dom.window.document;
g.navigator = dom.window.navigator;
g.localStorage = dom.window.localStorage;
g.HTMLElement = dom.window.HTMLElement;
g.Element = dom.window.Element;
g.Node = dom.window.Node;
g.Event = dom.window.Event;
g.KeyboardEvent = dom.window.KeyboardEvent;
g.MouseEvent = dom.window.MouseEvent;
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

  const root = createRoot(doc.getElementById("root")!);
  await act(async () => { root.render(React.createElement(App)); });

  console.log("Первый запуск:");
  ok(!text().includes("Подготовить релиз") && text().includes("Задач пока нет"), "список пуст, без чужой истории");
  await click(byText("button", "Показать на примерах"), "примеры");
  console.log("Монтирование:");
  ok(text().includes("ФОКУС"), "логотип");
  ok(text().includes("Подготовить релиз v0.9.2"), "сид-задача видна");
  ok(text().includes("Сегодня"), "раздел Сегодня");
  ok(!text().includes("подряд") && !byText("button", "Доска"), "достижения и доска скрыты по умолчанию");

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
  await click(byText("button", "Вернуть"), "undo");
  ok(text().includes("Восстановлено"), "восстановлено");

  console.log("Виды:");
  await click(byText("button", "Настройки"), "настройки");
  await click(doc.querySelectorAll('[role="switch"]')[0], "доска и таймлайн");
  await click(doc.querySelectorAll('[role="switch"]')[1], "достижения");
  await click(byText("button", "Все задачи"), "все задачи");
  await click(byText("button", "Доска"), "доска");
  ok(text().includes("Ревью") && text().includes("Перетащите сюда") === false || text().includes("К работе"), "канбан-колонки");
  await click(byText("button", "Календарь"), "календарь");
  ok(doc.querySelectorAll(".cal-day").length === 42, "42 ячейки календаря");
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
  const palInput = doc.querySelector('input[placeholder*="Команда или задача"]')!;
  await setInput(palInput, "аналит");
  await act(async () => { palInput.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  ok(text().includes("Тепловая карта активности"), "переход в аналитику через палитру");

  console.log("Аналитика:");
  ok(doc.querySelectorAll(".heat-cell").length > 100, "heatmap отрисована");
  ok(text().includes("Достижения"), "достижения");
  ok(text().includes("Время по проектам"), "донат");

  console.log("Настройки и архитектура:");
  await click(byText("button", "Настройки"), "настройки");
  ok(text().includes("Язык распознавания"), "настройки голоса");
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
  await setInput(doc.querySelector('input[aria-label="Название"]')!, "Офис");
  await click(byText("button", "Сохранить"), "сохранить"); await wait();
  ok(stored().projects.some((p: { name: string }) => p.name === "Офис"), "проект переименован");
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
  await click(byText("button", "Создать бэкап сейчас"), "копия"); await wait();
  const count = stored().tasks.length;
  const repeats = stored().tasks.filter((t: { recurrence: unknown }) => t.recurrence).length;
  await click(byText("button", "Восстановить"), "восстановить"); await wait();
  ok(stored().tasks.length === count, "без дублей", [count, stored().tasks.length]);
  ok(stored().tasks.filter((t: { recurrence: unknown }) => t.recurrence).length === repeats && repeats > 0, "повторы сохранены");

  console.log("Сохранение таймера:");
  if (byText("button", "Старт")) await click(byText("button", "Старт"), "старт"); await wait();
  ok(JSON.parse(dom.window.localStorage.getItem("fokus-pomo") ?? "{}").running === true, "таймер записан");

  console.log("Убрать примеры:");
  await click(byText("button", "Настройки"), "настройки"); await click([...doc.querySelectorAll("button")].find((b) => b.textContent === "Убрать"), "убрать"); await wait();
  ok(!!find("Альфа") && !find("Подготовить релиз"), "свои задачи остались");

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