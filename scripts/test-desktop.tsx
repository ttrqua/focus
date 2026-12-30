/* Режим приложения: вместо Tauri, микрофона и AudioContext — заглушки, проверяется мост из интерфейса. */
import { JSDOM } from "jsdom";

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: "http://tauri.localhost/", pretendToBeVisual: true });
const w = dom.window as any;
const g = globalThis as any;
for (const k of ["window", "document", "navigator", "localStorage", "HTMLElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent", "location"]) {
  Object.defineProperty(g, k, { value: k === "window" ? w : w[k], configurable: true, writable: true });
}
g.getComputedStyle = w.getComputedStyle.bind(w);
g.requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(() => cb(Date.now()), 16);
g.cancelAnimationFrame = clearTimeout;
g.IS_REACT_ACT_ENVIRONMENT = true;
w.Element.prototype.scrollTo = () => {};

const calls: { cmd: string; args: any; options: any }[] = [];
let callbackId = 0;
w.__TAURI_INTERNALS__ = {
  transformCallback: () => ++callbackId,
  invoke: async (cmd: string, args: any, options: any) => {
    calls.push({ cmd, args, options });
    if (cmd === "desktop_status") return { autostart: false, hotkey_ok: true, voice_ready: true };
    if (cmd === "transcribe") return "Купить молоко завтра в 9";
    if (cmd === "ollama_models") return [];
    if (cmd === "ensure_assets") return "C:\\test\\whisper";
    if (cmd === "plugin:event|listen") return 1;
    if (cmd === "plugin:updater|check") return null;
    return null;
  },
};
w.__TAURI_EVENT_PLUGIN_INTERNALS__ = {
  unregisterListener: () => {},
};
Object.defineProperty(w.navigator, "mediaDevices", {
  value: {
    getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }),
    enumerateDevices: async () => [],
  },
});
class Recorder {
  state = "inactive";
  ondataavailable: any;
  onstop: any;
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable({ data: new Blob([new Uint8Array(4)]) }); void this.onstop(); }
}
g.MediaRecorder = Recorder;
g.AudioContext = class {
  state = "running";
  currentTime = 0;
  destination = {};
  async decodeAudioData() { return { getChannelData: () => new Float32Array([0, 0.5, -0.5, 1]) }; }
  async close() {}
  resume() { return Promise.resolve(); }
  createOscillator() {
    return { type: "sine", frequency: { value: 0 }, connect: (n: unknown) => n, start() {}, stop() {} };
  }
  createGain() {
    return { gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n: unknown) => n };
  }
};

