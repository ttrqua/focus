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
w.__TAURI__ = {
  core: {
    invoke: async (cmd: string, args: any, options: any) => {
      calls.push({ cmd, args, options });
      if (cmd === "desktop_status") return { autostart: false, hotkey_ok: true, voice_ready: true };
      if (cmd === "transcribe") return "Купить молоко завтра в 9";
      return null;
    },
  },
};
Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
class Recorder {
  state = "inactive";
  ondataavailable: any;
  onstop: any;
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable({ data: new Blob([new Uint8Array(4)]) }); void this.onstop(); }
}
g.MediaRecorder = Recorder;
g.AudioContext = class {
  async decodeAudioData() { return { getChannelData: () => new Float32Array([0, 0.5, -0.5, 1]) }; }
  async close() {}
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

  console.log("Напоминания и копии:");
  const sync = calls.filter((c) => c.cmd === "set_reminders").pop();
  ok(sync?.args.items.some((i: { title: string }) => i.title === "Купить молоко"), "напоминание ушло в Rust", sync?.args);
  await wait(3300);
  const backup = calls.find((c) => c.cmd === "write_backup");
  ok(!!backup && /^fokus-\d{4}-\d\d-\d\d\.json$/.test(backup.args.name) && backup.args.data.includes("Купить молоко"), "копия записана");

  console.log("Настройки:");
  await click(doc.querySelector('button[title="Голосовой ввод (V)"]'));
  await act(async () => { w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape" })); });
  await click(byText("Настройки"));
  await wait(50);
  ok(text().includes("Приложение Windows") && text().includes("Ctrl + Alt + N"), "карточка приложения");
  await click(doc.querySelector('[role="switch"]'));
  ok(calls.some((c) => c.cmd === "set_autostart" && c.args.enabled === true), "автозапуск включается");
  await click(byText("JSON"));
  ok(calls.some((c) => c.cmd === "save_export"), "экспорт идёт в Загрузки");

  await act(async () => { root.unmount(); });
  console.log(failed ? `DESKTOP: ${failed} FAILED` : "DESKTOP: ALL PASS");
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error("CRASH:", e); process.exit(1); });