let failed = 0;
const ok = (cond: boolean, name: string, extra?: unknown) => {
  console.log((cond ? "  ✓ " : "  ✗ FAIL: ") + name, cond ? "" : extra ?? "");
  if (!cond) failed++;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const App = (await import("../src/App")).default;
  const { act } = React;
  const doc = w.document as Document;
  const text = () => doc.body.textContent ?? "";
  const wait = (ms = 350) => act(async () => { await sleep(ms); });
  const byText = (t: string) => [...doc.querySelectorAll("button")].find((e) => (e.textContent ?? "").includes(t));
  const click = async (el: Element | null | undefined) => {
    if (!el) { ok(false, "элемент не найден"); return; }
    await act(async () => { el.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); });
  };

  const root = createRoot(doc.getElementById("root")!);
  await act(async () => { root.render(React.createElement(App)); });
  await wait();

  await act(async () => { w.dispatchEvent(new w.Event("fokus:quick")); });
  ok(text().includes("Создать") && !!doc.querySelector('textarea[placeholder^="Название задачи"]'), "горячая клавиша открывает новую задачу");
  await click(byText("Отмена"));

  console.log("Голос:");
  await click(doc.querySelector('button[title="Голосовой ввод (V)"]'));
  ok(text().includes("Запись никуда не отправляется"), "указано офлайн-распознавание");
  await click(doc.querySelector('button[title="Запись"]'));
  await wait(50);
  await click(doc.querySelector('button[title="Запись"]'));
  await wait(1400);
  const voice = calls.find((c) => c.cmd === "transcribe");
  ok(!!voice && voice.args.byteLength === 8 && voice.options.headers.lang === "ru", "PCM 16 бит передан в Rust", voice);
  await click(byText("Создать задачу"));
  await wait();
  ok(text().includes("Задача создана"), "задача из голоса");
  ok(doc.querySelector(".toast-banner") === null, "результат голоса только inline — без дублирующего тоста");

  console.log("Напоминания и копии:");
  const sync = calls.filter((c) => c.cmd === "set_reminders").pop();
  ok(sync?.args.items.some((i: { title: string }) => i.title === "Купить молоко"), "напоминание ушло в Rust", sync?.args);
  const milkItem = sync?.args.items.find((i: { title: string }) => i.title === "Купить молоко") as { taskId?: string } | undefined;
  ok(typeof milkItem?.taskId === "string" && milkItem.taskId.length > 0, "напоминание несёт taskId", milkItem);
  const milkId = milkItem!.taskId!;
  ok(calls.some((c) => c.cmd === "plugin:event|listen" && c.args?.event === "fokus:clipboard"), "подписка на захват из буфера");
  ok(calls.some((c) => c.cmd === "plugin:event|listen" && c.args?.event === "fokus:notify-action"), "подписка на действия уведомлений");
  await wait(3300);
  const backup = calls.find((c) => c.cmd === "write_backup");
  ok(!!backup && /^fokus-\d{4}-\d\d-\d\d\.json$/.test(backup.args.name) && backup.args.data.includes("Купить молоко"), "копия записана");

  console.log("Действия из уведомлений и буфер:");
  const saved = () => JSON.parse(w.localStorage.getItem("fokus-state-v2") ?? "{}");
  const milk = () => saved().tasks.find((t: { id: string }) => t.id === milkId);
  const notify = async (action: string, taskId: string | null = milkId) => {
    await act(async () => { w.dispatchEvent(new w.CustomEvent("fokus:notify-action", { detail: { action, taskId } })); });
  };
  const drawerTitle = () => (doc.querySelector('aside textarea[placeholder^="Название задачи"]') as HTMLTextAreaElement | null)?.value;

  const beforeSnooze = Date.now();
  const dueBeforeSnooze = milk().due as number;
  await notify("snooze15"); await wait();
  ok(
    milk().due === dueBeforeSnooze && milk().hasTime === true && milk().reminderMin === null &&
      milk().reminderAt >= beforeSnooze + 14 * 60_000 && milk().reminderAt <= Date.now() + 16 * 60_000,
    "«+15 минут» ставит отдельное напоминание через 15 минут, не сдвигая дедлайн",
    { due: new Date(milk().due).toString(), reminderAt: new Date(milk().reminderAt).toString() }
  );
  ok(text().includes("Напоминание отложено на 15 мин: Купить молоко"), "тост «+15 минут»");

  const dueAfterSnooze = milk().due as number;
  await notify("tomorrow"); await wait();
  const dueTomorrow = milk().due as number;
  ok(
    dueTomorrow === dueAfterSnooze && new Date(dueTomorrow).getDate() === new Date(Date.now() + 86_400_000).getDate() &&
      milk().rescheduleCount === 0 && milk().status === "todo",
    "«На завтра» оставляет срок на завтра (снуз не сдвигал дедлайн)",
    { dueAfterSnooze: new Date(dueAfterSnooze).toString(), dueTomorrow: new Date(dueTomorrow).toString(), rc: milk().rescheduleCount }
  );
  ok(text().includes("Перенесено на завтра"), "тост «На завтра»");

  await notify("tap"); await wait(50);
  ok(drawerTitle() === "Купить молоко", "клик по уведомлению открывает задачу", drawerTitle());
  await act(async () => { w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  await wait(50);

  await notify("done"); await wait();
  ok(milk().status === "done" && typeof milk().completedAt === "number", "«Готово» завершает задачу");
  await notify("done"); await wait();
  ok(text().includes("Задача уже выполнена") && text().includes("Задача из уведомления не найдена") === false, "повторное «Готово» — тост");
  await notify("done", "нет-такой-задачи"); await wait(50);
  ok(text().includes("Задача из уведомления не найдена"), "неизвестный taskId — предупреждение");

  await act(async () => { w.dispatchEvent(new w.CustomEvent("fokus:clipboard", { detail: "Из буфера в проект Буфер завтра p1 #буфер" })); });
  await wait(50);
  ok(drawerTitle() === "Из буфера", "текст из буфера разобран и открыт в редакторе", drawerTitle());
  ok([...doc.querySelectorAll("aside select option")].some((o) => o.textContent === "Буфер"), "новый проект из буфера создан и доступен в списке");
  const capTa = doc.querySelector('aside textarea[placeholder^="Название задачи"]') as HTMLTextAreaElement | null;
  await act(async () => { capTa!.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  await wait();
  const fromClip = saved().tasks.find((t: { title: string }) => t.title === "Из буфера");
  const clipProject = saved().projects.find((p: { id: string }) => p.id === fromClip?.projectId);
  ok(
    !!fromClip && fromClip.priority === 1 && fromClip.tags.includes("буфер") && clipProject?.name === "Буфер" &&
      new Date(fromClip.due).getDate() === new Date(Date.now() + 86_400_000).getDate(),
    "задача из буфера сохранена с проектом, приоритетом, тегом и сроком",
    { fromClip, clipProject }
  );
  ok(drawerTitle() === undefined, "редактор закрыт после создания");

  await act(async () => { w.dispatchEvent(new w.CustomEvent("fokus:clipboard", { detail: "   " })); });
  await wait(50);
  ok(text().includes("Буфер обмена пуст или в нём нет текста") && drawerTitle() === undefined, "пустой буфер — тост без открытия редактора");

  console.log("Настройки:");
  await click(doc.querySelector('button[title="Голосовой ввод (V)"]'));
  await act(async () => { w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape" })); });
  await click(byText("Настройки"));
  await wait(50);
  ok(text().includes("Приложение Windows") && text().includes("Ctrl + Alt + N"), "карточка приложения");
  await click(doc.querySelector('[role="switch"]'));
  ok(calls.some((c) => c.cmd === "set_autostart" && c.args.enabled === true), "автозапуск включается");
  await click(byText("Данные"));
  await wait(50);
  await click(byText("JSON"));
  ok(calls.some((c) => c.cmd === "save_export"), "экспорт идёт в Загрузки");

  await act(async () => { root.unmount(); });
  console.log(failed ? `DESKTOP: ${failed} FAILED` : "DESKTOP: ALL PASS");
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error("CRASH:", e); process.exit(1); });