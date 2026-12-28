"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/utils/date.ts
var DAY, startOfDay, dayKey, addDays, atTime, endOfDay, MONTHS, MONTHS_FULL, WD, fmtTime, fmtDate, fmtDateFull, fmtWeekday, humanDue, fmtDur, fmtMin, fmtClock, relTime, nextOccurrence, nextRecurrence;
var init_date = __esm({
  "src/utils/date.ts"() {
    "use strict";
    DAY = 864e5;
    startOfDay = (t) => {
      const d = new Date(t);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    };
    dayKey = (t) => {
      const d = new Date(t);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    addDays = (t, n) => {
      const d = new Date(t);
      d.setDate(d.getDate() + n);
      return d.getTime();
    };
    atTime = (t, h, m) => {
      const d = new Date(t);
      d.setHours(h, m, 0, 0);
      return d.getTime();
    };
    endOfDay = (t) => {
      const d = new Date(t);
      d.setHours(23, 59, 59, 999);
      return d.getTime();
    };
    MONTHS = ["\u044F\u043D\u0432", "\u0444\u0435\u0432", "\u043C\u0430\u0440", "\u0430\u043F\u0440", "\u043C\u0430\u044F", "\u0438\u044E\u043D", "\u0438\u044E\u043B", "\u0430\u0432\u0433", "\u0441\u0435\u043D", "\u043E\u043A\u0442", "\u043D\u043E\u044F", "\u0434\u0435\u043A"];
    MONTHS_FULL = ["\u044F\u043D\u0432\u0430\u0440\u044F", "\u0444\u0435\u0432\u0440\u0430\u043B\u044F", "\u043C\u0430\u0440\u0442\u0430", "\u0430\u043F\u0440\u0435\u043B\u044F", "\u043C\u0430\u044F", "\u0438\u044E\u043D\u044F", "\u0438\u044E\u043B\u044F", "\u0430\u0432\u0433\u0443\u0441\u0442\u0430", "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044F", "\u043E\u043A\u0442\u044F\u0431\u0440\u044F", "\u043D\u043E\u044F\u0431\u0440\u044F", "\u0434\u0435\u043A\u0430\u0431\u0440\u044F"];
    WD = ["\u0432\u0441", "\u043F\u043D", "\u0432\u0442", "\u0441\u0440", "\u0447\u0442", "\u043F\u0442", "\u0441\u0431"];
    fmtTime = (t) => {
      const d = new Date(t);
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };
    fmtDate = (t) => {
      const d = new Date(t);
      return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    };
    fmtDateFull = (t) => {
      const d = new Date(t);
      return `${d.getDate()} ${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
    };
    fmtWeekday = (t) => WD[new Date(t).getDay()];
    humanDue = (t, hasTime) => {
      const now = Date.now();
      const today = startOfDay(now);
      const day = startOfDay(t);
      const time = hasTime ? " " + fmtTime(t) : "";
      if (t < now && day <= today) {
        if (day === today) return { text: hasTime ? "\u0441\u0435\u0433\u043E\u0434\u043D\u044F " + fmtTime(t) : "\u0441\u0435\u0433\u043E\u0434\u043D\u044F", tone: "overdue" };
        const diff = Math.round((today - day) / DAY);
        return { text: diff === 1 ? "\u0432\u0447\u0435\u0440\u0430" + time : `${fmtDate(t)}`, tone: "overdue" };
      }
      if (day === today) return { text: "\u0441\u0435\u0433\u043E\u0434\u043D\u044F" + time, tone: "today" };
      if (day === today + DAY) return { text: "\u0437\u0430\u0432\u0442\u0440\u0430" + time, tone: "soon" };
      if (day < today + 7 * DAY) return { text: fmtWeekday(t) + time, tone: "soon" };
      return { text: fmtDate(t) + time, tone: "normal" };
    };
    fmtDur = (sec) => {
      const h = Math.floor(sec / 3600);
      const m = Math.floor(sec % 3600 / 60);
      if (h > 0) return `${h}\u0447 ${m}\u043C`;
      if (m > 0) return `${m}\u043C`;
      return `${Math.round(sec)}\u0441`;
    };
    fmtMin = (min) => {
      const h = Math.floor(min / 60);
      const m = Math.round(min % 60);
      if (h > 0 && m > 0) return `${h} \u0447 ${m} \u043C`;
      if (h > 0) return `${h} \u0447`;
      return `${m} \u043C\u0438\u043D`;
    };
    fmtClock = (sec) => {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };
    relTime = (t) => {
      const diff = Date.now() - t;
      if (diff < 6e4) return "\u0442\u043E\u043B\u044C\u043A\u043E \u0447\u0442\u043E";
      if (diff < 36e5) return `${Math.floor(diff / 6e4)} \u043C\u0438\u043D \u043D\u0430\u0437\u0430\u0434`;
      if (diff < DAY) return `${Math.floor(diff / 36e5)} \u0447 \u043D\u0430\u0437\u0430\u0434`;
      return fmtDate(t);
    };
    nextOccurrence = (base, r) => {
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
    nextRecurrence = (base, r) => {
      if (r.paused) return null;
      const next = nextOccurrence(base, r);
      if (r.until != null && next > r.until) return null;
      return next;
    };
  }
});

// src/desktop.ts
function onUpdateProgress(cb) {
  updateCbs.add(cb);
  return () => {
    updateCbs.delete(cb);
  };
}
function emitUpdate(p) {
  updateCbs.forEach((cb) => cb(p));
}
function buildReminders(state, now = Date.now()) {
  const items = [];
  const oldest = now - 12 * 36e5;
  for (const t of state.tasks) {
    if (t.status === "done" || t.deletedAt || t.archived) continue;
    if (t.reminderAt != null && t.reminderAt > oldest) {
      items.push({
        id: `abs@${t.id}@${Math.round(t.reminderAt)}`,
        at: t.reminderAt,
        title: t.title,
        body: `\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u043D\u0430 ${fmtTime(t.reminderAt)}`,
        taskId: t.id
      });
    }
    if (t.due != null && t.reminderMin != null) {
      const at = t.due - t.reminderMin * 6e4;
      if (at > oldest) {
        items.push({
          id: `due@${t.id}@${Math.round(at)}`,
          at,
          title: t.title,
          body: `\u0421\u0440\u043E\u043A: ${fmtTime(t.due)}`,
          taskId: t.id
        });
      }
    }
    if (t.due != null && t.reminderRepeatMin != null && t.reminderRepeatMin > 0 && t.due > now - 7 * 864e5) {
      items.push({
        id: `rep@${t.id}`,
        at: t.due,
        title: `\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E: ${t.title}`,
        body: t.hasTime ? `\u0421\u0440\u043E\u043A \u0431\u044B\u043B \u0432 ${fmtTime(t.due)}` : "\u0421\u0440\u043E\u043A \u043F\u0440\u043E\u0448\u0451\u043B",
        taskId: t.id,
        repeatMs: Math.max(1, t.reminderRepeatMin) * 6e4
      });
    }
  }
  const p = state.pomo;
  if (state.settings.notifications && p.running && p.endsAt) {
    items.push({
      id: `pomo@${Math.round(p.endsAt)}`,
      at: p.endsAt,
      title: p.phase === "focus" ? "\u0424\u043E\u043A\u0443\u0441 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D" : "\u041F\u0435\u0440\u0435\u0440\u044B\u0432 \u043E\u043A\u043E\u043D\u0447\u0435\u043D",
      body: p.phase === "focus" ? "\u041F\u043E\u0440\u0430 \u043E\u0442\u0434\u043E\u0445\u043D\u0443\u0442\u044C" : "\u041C\u043E\u0436\u043D\u043E \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0442\u044C"
    });
  }
  return items;
}
function syncReminders(state) {
  const items = state.settings.notifications ? buildReminders(state) : [];
  void invoke("set_reminders", { items }).catch(() => {
  });
}
async function checkForUpdates(onProgress) {
  if (!isDesktop || updateBusy) return;
  updateBusy = true;
  let version;
  try {
    emitUpdate({ phase: "checking" });
    const update = await (0, import_plugin_updater.check)();
    if (!update) {
      emitUpdate({ phase: "idle" });
      return;
    }
    version = update.version;
    const yes = window.confirm(
      `\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u0430 \u0432\u0435\u0440\u0441\u0438\u044F ${update.version}.

${update.body ?? ""}

\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0441\u0435\u0439\u0447\u0430\u0441?`
    );
    if (!yes) {
      emitUpdate({ phase: "idle" });
      return;
    }
    let total = 0;
    let downloaded = 0;
    const report = (percent, phase) => {
      onProgress?.(percent, phase);
      emitUpdate({ phase, percent: Math.round(percent), version });
    };
    report(0, "downloading");
    await update.downloadAndInstall((event) => {
      switch (event.event) {
        case "Started":
          total = event.data.contentLength ?? 0;
          report(0, "downloading");
          break;
        case "Progress":
          downloaded += event.data.chunkLength;
          if (total > 0) report(Math.min(100, downloaded / total * 100), "downloading");
          break;
        case "Finished":
          report(100, "installing");
          break;
      }
    });
    emitUpdate({ phase: "done", percent: 100, version });
    await (0, import_plugin_process.relaunch)();
  } catch (e) {
    console.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0439:", e);
    emitUpdate({ phase: "error", version, error: e instanceof Error ? e.message : String(e) });
    window.setTimeout(() => emitUpdate({ phase: "idle" }), 8e3);
  } finally {
    updateBusy = false;
  }
}
var import_core, import_plugin_updater, import_plugin_process, isDesktop, invoke, updateCbs, WhisperRecognizer, updateBusy;
var init_desktop = __esm({
  "src/desktop.ts"() {
    "use strict";
    init_date();
    import_core = require("@tauri-apps/api/core");
    import_plugin_updater = require("@tauri-apps/plugin-updater");
    import_plugin_process = require("@tauri-apps/plugin-process");
    isDesktop = typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);
    invoke = (cmd, args, options) => {
      if (!isDesktop) return Promise.reject(new Error("\u0442\u043E\u043B\u044C\u043A\u043E \u0432 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0438"));
      return (0, import_core.invoke)(cmd, args, options);
    };
    updateCbs = /* @__PURE__ */ new Set();
    WhisperRecognizer = class {
      lang = "ru-RU";
      /** Какую модель Whisper просить у Rust: tiny | base | small. */
      model = "base";
      interimResults = false;
      maxAlternatives = 1;
      onresult = null;
      onerror = null;
      onend = null;
      onprocessing = null;
      recorder = null;
      aborted = false;
      timer = 0;
      start() {
        this.aborted = false;
        void this.record().catch(() => {
          this.onerror?.();
        });
      }
      stop() {
        if (this.recorder?.state === "recording") this.recorder.stop();
      }
      abort() {
        this.aborted = true;
        this.stop();
      }
      async record() {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const release = () => stream.getTracks().forEach((t) => t.stop());
        if (this.aborted) {
          release();
          return;
        }
        const chunks = [];
        this.recorder = new MediaRecorder(stream);
        this.recorder.ondataavailable = (e) => chunks.push(e.data);
        this.recorder.onstop = async () => {
          window.clearTimeout(this.timer);
          release();
          if (this.aborted) return;
          this.onprocessing?.();
          try {
            const context = new AudioContext({ sampleRate: 16e3 });
            const audio = await context.decodeAudioData(await new Blob(chunks).arrayBuffer());
            const samples = audio.getChannelData(0);
            void context.close();
            const pcm = new Int16Array(samples.length);
            samples.forEach((v, i) => {
              pcm[i] = Math.max(-1, Math.min(1, v)) * 32767;
            });
            const text = await invoke("transcribe", new Uint8Array(pcm.buffer), {
              headers: { lang: this.lang.slice(0, 2), model: this.model }
            });
            if (this.aborted) return;
            if (text && !/^\[.*\]$|^\(.*\)$/.test(text)) this.onresult?.({ results: [[{ transcript: text }]] });
            else this.onerror?.();
          } catch {
            this.onerror?.();
          }
          this.onend?.();
        };
        this.recorder.start();
        this.timer = window.setTimeout(() => this.stop(), 3e4);
      }
    };
    updateBusy = false;
  }
});

// src/utils/storage.ts
function probe() {
  try {
    const s = window.localStorage;
    s.getItem("fokus-probe");
    return s;
  } catch {
    return null;
  }
}
var real, memory, storageAvailable, storage;
var init_storage = __esm({
  "src/utils/storage.ts"() {
    "use strict";
    real = () => probe();
    memory = /* @__PURE__ */ new Map();
    storageAvailable = () => real() !== null;
    storage = {
      getItem(key) {
        const s = real();
        return s ? s.getItem(key) : memory.get(key) ?? null;
      },
      setItem(key, value) {
        const s = real();
        if (s) s.setItem(key, value);
        else memory.set(key, value);
      }
    };
  }
});

// src/types.ts
var STATUS_META, STATUS_ORDER, PRIORITY_META, ACCENTS, RECURRENCE_LABEL, uid;
var init_types = __esm({
  "src/types.ts"() {
    "use strict";
    STATUS_META = {
      todo: { label: "\u041A \u0440\u0430\u0431\u043E\u0442\u0435", color: "var(--p4)", short: "TODO" },
      progress: { label: "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435", color: "var(--p3)", short: "WIP" },
      review: { label: "\u0420\u0435\u0432\u044C\u044E", color: "var(--p2)", short: "REVIEW" },
      waiting: { label: "\u0416\u0434\u0451\u0442", color: "var(--warn)", short: "WAIT" },
      blocked: { label: "\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E", color: "var(--danger)", short: "BLOCK" },
      done: { label: "\u0413\u043E\u0442\u043E\u0432\u043E", color: "var(--ok)", short: "DONE" }
    };
    STATUS_ORDER = ["todo", "progress", "review", "waiting", "blocked", "done"];
    PRIORITY_META = {
      1: { label: "P1 \xB7 \u041A\u0440\u0438\u0442\u0438\u0447\u043D\u044B\u0439", color: "var(--p1)" },
      2: { label: "P2 \xB7 \u0412\u044B\u0441\u043E\u043A\u0438\u0439", color: "var(--p2)" },
      3: { label: "P3 \xB7 \u0421\u0440\u0435\u0434\u043D\u0438\u0439", color: "var(--p3)" },
      4: { label: "P4 \xB7 \u041D\u0438\u0437\u043A\u0438\u0439", color: "var(--p4)" }
    };
    ACCENTS = [
      { id: "blue", name: "\u0421\u0438\u043D\u0438\u0439", hex: "#2f62e8", ink: "#ffffff" },
      { id: "lime", name: "\u041B\u0430\u0439\u043C", hex: "#a8e63c", ink: "#10150a" },
      { id: "amber", name: "\u042F\u043D\u0442\u0430\u0440\u044C", hex: "#ffb224", ink: "#1a1204" },
      { id: "coral", name: "\u041A\u043E\u0440\u0430\u043B\u043B", hex: "#ff7a86", ink: "#2a0a0d" },
      { id: "cyan", name: "\u0426\u0438\u0430\u043D", hex: "#2fd4e6", ink: "#04181b" },
      { id: "violet", name: "\u0418\u0440\u0438\u0441", hex: "#a78bfa", ink: "#14082e" },
      { id: "magenta", name: "\u041C\u0430\u0433\u0435\u043D\u0442\u0430", hex: "#f45bb5", ink: "#2e0a20" }
    ];
    RECURRENCE_LABEL = (r) => {
      if (!r) return "\u0411\u0435\u0437 \u043F\u043E\u0432\u0442\u043E\u0440\u0430";
      const days = ["\u043F\u043D", "\u0432\u0442", "\u0441\u0440", "\u0447\u0442", "\u043F\u0442", "\u0441\u0431", "\u0432\u0441"];
      let base;
      switch (r.kind) {
        case "daily":
          base = "\u041A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C";
          break;
        case "weekdays":
          base = "\u041F\u043E \u0431\u0443\u0434\u043D\u044F\u043C";
          break;
        case "weekly":
          base = r.weekdays?.length ? "\u041F\u043E " + r.weekdays.map((d) => days[d]).join(", ") : "\u041A\u0430\u0436\u0434\u0443\u044E \u043D\u0435\u0434\u0435\u043B\u044E";
          break;
        case "custom":
          base = `\u041A\u0430\u0436\u0434\u044B\u0435 ${r.interval ?? 2} \u0434\u043D.`;
          break;
        case "monthly":
          base = `\u0415\u0436\u0435\u043C\u0435\u0441\u044F\u0447\u043D\u043E, ${r.monthDay ?? 1} \u0447\u0438\u0441\u043B\u0430`;
          break;
      }
      return base + (r.paused ? " \xB7 \u043F\u0430\u0443\u0437\u0430" : "") + (r.until != null ? " \xB7 \u0434\u043E " + new Date(r.until).toLocaleDateString("ru-RU", { day: "numeric", month: "short" }) : "");
    };
    uid = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
});

// src/seed.ts
function buildSeed(now = Date.now()) {
  const today = startOfDay(now);
  const rnd = mulberry32(20240917);
  let order = 0;
  const T = (p) => ({
    id: uid(),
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
    createdAt: now - Math.floor(rnd() * 6 * DAY),
    completedAt: null,
    archived: false,
    deletedAt: null,
    order: order++,
    trackedSec: 0,
    entries: [],
    ...p
  });
  const active = [
    T({
      title: "\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u0440\u0435\u043B\u0438\u0437 v0.9.2",
      projectId: "pr-work",
      priority: 1,
      status: "progress",
      due: atTime(today, 18, 0),
      hasTime: true,
      reminderMin: 30,
      estimateMin: 120,
      tags: ["\u0440\u0435\u043B\u0438\u0437"],
      trackedSec: 2760,
      notes: "\u0427\u0435\u043A-\u043B\u0438\u0441\u0442 \u0440\u0435\u043B\u0438\u0437\u0430 \u0432 docs/release.md. \u041D\u0435 \u0437\u0430\u0431\u044B\u0442\u044C \u043F\u0440\u043E \u043F\u043E\u0434\u043F\u0438\u0441\u044C \u0430\u0440\u0442\u0435\u0444\u0430\u043A\u0442\u043E\u0432 \u0438 \u0431\u0430\u043C\u043F \u0432\u0435\u0440\u0441\u0438\u0438 \u0432 tauri.conf.json.",
      subtasks: [
        st("\u0421\u043E\u0431\u0440\u0430\u0442\u044C changelog", true),
        st("cargo clippy -- -D warnings", true),
        st("\u041F\u0440\u043E\u0433\u043D\u0430\u0442\u044C \u0442\u0435\u0441\u0442\u044B", false, [st("proptest: \u043F\u0430\u0440\u0441\u0435\u0440 \u0434\u0430\u0442", true), st("insta: \u0441\u043D\u0430\u043F\u0448\u043E\u0442\u044B \u043A\u043E\u043C\u0430\u043D\u0434")]),
        st("\u041F\u043E\u0434\u043F\u0438\u0441\u0430\u0442\u044C \u0430\u0440\u0442\u0435\u0444\u0430\u043A\u0442\u044B")
      ]
    }),
    T({ title: "\u041E\u043F\u043B\u0430\u0442\u0438\u0442\u044C \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442", projectId: "pr-home", priority: 1, due: atTime(today - DAY, 12, 0), hasTime: true, reminderMin: 60, tags: ["\u0441\u0447\u0435\u0442\u0430"], estimateMin: 5 }),
    T({ title: "\u041E\u0442\u0432\u0435\u0442\u0438\u0442\u044C \u043D\u0430 \u043F\u0438\u0441\u044C\u043C\u043E \u043E\u0442 \u0431\u0443\u0445\u0433\u0430\u043B\u0442\u0435\u0440\u0430", projectId: "pr-work", priority: 2, due: atTime(today, 15, 0), hasTime: true, estimateMin: 15, tags: ["\u0430\u0434\u043C\u0438\u043D"] }),
    T({ title: "\u0420\u0435\u0432\u044C\u044E PR #142: \u043C\u0438\u0433\u0440\u0430\u0446\u0438\u0438 FTS5", projectId: "pr-work", priority: 2, status: "review", due: atTime(today, 17, 0), hasTime: true, estimateMin: 40, tags: ["\u043A\u043E\u0434"], trackedSec: 1180 }),
    T({
      title: "\u041A\u0443\u043F\u0438\u0442\u044C \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u044B \u043A \u0443\u0436\u0438\u043D\u0443",
      projectId: "pr-home",
      priority: 3,
      due: atTime(today, 19, 30),
      hasTime: true,
      estimateMin: 40,
      subtasks: [st("\u041E\u0432\u043E\u0449\u0438 \u0438 \u0437\u0435\u043B\u0435\u043D\u044C"), st("\u0420\u044B\u0431\u0430 \u043D\u0430 \u0433\u0440\u0438\u043B\u044C", true), st("\u0425\u043B\u0435\u0431"), st("\u041A\u043E\u0444\u0435 \u0432 \u0437\u0451\u0440\u043D\u0430\u0445")]
    }),
    T({ title: "\u0422\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430: \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B\u044B 6\xD7400 \u043C", projectId: "pr-health", priority: 3, due: atTime(today, 20, 0), hasTime: true, estimateMin: 45, recurrence: { kind: "weekly", weekdays: [0, 2, 4] } }),
    T({ title: "\u041F\u043E\u043B\u0438\u0442\u044C \u0440\u0430\u0441\u0442\u0435\u043D\u0438\u044F", projectId: "pr-home", priority: 4, due: atTime(today, 8, 0), hasTime: true, recurrence: { kind: "custom", interval: 3 } }),
    T({ title: "\u0420\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C \u0431\u044D\u043A\u043B\u043E\u0433 \u0441\u043F\u0440\u0438\u043D\u0442\u0430", projectId: "pr-work", priority: 2, due: atTime(today + DAY, 10, 0), hasTime: true, estimateMin: 60, tags: ["\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435"] }),
    T({ title: "\u0415\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0439 \u043B\u043E\u0433 \u0441\u0442\u0435\u043D\u0434\u0430\u043F\u0430", projectId: "pr-work", priority: 4, due: atTime(today + DAY, 9, 30), hasTime: true, estimateMin: 10, recurrence: { kind: "daily" }, tags: ["\u043A\u043E\u043C\u0430\u043D\u0434\u0430"] }),
    T({ title: "\u0417\u0430\u043F\u0438\u0441\u0430\u0442\u044C\u0441\u044F \u043A \u0441\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433\u0443", projectId: "pr-health", priority: 2, due: atTime(today + 2 * DAY, 9, 0), estimateMin: 10 }),
    T({
      title: "\u041F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0433\u043B\u0430\u0432\u0443 7 \xABProgramming Rust\xBB",
      projectId: "pr-study",
      priority: 4,
      status: "progress",
      due: atTime(today + 3 * DAY, 21, 0),
      estimateMin: 90,
      tags: ["\u0447\u0442\u0435\u043D\u0438\u0435"],
      trackedSec: 1500,
      subtasks: [st("\xA77.1\u20137.3: \u0442\u0440\u0435\u0439\u0442\u044B \u0438 \u0434\u0436\u0435\u043D\u0435\u0440\u0438\u043A\u0438", true), st("\xA77.4: \u0438\u0442\u0435\u0440\u0430\u0442\u043E\u0440\u044B"), st("\u0423\u043F\u0440\u0430\u0436\u043D\u0435\u043D\u0438\u044F \u0432 \u043A\u043E\u043D\u0446\u0435 \u0433\u043B\u0430\u0432\u044B")]
    }),
    T({ title: "\u0421\u0432\u0435\u0441\u0442\u0438 \u0431\u044E\u0434\u0436\u0435\u0442 \u043C\u0435\u0441\u044F\u0446\u0430", projectId: "pr-home", priority: 3, due: atTime(today + 5 * DAY, 12, 0), estimateMin: 60, tags: ["\u0444\u0438\u043D\u0430\u043D\u0441\u044B"], subtasks: [st("\u0412\u044B\u0433\u0440\u0443\u0437\u0438\u0442\u044C CSV \u0438\u0437 \u0431\u0430\u043D\u043A\u0430"), st("\u0420\u0430\u0437\u043D\u0435\u0441\u0442\u0438 \u043F\u043E \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F\u043C"), st("\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438")] }),
    T({ title: "\u0421\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E\u0445\u043E\u0434 \u043D\u0430 \u0432\u044B\u0445\u043E\u0434\u043D\u044B\u0435", projectId: "pr-home", priority: 4, due: atTime(today + 4 * DAY, 18, 0), tags: ["\u043E\u0442\u0434\u044B\u0445"], notes: "\u041C\u0430\u0440\u0448\u0440\u0443\u0442 \u0432\u0434\u043E\u043B\u044C \u0440\u0435\u043A\u0438, ~14 \u043A\u043C. \u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043F\u0440\u043E\u0433\u043D\u043E\u0437 \u0438 \u0432\u0437\u044F\u0442\u044C \u0442\u0435\u0440\u043C\u043E\u0441." }),
    T({ title: "\u0412\u044B\u043D\u0435\u0441\u0442\u0438 \u0441\u0442\u0430\u0440\u0443\u044E \u043C\u0435\u0431\u0435\u043B\u044C \u043D\u0430 \u043F\u043B\u043E\u0449\u0430\u0434\u043A\u0443", projectId: "pr-home", priority: 4, tags: ["\u0434\u043E\u043C"] }),
    T({ title: "\u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C grammar.pest \u0434\u043B\u044F \xAB\u0447\u0435\u0440\u0435\u0437 N \u043D\u0435\u0434\u0435\u043B\u044C\xBB", projectId: "pr-study", priority: 3, status: "todo", tags: ["rust", "\u043F\u0430\u0440\u0441\u0435\u0440"], estimateMin: 50 }),
    T({ title: "\u0423\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u043F\u0440\u043E\u0431\u0435\u0436\u043A\u0430 5 \u043A\u043C", projectId: "pr-health", priority: 3, status: "done", completedAt: atTime(today, 7, 40), due: atTime(today, 7, 30), hasTime: true, trackedSec: 1740 }),
    T({ title: "\u041A\u043E\u0434-\u0440\u0435\u0432\u044C\u044E \u043C\u0435\u043B\u043A\u043E\u0433\u043E \u0444\u0438\u043A\u0441\u0430 \u043A\u044D\u0448\u0430", projectId: "pr-work", priority: 3, status: "done", completedAt: atTime(today, 11, 20), trackedSec: 900 })
  ];
  const history = [];
  const sessions = [];
  for (let back = 1; back <= 112; back++) {
    const day = today - back * DAY;
    const dow = new Date(day).getDay();
    const weekend = dow === 0 || dow === 6;
    let count = Math.floor(rnd() * (weekend ? 3 : 5));
    if (rnd() < (weekend ? 0.35 : 0.12)) count = 0;
    if (back <= 6 && count === 0) count = 1;
    for (let i = 0; i < count; i++) {
      const pr = SEED_PROJECTS[Math.floor(rnd() * SEED_PROJECTS.length)];
      const done = day + (8 + Math.floor(rnd() * 13)) * 36e5 + Math.floor(rnd() * 36e5);
      history.push(T({
        title: HISTORY_TITLES[Math.floor(rnd() * HISTORY_TITLES.length)],
        projectId: pr.id,
        status: "done",
        completedAt: done,
        createdAt: day - DAY,
        priority: 1 + Math.floor(rnd() * 4),
        trackedSec: Math.floor(rnd() * 3e3)
      }));
    }
    const fs = Math.floor(rnd() * (weekend ? 2 : 4));
    for (let i = 0; i < fs; i++) {
      sessions.push({
        id: uid(),
        taskId: null,
        taskTitle: HISTORY_TITLES[Math.floor(rnd() * HISTORY_TITLES.length)],
        start: day + (9 + i * 2) * 36e5,
        minutes: 25,
        kind: "focus"
      });
    }
  }
  return {
    tasks: [...active, ...history].map((t) => ({ ...t, demo: true })),
    projects: SEED_PROJECTS,
    sessions: sessions.map((x) => ({ ...x, demo: true }))
  };
}
var mulberry32, SEED_PROJECTS, st, HISTORY_TITLES, DEFAULT_SETTINGS;
var init_seed = __esm({
  "src/seed.ts"() {
    "use strict";
    init_types();
    init_date();
    mulberry32 = (a) => () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    SEED_PROJECTS = [
      { id: "pr-work", name: "\u0420\u0430\u0431\u043E\u0442\u0430", color: "#4da3ff", icon: "briefcase" },
      { id: "pr-home", name: "\u0414\u043E\u043C", color: "#3ecf8e", icon: "home" },
      { id: "pr-health", name: "\u0417\u0434\u043E\u0440\u043E\u0432\u044C\u0435", color: "#ff5d6c", icon: "heart" },
      { id: "pr-study", name: "\u0423\u0447\u0451\u0431\u0430", color: "#a78bfa", icon: "book" }
    ];
    st = (title, done = false, children = []) => ({ id: uid(), title, done, children });
    HISTORY_TITLES = [
      "\u0420\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C \u0432\u0445\u043E\u0434\u044F\u0449\u0438\u0435",
      "\u0420\u0435\u0432\u044C\u044E pull request",
      "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u0438 \u043A\u0440\u0435\u0439\u0442\u043E\u0432",
      "\u0421\u043E\u0437\u0432\u043E\u043D \u0441 \u043A\u043E\u043C\u0430\u043D\u0434\u043E\u0439",
      "\u041F\u0440\u043E\u0433\u043D\u0430\u0442\u044C cargo test",
      "\u041D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0438 \u0432\u0441\u0442\u0440\u0435\u0447\u0438",
      "\u041F\u0440\u043E\u0433\u0443\u043B\u043A\u0430 40 \u043C\u0438\u043D\u0443\u0442",
      "\u0420\u0430\u0441\u0442\u044F\u0436\u043A\u0430 \u0438 \u043C\u043E\u0431\u0438\u043B\u044C\u043D\u043E\u0441\u0442\u044C",
      "\u041F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C 20 \u0441\u0442\u0440\u0430\u043D\u0438\u0446",
      "\u0420\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C \u043F\u043E\u0447\u0442\u0443",
      "\u0423\u0431\u043E\u0440\u043A\u0430 \u043D\u0430 \u043A\u0443\u0445\u043D\u0435",
      "\u041E\u043F\u043B\u0430\u0442\u0438\u0442\u044C \u0441\u0447\u0435\u0442\u0430",
      "\u041F\u0440\u043E\u0434\u0443\u043A\u0442\u044B \u043D\u0430 \u043D\u0435\u0434\u0435\u043B\u044E",
      "\u041F\u043E\u0447\u0438\u043D\u0438\u0442\u044C \u0441\u043A\u0440\u0438\u043F\u0442 \u0431\u044D\u043A\u0430\u043F\u0430",
      "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0441\u043D\u0430\u043F\u0448\u043E\u0442-\u0442\u0435\u0441\u0442\u044B",
      "\u0417\u0430\u0440\u044F\u0434\u043A\u0430 \u0443\u0442\u0440\u043E\u043C",
      "\u0421\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0434\u0435\u043D\u044C",
      "\u0421\u0432\u0435\u0441\u0442\u0438 \u0440\u0430\u0441\u0445\u043E\u0434\u044B",
      "\u0412\u044B\u0443\u0447\u0438\u0442\u044C 10 \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A",
      "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044F\u043C"
    ];
    DEFAULT_SETTINGS = {
      theme: "light",
      accent: "blue",
      glass: true,
      sound: true,
      notifications: true,
      whisperModel: "base",
      whisperLang: "ru",
      voiceFallback: true,
      focusMin: 25,
      breakMin: 5,
      longBreakMin: 15,
      cyclesBeforeLong: 4,
      autoBackup: true,
      backupEveryH: 24,
      backupKeep: 20,
      weekStart: 1,
      extraViews: true,
      gamification: false,
      handsFree: false,
      wakeSilenceSec: 5,
      dayCapacityMin: 240
    };
  }
});

// src/utils/io.ts
function download(name, text, mime) {
  if (isDesktop) {
    void invoke("save_export", { name, data: text }).catch(() => window.alert("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0444\u0430\u0439\u043B " + name));
    return;
  }
  const blob = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
function toJSON(state) {
  return JSON.stringify(
    { app: "fokus", version: 1, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), tasks: state.tasks, projects: state.projects, sessions: state.sessions, settings: state.settings },
    null,
    2
  );
}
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
function toMarkdown(tasks, projects) {
  const alive = tasks.filter((t) => !t.deletedAt && !t.archived);
  const groups = [
    ...projects.map((p) => ({ name: p.name, items: alive.filter((t) => t.projectId === p.id) })),
    { name: "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430", items: alive.filter((t) => !t.projectId) }
  ];
  let md = `# \u0424\u043E\u043A\u0443\u0441 \u2014 \u044D\u043A\u0441\u043F\u043E\u0440\u0442 \u0437\u0430\u0434\u0430\u0447

_${fmtDateFull(Date.now())} \xB7 ${alive.length} \u0437\u0430\u0434\u0430\u0447_
`;
  for (const g2 of groups) {
    if (!g2.items.length) continue;
    md += `
## ${g2.name}

`;
    for (const t of g2.items) {
      const meta = [
        "`P" + t.priority + "`",
        t.due ? "\u{1F4C5} " + new Date(t.due).toLocaleDateString("ru-RU") : "",
        t.tags.map((x) => "#" + x).join(" ")
      ].filter(Boolean).join(" ");
      md += `- [${t.status === "done" ? "x" : " "}] ${t.title} ${meta}
`;
      for (const s of t.subtasks) md += `  - [${s.done ? "x" : " "}] ${s.title}
`;
    }
  }
  return md;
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
function importTodoist(text) {
  const data = JSON.parse(text);
  const items = data.items ?? data.tasks;
  if (!Array.isArray(items)) throw new Error("\u0424\u043E\u0440\u043C\u0430\u0442 Todoist: \u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F items[]");
  const prMap = /* @__PURE__ */ new Map();
  for (const p of data.projects ?? []) {
    prMap.set(String(p.id), { id: "td-" + p.id, name: String(p.name), color: COLORS[prMap.size % COLORS.length], icon: "folder" });
  }
  const tasks = items.map((it) => {
    const t = normTask({ ...it, title: it.content, due: it.due?.date ?? null, completed: Boolean(it.checked) });
    const tp = Number(it.priority ?? 1);
    t.priority = tp >= 1 && tp <= 4 ? 5 - tp : 4;
    t.projectId = prMap.get(String(it.project_id))?.id ?? null;
    return t;
  });
  return { tasks, projects: [...prMap.values()] };
}
function importTrello(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data.cards)) throw new Error("\u0424\u043E\u0440\u043C\u0430\u0442 Trello: \u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F cards[]");
  const lists = new Map((data.lists ?? []).map((l) => [String(l.id), String(l.name).toLowerCase()]));
  const board = { id: "trello-" + uid().slice(0, 6), name: String(data.name ?? "Trello"), color: "#2fd4e6", icon: "folder" };
  const tasks = data.cards.map((c) => {
    const ln = lists.get(String(c.idList)) ?? "";
    const status = normStatus(ln, Boolean(c.closed));
    const t = normTask({ title: c.name, notes: c.desc, due: c.due, status });
    t.projectId = board.id;
    return t;
  });
  return { tasks, projects: [board] };
}
function importNotionCSV(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error("CSV \u043F\u0443\u0441\u0442");
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names) => head.findIndex((h) => names.some((n) => h.includes(n)));
  const iName = col("name", "\u043D\u0430\u0437\u0432\u0430\u043D", "task", "\u0437\u0430\u0434\u0430\u0447");
  const iStatus = col("status", "\u0441\u0442\u0430\u0442\u0443\u0441");
  const iPriority = col("priority", "\u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442");
  const iDate = col("date", "due", "\u0441\u0440\u043E\u043A", "\u0434\u0430\u0442\u0430");
  const iTags = col("tags", "\u0442\u0435\u0433\u0438");
  if (iName < 0) throw new Error("\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430 \u043A\u043E\u043B\u043E\u043D\u043A\u0430 Name/\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435");
  const tasks = rows.slice(1).map((r) => {
    return normTask({
      title: r[iName],
      status: iStatus >= 0 ? r[iStatus] : void 0,
      priority: iPriority >= 0 ? normPriority(r[iPriority]) : 4,
      due: iDate >= 0 ? r[iDate] : null,
      tags: iTags >= 0 ? splitTags(r[iTags]) : []
    });
  });
  return { tasks, projects: [] };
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
var csvCell, COLORS, splitTags;
var init_io = __esm({
  "src/utils/io.ts"() {
    "use strict";
    init_types();
    init_desktop();
    init_date();
    csvCell = (v) => /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6"];
    splitTags = (raw) => Array.isArray(raw) ? raw.map((x) => String(x).trim().replace(/^#/, "").toLowerCase()).filter(Boolean) : String(raw ?? "").split(/[,;]\s*|\s+/).map((x) => x.trim().replace(/^#/, "").toLowerCase()).filter(Boolean);
  }
});

// src/utils/history.ts
function record(prev, next, key) {
  if (prev.tasks === next.tasks && prev.projects === next.projects && prev.notes === next.notes) return next;
  const last = prev.history[prev.history.length - 1];
  if (last && key.startsWith("edit:") && last.key === key && Date.now() - last.at < 1500) {
    return { ...next, history: [...prev.history.slice(0, -1), { ...last, at: Date.now() }] };
  }
  const before = new Map(prev.tasks.map((t) => [t.id, t]));
  const tasks = [];
  for (const t of next.tasks) {
    const old = before.get(t.id);
    if (old !== t) tasks.push([t.id, old ?? null]);
    before.delete(t.id);
  }
  for (const [id, t] of before) tasks.push([id, t]);
  const entry = {
    at: Date.now(),
    key,
    tasks,
    projects: prev.projects !== next.projects ? prev.projects : void 0,
    sessions: prev.sessions !== next.sessions ? prev.sessions : void 0,
    notes: prev.notes !== next.notes ? prev.notes : void 0
  };
  return { ...next, history: [...prev.history.slice(-49), entry] };
}
function undo(state) {
  const entry = state.history[state.history.length - 1];
  if (!entry) return state;
  const restore = new Map(entry.tasks);
  const tasks = [];
  for (const t of state.tasks) {
    if (!restore.has(t.id)) {
      tasks.push(t);
      continue;
    }
    const old = restore.get(t.id);
    if (old) tasks.push({ ...old, trackedSec: t.trackedSec, entries: t.entries });
    restore.delete(t.id);
  }
  for (const old of restore.values()) if (old) tasks.push(old);
  return {
    ...state,
    tasks,
    projects: entry.projects ?? state.projects,
    sessions: entry.sessions ?? state.sessions,
    notes: entry.notes ?? state.notes,
    history: state.history.slice(0, -1),
    selection: [],
    selectedTaskId: null
  };
}
var init_history = __esm({
  "src/utils/history.ts"() {
    "use strict";
  }
});

// src/utils/folderBackup.ts
function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("fokus-fs", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const req = fn(open.result.transaction("kv", mode).objectStore("kv"));
      req.onsuccess = () => {
        resolve(req.result);
        open.result.close();
      };
      req.onerror = () => reject(req.error);
    };
  });
}
async function describe() {
  if (!cached) return { status: "none", name: "", savedAt: null };
  const p = await cached.queryPermission({ mode: "readwrite" });
  return { status: p === "granted" ? "ready" : "locked", name: cached.name, savedAt: null };
}
async function loadFolder() {
  if (isDesktop) return { status: "ready", name: "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B\\Fokus", savedAt: null };
  if (!supported()) return { status: "unsupported", name: "", savedAt: null };
  try {
    cached = await idb("readonly", (s) => s.get("dir")) ?? null;
    return await describe();
  } catch {
    return { status: "none", name: "", savedAt: null };
  }
}
async function pickFolder() {
  cached = await window.showDirectoryPicker({ mode: "readwrite" });
  await idb("readwrite", (s) => s.put(cached, "dir"));
  return describe();
}
async function unlockFolder() {
  if (cached) await cached.requestPermission({ mode: "readwrite" });
  return describe();
}
async function writeToFolder(file, data) {
  if (isDesktop) {
    await invoke("write_backup", { name: file, data });
    return;
  }
  const handle = await cached.getFileHandle(file, { create: true });
  const stream = await handle.createWritable();
  await stream.write(data);
  await stream.close();
}
var cached, supported;
var init_folderBackup = __esm({
  "src/utils/folderBackup.ts"() {
    "use strict";
    init_desktop();
    cached = null;
    supported = () => typeof window !== "undefined" && "showDirectoryPicker" in window && "indexedDB" in window;
  }
});

// src/utils/analytics.ts
function buildDaily(tasks, sessions, days) {
  const map = /* @__PURE__ */ new Map();
  const today = startOfDay(Date.now());
  for (let i = days - 1; i >= 0; i--) {
    const d = today - i * DAY;
    map.set(dayKey(d), { key: dayKey(d), date: d, done: 0, focusMin: 0 });
  }
  for (const t of tasks) {
    if (t.status === "done" && t.completedAt && !t.deletedAt) {
      const s = map.get(dayKey(t.completedAt));
      if (s) s.done++;
    }
  }
  for (const s of sessions) {
    if (s.kind !== "focus") continue;
    const st2 = map.get(dayKey(s.start));
    if (st2) st2.focusMin += s.minutes;
  }
  return [...map.values()];
}
function computeStreak(tasks) {
  const set = /* @__PURE__ */ new Set();
  for (const t of tasks) if (t.status === "done" && t.completedAt && !t.deletedAt) set.add(dayKey(t.completedAt));
  let streak = 0;
  let d = startOfDay(Date.now());
  if (!set.has(dayKey(d))) d -= DAY;
  while (set.has(dayKey(d))) {
    streak++;
    d -= DAY;
  }
  return streak;
}
function achStats(tasks, sessions, daily) {
  const done = tasks.filter((t) => t.status === "done" && !t.deletedAt);
  return {
    doneTotal: done.length,
    streak: computeStreak(tasks),
    focusSessions: sessions.filter((s) => s.kind === "focus").length,
    focusHours: sessions.reduce((a, s) => a + (s.kind === "focus" ? s.minutes : 0), 0) / 60,
    earlyBird: done.filter((t) => t.completedAt && new Date(t.completedAt).getHours() < 9).length,
    nightOwl: done.filter((t) => t.completedAt && new Date(t.completedAt).getHours() >= 23).length,
    maxDay: daily.reduce((a, d) => Math.max(a, d.done), 0),
    weekendDone: done.filter((t) => t.completedAt && [0, 6].includes(new Date(t.completedAt).getDay())).length,
    projectsUsed: new Set(done.map((t) => t.projectId).filter(Boolean)).size
  };
}
function buildPeriodReport(tasks, sessions, projects, period, now = Date.now()) {
  const to = now;
  const from = period === "today" ? startOfDay(now) : startOfDay(now) - 6 * DAY;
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
function buildDigest(tasks, now = Date.now()) {
  const start = startOfDay(now);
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
var ACHIEVEMENTS;
var init_analytics = __esm({
  "src/utils/analytics.ts"() {
    "use strict";
    init_date();
    ACHIEVEMENTS = [
      { id: "first", title: "\u041F\u0435\u0440\u0432\u044B\u0439 \u0448\u0430\u0433", desc: "\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u043F\u0435\u0440\u0432\u0443\u044E \u0437\u0430\u0434\u0430\u0447\u0443", icon: "flag", color: "var(--ok)", goal: 1, value: (s) => s.doneTotal },
      { id: "ten", title: "\u0420\u0430\u0437\u0433\u043E\u043D", desc: "10 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447", icon: "zap", color: "var(--p2)", goal: 10, value: (s) => s.doneTotal },
      { id: "fifty", title: "\u041F\u043E\u043B\u0441\u043E\u0442\u043D\u0438", desc: "50 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447", icon: "medal", color: "var(--p3)", goal: 50, value: (s) => s.doneTotal },
      { id: "twohundred", title: "\u041C\u0430\u0448\u0438\u043D\u0430 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438", desc: "200 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447", icon: "trophy", color: "var(--accent)", goal: 200, value: (s) => s.doneTotal },
      { id: "streak3", title: "\u0422\u0440\u0438 \u0434\u043D\u044F \u043F\u043E\u0434\u0440\u044F\u0434", desc: "Streak 3 \u0434\u043D\u044F", icon: "flame", color: "var(--p2)", goal: 3, value: (s) => s.streak },
      { id: "streak7", title: "\u041D\u0435\u0434\u0435\u043B\u044F \u043E\u0433\u043D\u044F", desc: "Streak 7 \u0434\u043D\u0435\u0439", icon: "flame", color: "var(--p1)", goal: 7, value: (s) => s.streak },
      { id: "streak30", title: "\u041C\u0435\u0441\u044F\u0446 \u0434\u0438\u0441\u0446\u0438\u043F\u043B\u0438\u043D\u044B", desc: "Streak 30 \u0434\u043D\u0435\u0439", icon: "crown", color: "var(--accent)", goal: 30, value: (s) => s.streak },
      { id: "focus10", title: "\u0413\u043B\u0443\u0431\u043E\u043A\u0430\u044F \u0440\u0430\u0431\u043E\u0442\u0430", desc: "10 pomodoro-\u0441\u0435\u0441\u0441\u0438\u0439", icon: "timer", color: "var(--p1)", goal: 10, value: (s) => s.focusSessions },
      { id: "focus50", title: "\u041C\u043E\u043D\u0430\u0445 \u0444\u043E\u043A\u0443\u0441\u0430", desc: "25 \u0447\u0430\u0441\u043E\u0432 \u0432 \u0444\u043E\u043A\u0443\u0441\u0435", icon: "brain", color: "var(--p3)", goal: 25, value: (s) => Math.floor(s.focusHours) },
      { id: "early", title: "\u0416\u0430\u0432\u043E\u0440\u043E\u043D\u043E\u043A", desc: "5 \u0437\u0430\u0434\u0430\u0447 \u0434\u043E 9 \u0443\u0442\u0440\u0430", icon: "sunrise", color: "var(--p2)", goal: 5, value: (s) => s.earlyBird },
      { id: "night", title: "\u041F\u043E\u043B\u0443\u043D\u043E\u0447\u043D\u0438\u043A", desc: "3 \u0437\u0430\u0434\u0430\u0447\u0438 \u043F\u043E\u0441\u043B\u0435 23:00", icon: "moon", color: "var(--p3)", goal: 3, value: (s) => s.nightOwl },
      { id: "marathon", title: "\u041C\u0430\u0440\u0430\u0444\u043E\u043D\u0441\u043A\u0438\u0439 \u0434\u0435\u043D\u044C", desc: "8 \u0437\u0430\u0434\u0430\u0447 \u0437\u0430 \u043E\u0434\u0438\u043D \u0434\u0435\u043D\u044C", icon: "rocket", color: "var(--p1)", goal: 8, value: (s) => s.maxDay }
    ];
  }
});

// src/utils/sound.ts
function impulse(c, seconds, decay) {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const fadeIn = i < 300 ? i / 300 : 1;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * fadeIn;
    }
  }
  return buf;
}
function ac() {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const w = window;
      const Ctor = w.AudioContext || w.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      reverbIn = ctx.createGain();
      reverbIn.gain.value = 1;
      const convolver = ctx.createConvolver();
      convolver.buffer = impulse(ctx, 1.1, 2.8);
      const wet = ctx.createGain();
      wet.gain.value = 0.16;
      reverbIn.connect(convolver).connect(wet).connect(master);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
function tone(freq, at, dur, opts = {}) {
  const c = ac();
  if (!c || !master) return;
  try {
    const { gain = 0.03, type = "sine", attack = 0.012, glideTo, reverb = 0.35 } = opts;
    const t0 = c.currentTime + at;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur * 0.85);
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(6200, Math.max(1400, freq * 6)), t0);
    filter.Q.value = 0.4;
    const g2 = c.createGain();
    g2.gain.setValueAtTime(1e-4, t0);
    g2.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g2.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    osc.connect(filter).connect(g2).connect(master);
    if (reverbIn && reverb > 0) {
      const send = c.createGain();
      send.gain.value = reverb;
      g2.connect(send).connect(reverbIn);
    }
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
  }
}
var ctx, master, reverbIn, enabled, setSoundEnabled, playClick, playDone, playChime;
var init_sound = __esm({
  "src/utils/sound.ts"() {
    "use strict";
    ctx = null;
    master = null;
    reverbIn = null;
    enabled = true;
    setSoundEnabled = (v) => {
      enabled = v;
    };
    playClick = () => {
      tone(1040, 0, 0.055, { gain: 0.018, attack: 4e-3, glideTo: 780, reverb: 0.18 });
      tone(2080, 0, 0.03, { gain: 5e-3, attack: 3e-3, reverb: 0.1 });
    };
    playDone = () => {
      tone(587.33, 0, 0.24, { gain: 0.032, attack: 8e-3 });
      tone(880, 0.09, 0.42, { gain: 0.03, attack: 0.01 });
      tone(1174.66, 0.09, 0.26, { gain: 0.011, attack: 0.01 });
    };
    playChime = () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        tone(f, i * 0.11, 1.05 - i * 0.08, { gain: i === 3 ? 0.019 : 0.03, attack: 0.02, reverb: 0.5 });
      });
      tone(261.63, 0, 1.2, { gain: 0.021, type: "triangle", attack: 0.04, reverb: 0.3 });
      tone(1318.51, 0.36, 0.9, { gain: 0.011, attack: 0.03, reverb: 0.55 });
    };
  }
});

// src/parser.ts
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
function parseTask(raw, now = Date.now()) {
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
      due = nextWeekday(now, first);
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
    const d = new Date(now);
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
    if (/мин/.test(unit)) due = now + n * 6e4;
    else if (/час/.test(unit)) due = now + n * 36e5;
    else if (/недел/.test(unit)) due = addDays(now, n * 7);
    else due = addDays(now, n);
    if (/мин|час/.test(unit)) {
      hasTime = true;
    }
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])сегодня(?![а-яёa-z0-9])/i, "date", () => {
    due = startOfDay(now);
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])завтра(?![а-яёa-z0-9])/i, "date", () => {
    due = startOfDay(addDays(now, 1));
  });
  if (due === null) mark(/(?<![а-яёa-z0-9])послезавтра(?![а-яёa-z0-9])/i, "date", () => {
    due = startOfDay(addDays(now, 2));
  });
  if (due === null) {
    const wd = s.match(/в (понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)(?![а-яё])/i);
    if (wd) {
      const target = WEEKDAYS[wd[1].toLowerCase()];
      mark(new RegExp(wd[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "date", () => {
        due = nextWeekday(now, target);
      });
    }
  }
  if (due === null) {
    const dm = s.match(/(\d{1,2}) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)/i);
    if (dm) {
      const months = ["\u044F\u043D\u0432\u0430\u0440\u044F", "\u0444\u0435\u0432\u0440\u0430\u043B\u044F", "\u043C\u0430\u0440\u0442\u0430", "\u0430\u043F\u0440\u0435\u043B\u044F", "\u043C\u0430\u044F", "\u0438\u044E\u043D\u044F", "\u0438\u044E\u043B\u044F", "\u0430\u0432\u0433\u0443\u0441\u0442\u0430", "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044F", "\u043E\u043A\u0442\u044F\u0431\u0440\u044F", "\u043D\u043E\u044F\u0431\u0440\u044F", "\u0434\u0435\u043A\u0430\u0431\u0440\u044F"];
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
    else if (!hasTime) due = atTime(due, 9, 0);
  } else if (timeGiven) {
    let t = atTime(now, hh, mm);
    if (t <= now) t = addDays(t, 1);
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
function nextWeekday(now, mondayIdx) {
  const targetJs = (mondayIdx + 1) % 7;
  let t = addDays(startOfDay(now), 1);
  for (let i = 0; i < 7; i++) {
    if (new Date(t).getDay() === targetJs) return t;
    t += DAY;
  }
  return t;
}
function fuzzyScore(query, text) {
  const q = query.toLowerCase(), t = text.toLowerCase();
  if (!q) return 1;
  if (t.includes(q)) return 100 - t.indexOf(q);
  let qi = 0, score = 0, streak = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      qi++;
      streak++;
      score += 2 + streak;
    } else streak = 0;
  }
  return qi === q.length ? score : 0;
}
var COMMAND_HINTS, WEEKDAYS, WEEKDAYS_PL, num;
var init_parser = __esm({
  "src/parser.ts"() {
    "use strict";
    init_date();
    COMMAND_HINTS = [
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
    WEEKDAYS = {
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
    WEEKDAYS_PL = {
      \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430\u043C: 0,
      \u0432\u0442\u043E\u0440\u043D\u0438\u043A\u0430\u043C: 1,
      \u0441\u0440\u0435\u0434\u0430\u043C: 2,
      \u0447\u0435\u0442\u0432\u0435\u0440\u0433\u0430\u043C: 3,
      \u043F\u044F\u0442\u043D\u0438\u0446\u0430\u043C: 4,
      \u0441\u0443\u0431\u0431\u043E\u0442\u0430\u043C: 5,
      \u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u044F\u043C: 6
    };
    num = (s) => {
      const words = { \u0447\u0430\u0441: 1, \u0447\u0430\u0441\u0430: 2, \u0434\u0432\u0430: 2, \u0434\u0432\u0435: 2, \u0442\u0440\u0438: 3, \u0447\u0435\u0442\u044B\u0440\u0435: 4, \u043F\u044F\u0442\u044C: 5, \u043F\u0430\u0440\u0443: 2, \u043F\u043E\u043B\u0442\u043E\u0440\u0430: 1.5 };
      return words[s] ?? (parseFloat(s.replace(",", ".")) || 0);
    };
  }
});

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
var init_voiceCommands = __esm({
  "src/voiceCommands.ts"() {
    "use strict";
  }
});

// src/nlu.ts
async function listModels() {
  if (isDesktop) {
    return invoke("ollama_models");
  }
  const res = await fetch(`${OLLAMA_BASE}/api/tags`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data?.models ?? []).map((m) => String(m.name ?? m.model ?? ""));
}
async function pickModel() {
  if (cachedModel && Date.now() - cachedModel.at < MODEL_TTL_MS) return cachedModel.name;
  if (Date.now() - failedAt < FAIL_TTL_MS) return null;
  try {
    const names = await listModels();
    for (const pref of PREFERRED_MODELS) {
      if (names.includes(pref)) {
        cachedModel = { name: pref, at: Date.now() };
        return pref;
      }
    }
    const other = names.find((n) => /^qwen2\.5/i.test(n)) ?? null;
    if (other) {
      cachedModel = { name: other, at: Date.now() };
      return other;
    }
  } catch {
  }
  failedAt = Date.now();
  cachedModel = null;
  return null;
}
async function ollamaStatus() {
  const model = await pickModel();
  if (model) return { available: true, model };
  try {
    const names = await listModels();
    return { available: names.length > 0, model: names[0] ?? null };
  } catch {
    return { available: false, model: null };
  }
}
async function chat(body) {
  if (isDesktop) {
    return invoke("ollama_chat", { payload: JSON.stringify(body) });
  }
  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  return String(data?.message?.content ?? "");
}
function systemPrompt(ctx2) {
  return `\u0422\u044B \u2014 \u0433\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \xAB\u0424\u043E\u043A\u0443\u0441\xBB (\u0437\u0430\u0434\u0430\u0447\u0438, \u043F\u0440\u043E\u0435\u043A\u0442\u044B, \u0437\u0430\u043C\u0435\u0442\u043A\u0438, \u0442\u0440\u0435\u043A\u0438\u043D\u0433, \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E).
\u0412\u0435\u0440\u043D\u0438 \u0421\u0422\u0420\u041E\u0413\u041E \u043E\u0434\u0438\u043D JSON-\u043E\u0431\u044A\u0435\u043A\u0442 \u0431\u0435\u0437 \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0439 \u0438 \u0431\u0435\u0437 markdown. \u041D\u0438\u043A\u0430\u043A\u0438\u0445 \u0434\u0440\u0443\u0433\u0438\u0445 \u043F\u043E\u043B\u0435\u0439.

\u0414\u0430\u0442\u0430 \u0438 \u0432\u0440\u0435\u043C\u044F:
\u0421\u0435\u0433\u043E\u0434\u043D\u044F: ${ctx2.today}, \u0441\u0435\u0439\u0447\u0430\u0441 ${ctx2.nowTime}.
\u0422\u0430\u0431\u043B\u0438\u0446\u0430 \u0434\u0430\u0442 (\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 \u0442\u043E\u043B\u044C\u043A\u043E \u044D\u0442\u0438 \u0434\u0430\u0442\u044B \u0434\u043B\u044F \xAB\u0441\u0435\u0433\u043E\u0434\u043D\u044F\xBB, \xAB\u0437\u0430\u0432\u0442\u0440\u0430\xBB, \xAB\u043F\u043E\u0441\u043B\u0435\u0437\u0430\u0432\u0442\u0440\u0430\xBB, \u0434\u043D\u0435\u0439 \u043D\u0435\u0434\u0435\u043B\u0438):
${ctx2.dateTable}

\u041F\u0440\u043E\u0435\u043A\u0442\u044B \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F: ${ctx2.projects.length ? ctx2.projects.join(", ") : "\u043D\u0435\u0442"}.
\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438: ${ctx2.tasks.length ? ctx2.tasks.join(" | ") : "\u043D\u0435\u0442"}.
\u0417\u0430\u043C\u0435\u0442\u043A\u0438: ${ctx2.notes.length ? ctx2.notes.join(" | ") : "\u043D\u0435\u0442"}.
\u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u0440\u0430\u0437\u0434\u0435\u043B: ${ctx2.currentSection}.
\u0412\u044B\u0431\u0440\u0430\u043D\u043D\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430: ${ctx2.selectedTask ?? "\u043D\u0435\u0442"}.
\u0412\u044B\u0431\u0440\u0430\u043D\u043D\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430: ${ctx2.selectedNote ?? "\u043D\u0435\u0442"}.
\u0417\u0430\u0434\u0430\u0447\u0430 \u0432 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E: ${ctx2.pomoTask ?? "\u043D\u0435\u0442"}.

\u041F\u0440\u0430\u0432\u0438\u043B\u0430:
1. \u0414\u0430\u0442\u044B: \u0444\u043E\u0440\u043C\u0430\u0442 "YYYY-MM-DDTHH:mm" (\u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F). \u0415\u0441\u043B\u0438 \u0432\u0440\u0435\u043C\u044F \u043D\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u043E \u2014 18:00. \u0415\u0441\u043B\u0438 \u0434\u0430\u0442\u0430 \u043D\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0430 \u2014 due = null.
   \xAB\u0437\u0430\u0432\u0442\u0440\u0430\xBB = \u0441\u0442\u0440\u043E\u043A\u0430 \xAB\u0417\u0430\u0432\u0442\u0440\u0430\xBB \u0432 \u0442\u0430\u0431\u043B\u0438\u0446\u0435; \xAB\u043F\u043E\u0441\u043B\u0435\u0437\u0430\u0432\u0442\u0440\u0430\xBB = \xAB\u041F\u043E\u0441\u043B\u0435\u0437\u0430\u0432\u0442\u0440\u0430\xBB; \xAB\u0432 \u043F\u044F\u0442\u043D\u0438\u0446\u0443\xBB = \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0439 \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0439 \u0434\u0435\u043D\u044C \u0438\u0437 \u0442\u0430\u0431\u043B\u0438\u0446\u044B.
2. project: \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0439 \u0422\u041E\u041B\u042C\u041A\u041E \u0435\u0441\u043B\u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u044F\u0432\u043D\u043E \u0441\u043A\u0430\u0437\u0430\u043B \xAB\u0432 \u043F\u0440\u043E\u0435\u043A\u0442 X\xBB / \xAB\u043F\u0440\u043E\u0435\u043A\u0442 X\xBB / \xAB\u0432 X\xBB, \u0433\u0434\u0435 X \u2014 \u043E\u0434\u0438\u043D \u0438\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432. \u0418\u043D\u0430\u0447\u0435 null. \u041D\u0435 \u043F\u0440\u0438\u0434\u0443\u043C\u044B\u0432\u0430\u0439 \u043F\u0440\u043E\u0435\u043A\u0442.
3. title \u0437\u0430\u0434\u0430\u0447\u0438: \u0443\u0431\u0435\u0440\u0438 \xAB\u043D\u0443\u0436\u043D\u043E\xBB, \xAB\u043D\u0430\u0434\u043E\xBB, \xAB\u043F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430\xBB, \u0434\u0430\u0442\u044B, \u0432\u0440\u0435\u043C\u044F, \xAB\u043F\u0440\u043E\u0435\u043A\u0442 \u2026\xBB, \u0442\u0435\u0433\u0438, \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442. \u041E\u0441\u0442\u0430\u0432\u044C \u0441\u0443\u0442\u044C.
4. edit_task: query \u2014 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0433\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0437\u0430\u0434\u0430\u0447\u0438. notesAppend \u2014 \u0434\u043E\u043F\u0438\u0441\u0430\u0442\u044C \u0432 \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435; notesReplace \u2014 \u0437\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435; title \u2014 \u043D\u043E\u0432\u043E\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435; due/priority/project \u2014 \u0435\u0441\u043B\u0438 \u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F.
5. create_note: text \u2014 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435. edit_note: query \u2014 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F/\u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0433\u043E; append \u2014 \u0434\u043E\u043F\u0438\u0441\u0430\u0442\u044C; prepend \u2014 \u0432 \u043D\u0430\u0447\u0430\u043B\u043E; replace \u2014 \u0437\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u0446\u0435\u043B\u0438\u043A\u043E\u043C.
6. open: section = today|all|upcoming|archive|analytics|settings|notes; project \u2014 \u0438\u043C\u044F \u043F\u0440\u043E\u0435\u043A\u0442\u0430; tag \u2014 \u0442\u0435\u0433; note \u2014 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0438.
7. start_track / focus_task / complete_task / delete_task: query \u2014 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0439 \u0437\u0430\u0434\u0430\u0447\u0438. \u0415\u0441\u043B\u0438 \u0437\u0430\u0434\u0430\u0447\u0438 \u0441 \u0442\u0430\u043A\u0438\u043C \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435\u043C \u041D\u0415\u0422 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435 \xAB\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438\xBB \u2014 \u041D\u0415 \u0441\u043E\u0437\u0434\u0430\u0432\u0430\u0439 \u0437\u0430\u0434\u0430\u0447\u0443, \u0432\u0435\u0440\u043D\u0438 {"action":"none"}.
8. reschedule: query \u2014 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0439 \u0437\u0430\u0434\u0430\u0447\u0438; target \u2014 \u0441\u0440\u043E\u043A \u0441\u043B\u043E\u0432\u0430\u043C\u0438 \u043A\u0430\u043A \u0441\u043A\u0430\u0437\u0430\u043B \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C (\xAB\u0437\u0430\u0432\u0442\u0440\u0430\xBB, \xAB\u0441\u0435\u0433\u043E\u0434\u043D\u044F\xBB, \xAB\u0447\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E\xBB, \xAB\u0432 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0432 15:00\xBB, \xAB\u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430\xBB). \u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 \u0434\u043B\u044F \xAB\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0438 \u2026\xBB, \xAB\u043E\u0442\u043B\u043E\u0436\u0438 \u2026\xBB, \xAB\u0441\u0434\u0432\u0438\u043D\u044C \u0441\u0440\u043E\u043A \u2026\xBB.
9. digest: \xAB\u0447\u0442\u043E \u0443 \u043C\u0435\u043D\u044F \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F?\xBB, \xAB\u0447\u0442\u043E \u043F\u043E \u043F\u043B\u0430\u043D\u0443?\xBB, \xAB\u0434\u0430\u0439\u0434\u0436\u0435\u0441\u0442\xBB \u2192 {"action":"digest"}.
10. \u0415\u0441\u043B\u0438 \u0444\u0440\u0430\u0437\u0430 \u043D\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u0430 \u2014 {"action":"none"}.
11. \u041D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 \u043F\u043E\u043B\u044F \u0432\u043D\u0435 \u043F\u0440\u0438\u043C\u0435\u0440\u043E\u0432 \u0438 \u0442\u0435\u043A\u0441\u0442 \u0432\u043E\u043A\u0440\u0443\u0433 JSON.

\u0424\u043E\u0440\u043C\u0430\u0442:
{"action":"create_task","title":"...","due":"2026-12-26T12:00","priority":null,"project":null}
{"action":"edit_task","query":"...","title":null,"notesAppend":"...","notesReplace":null,"due":null,"priority":null,"project":null}
{"action":"complete_task","query":"..."}
{"action":"delete_task","query":"..."}
{"action":"start_track","query":"..."}
{"action":"stop_track"}
{"action":"focus_task","query":"..."}
{"action":"create_note","title":null,"text":"..."}
{"action":"edit_note","query":"...","title":null,"append":"...","prepend":null,"replace":null}
{"action":"open","section":"notes","project":null,"tag":null,"note":null}
{"action":"start_pomo"}
{"action":"stop"}
{"action":"delete_done"}
{"action":"digest"}
{"action":"reschedule","query":"...","target":"\u0437\u0430\u0432\u0442\u0440\u0430"}
{"action":"none"}

\u041F\u0440\u0438\u043C\u0435\u0440\u044B:
\xAB\u0437\u0430\u0432\u0442\u0440\u0430 \u0432 12.00 \u043D\u0443\u0436\u043D\u043E \u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B\xBB \u2192 {"action":"create_task","title":"\u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B","due":"2026-12-26T12:00","priority":null,"project":null}
\xAB\u0434\u043E\u0431\u0430\u0432\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u043A\u0443\u043F\u0438\u0442\u044C \u043C\u043E\u043B\u043E\u043A\u043E \u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0414\u043E\u043C\xBB \u2192 {"action":"create_task","title":"\u043A\u0443\u043F\u0438\u0442\u044C \u043C\u043E\u043B\u043E\u043A\u043E","due":null,"priority":null,"project":"\u0414\u043E\u043C"}
\xAB\u043F\u043E\u043A\u0430\u0436\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438\xBB \u2192 {"action":"open","section":"settings","project":null,"tag":null,"note":null}
\xAB\u043E\u0442\u043A\u0440\u043E\u0439 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438\xBB \u2192 {"action":"open","section":"settings","project":null,"tag":null,"note":null}
\xAB\u043E\u0442\u043A\u0440\u043E\u0439 \u0437\u0430\u043C\u0435\u0442\u043A\u0438\xBB \u2192 {"action":"open","section":"notes","project":null,"tag":null,"note":null}
\xAB\u043F\u043E\u043A\u0430\u0436\u0438 \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443\xBB \u2192 {"action":"open","section":"analytics","project":null,"tag":null,"note":null}
\xAB\u043E\u0442\u043A\u0440\u043E\u0439 \u043F\u0440\u043E\u0435\u043A\u0442 \u0420\u0430\u0431\u043E\u0442\u0430\xBB \u2192 {"action":"open","section":null,"project":"\u0420\u0430\u0431\u043E\u0442\u0430","tag":null,"note":null}
\xAB\u0441\u043E\u0437\u0434\u0430\u0439 \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u0438\u0434\u0435\u044F \u0434\u043B\u044F \u0440\u0435\u043B\u0438\u0437\u0430\xBB \u2192 {"action":"create_note","title":null,"text":"\u0438\u0434\u0435\u044F \u0434\u043B\u044F \u0440\u0435\u043B\u0438\u0437\u0430"}
\xAB\u0434\u043E\u043F\u0438\u0448\u0438 \u0432 \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u0438\u0434\u0435\u044F \u0434\u043B\u044F \u0440\u0435\u043B\u0438\u0437\u0430: \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0451\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443\xBB \u2192 {"action":"edit_note","query":"\u0438\u0434\u0435\u044F \u0434\u043B\u044F \u0440\u0435\u043B\u0438\u0437\u0430","title":null,"append":"\u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0451\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443","prepend":null,"replace":null}
\xAB\u0432\u043A\u043B\u044E\u0447\u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 \u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B\xBB \u2192 {"action":"start_track","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B"}
\xAB\u0432\u043A\u043B\u044E\u0447\u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0443 \u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438\xBB \u2192 {"action":"start_track","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438"}
\xAB\u0432\u043A\u043B\u044E\u0447\u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433 \u043D\u0430 \u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438\xBB \u2192 {"action":"start_track","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438"}
\xAB\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433\xBB \u2192 {"action":"stop_track"}
\xAB\u0432\u043A\u043B\u044E\u0447\u0438 \u0444\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 \u043E\u0442\u0447\u0451\u0442\xBB \u2192 {"action":"focus_task","query":"\u043E\u0442\u0447\u0451\u0442"}
\xAB\u0432\u043A\u043B\u044E\u0447\u0438 \u0444\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0443 \u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438\xBB \u2192 {"action":"focus_task","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438"}
\xAB\u0432\u043A\u043B\u044E\u0447\u0438 \u0444\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0438 \u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438\xBB \u2192 {"action":"focus_task","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438"}
\xAB\u0444\u043E\u043A\u0443\u0441 \u043D\u0430 \u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438\xBB \u2192 {"action":"focus_task","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u043E\u0440\u0445\u0438\u0434\u0435\u0438"}
\xAB\u0437\u0430\u0432\u0435\u0440\u0448\u0438 \u0437\u0430\u0434\u0430\u0447\u0443 \u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B\xBB \u2192 {"action":"complete_task","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B"}
\xAB\u0447\u0442\u043E \u0443 \u043C\u0435\u043D\u044F \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F?\xBB \u2192 {"action":"digest"}
\xAB\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0438 \u0437\u0430\u0434\u0430\u0447\u0443 \u043E\u0442\u0447\u0451\u0442 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430\xBB \u2192 {"action":"reschedule","query":"\u043E\u0442\u0447\u0451\u0442","target":"\u0437\u0430\u0432\u0442\u0440\u0430"}
\xAB\u043E\u0442\u043B\u043E\u0436\u0438 \u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B \u043D\u0430 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0443\u044E \u043D\u0435\u0434\u0435\u043B\u044E\xBB \u2192 {"action":"reschedule","query":"\u043F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B","target":"\u0447\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E"}
\xAB\u043A\u0430\u043A \u0434\u0435\u043B\u0430\xBB \u2192 {"action":"none"}`;
}
async function nlu(text, rawCtx) {
  const now = /* @__PURE__ */ new Date();
  const ctx2 = {
    today: rawCtx?.today ?? now.toLocaleDateString("ru-RU"),
    dateTable: rawCtx?.dateTable ?? "",
    nowTime: rawCtx?.nowTime ?? now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
    projects: Array.isArray(rawCtx?.projects) ? rawCtx.projects : [],
    tasks: Array.isArray(rawCtx?.tasks) ? rawCtx.tasks : [],
    notes: Array.isArray(rawCtx?.notes) ? rawCtx.notes : [],
    currentSection: rawCtx?.currentSection ?? "",
    selectedTask: rawCtx?.selectedTask ?? null,
    selectedNote: rawCtx?.selectedNote ?? null,
    pomoTask: rawCtx?.pomoTask ?? null
  };
  const model = await pickModel();
  if (!model) return { action: "none" };
  const body = {
    model,
    stream: false,
    format: "json",
    messages: [
      { role: "system", content: systemPrompt(ctx2) },
      { role: "user", content: text }
    ],
    options: { temperature: 0, num_predict: 220, num_ctx: 2048 }
  };
  try {
    const raw = await chat(body);
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.action === "string") return parsed;
  } catch {
  }
  return { action: "none" };
}
var OLLAMA_BASE, PREFERRED_MODELS, MODEL_TTL_MS, FAIL_TTL_MS, cachedModel, failedAt;
var init_nlu = __esm({
  "src/nlu.ts"() {
    "use strict";
    init_desktop();
    OLLAMA_BASE = "http://127.0.0.1:11434";
    PREFERRED_MODELS = ["qwen2.5:3b", "qwen2.5:1.5b"];
    MODEL_TTL_MS = 5 * 6e4;
    FAIL_TTL_MS = 2e4;
    cachedModel = null;
    failedAt = 0;
  }
});

// src/store.tsx
function parseDueLoose(s) {
  if (!s) return null;
  const norm = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(s) ? s.replace(/\s+/, "T") : s;
  const t = new Date(norm).getTime();
  return Number.isNaN(t) ? null : t;
}
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}
function similarity(a, b) {
  const la = a.toLowerCase().trim();
  const lb = b.toLowerCase().trim();
  const maxLen = Math.max(la.length, lb.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(la, lb) / maxLen;
}
function wordsOf(s) {
  return s.toLowerCase().split(/[^a-zа-яё0-9]+/i).filter((w) => w.length >= 3);
}
function pickTask(tasks, query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const alive = tasks.filter((t) => !t.deletedAt && !t.archived);
  const exact = alive.find((t) => t.title.trim().toLowerCase() === q);
  if (exact) return exact;
  const starts = alive.find((t) => t.title.toLowerCase().startsWith(q));
  if (starts) return starts;
  const inc = alive.filter((t) => t.title.toLowerCase().includes(q));
  if (inc.length) return inc.find((t) => t.status !== "done") ?? inc[0];
  const rev = alive.find((t) => q.includes(t.title.trim().toLowerCase()));
  if (rev) return rev;
  const qw = wordsOf(q);
  if (qw.length > 0) {
    let best = null;
    for (const t of alive) {
      const tw = wordsOf(t.title);
      if (tw.length === 0) continue;
      let matched = 0;
      for (const qword of qw) {
        const bestSim = tw.reduce((acc, w) => Math.max(acc, similarity(qword, w)), 0);
        if (bestSim >= 0.7) matched++;
      }
      if (matched === qw.length) {
        const score = matched / qw.length;
        if (!best || score > best.score) best = { t, score };
      }
    }
    if (best) return best.t;
  }
  let bestWhole = null;
  for (const t of alive) {
    const s = similarity(t.title, q);
    if (!bestWhole || s > bestWhole.score) bestWhole = { t, score: s };
  }
  if (bestWhole && bestWhole.score >= 0.75) return bestWhole.t;
  return null;
}
function pickNote(notes, query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const alive = notes.filter((n) => !n.deletedAt);
  const exact = alive.find((n) => (n.title || "").trim().toLowerCase() === q);
  if (exact) return exact;
  const starts = alive.find((n) => (n.title || "").toLowerCase().startsWith(q));
  if (starts) return starts;
  const incTitle = alive.find((n) => (n.title || "").toLowerCase().includes(q));
  if (incTitle) return incTitle;
  const incContent = alive.find((n) => (n.content || "").toLowerCase().includes(q));
  if (incContent) return incContent;
  const qw = wordsOf(q);
  if (qw.length > 0) {
    let best = null;
    for (const n of alive) {
      const tw = wordsOf(`${n.title} ${n.content}`);
      let matched = 0;
      for (const qword of qw) {
        const bestSim = tw.reduce((acc, w) => Math.max(acc, similarity(qword, w)), 0);
        if (bestSim >= 0.7) matched++;
      }
      if (matched === qw.length) {
        const score = matched / qw.length;
        if (!best || score > best.score) best = { n, score };
      }
    }
    if (best) return best.n;
  }
  let bestWhole = null;
  for (const n of alive) {
    const s = similarity(n.title || "", q);
    if (!bestWhole || s > bestWhole.score) bestWhole = { n, score: s };
  }
  if (bestWhole && bestWhole.score >= 0.75) return bestWhole.n;
  return null;
}
function buildDateTable(now = /* @__PURE__ */ new Date()) {
  const wd = ["\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435", "\u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A", "\u0432\u0442\u043E\u0440\u043D\u0438\u043A", "\u0441\u0440\u0435\u0434\u0430", "\u0447\u0435\u0442\u0432\u0435\u0440\u0433", "\u043F\u044F\u0442\u043D\u0438\u0446\u0430", "\u0441\u0443\u0431\u0431\u043E\u0442\u0430"];
  const labels = ["\u0421\u0435\u0433\u043E\u0434\u043D\u044F", "\u0417\u0430\u0432\u0442\u0440\u0430", "\u041F\u043E\u0441\u043B\u0435\u0437\u0430\u0432\u0442\u0440\u0430"];
  return Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const iso = `${yyyy}-${mm}-${dd}`;
    const label = labels[i] ?? `\u0427\u0435\u0440\u0435\u0437 ${i} \u0434\u043D.`;
    return `${label}: ${dd}.${mm}.${yyyy} (${wd[d.getDay()]}), ISO ${iso}`;
  }).join("\n");
}
function joinNoteText(a, b) {
  const left = a.trimEnd();
  const right = b.trim();
  if (!left) return right;
  if (!right) return left;
  return `${left}
${right}`;
}
function sectionLabel(kind) {
  switch (kind) {
    case "today":
      return "\u0421\u0435\u0433\u043E\u0434\u043D\u044F";
    case "all":
      return "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438";
    case "upcoming":
      return "\u041F\u043B\u0430\u043D";
    case "archive":
      return "\u0410\u0440\u0445\u0438\u0432";
    case "analytics":
      return "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430";
    case "settings":
      return "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438";
    case "notes":
      return "\u0417\u0430\u043C\u0435\u0442\u043A\u0438";
    default:
      return "";
  }
}
function resolveMoveTarget(raw, now = Date.now()) {
  const t = raw.trim().toLowerCase().replace(/[.!?]+$/g, "").trim();
  if (!t) return null;
  if (/^(?:без срока|убери срок|удали срок|снять срок|без даты)$/.test(t)) return { clear: true };
  if (/^(?:сегодня|на сегодня)$/.test(t)) return { days: 0 };
  if (/^(?:завтра|на завтра)$/.test(t)) return { days: 1 };
  if (/^(?:послезавтра|на послезавтра)$/.test(t)) return { days: 2 };
  if (/^(?:через неделю|на следующую неделю|на неделю|на след\.? неделе?|следующая неделя)$/.test(t)) return { days: 7 };
  const p = parseTask("\u0437\u0430\u0434\u0430\u0447\u0430 " + t, now);
  if (p.due !== null) return { due: p.due, hasTime: p.hasTime };
  return null;
}
function recurrenceClone(task, now) {
  if (!task.recurrence || !task.due) return null;
  const nd = nextRecurrence(task.due, task.recurrence);
  if (nd == null) return null;
  const clone = {
    ...task,
    id: uid(),
    status: "todo",
    completedAt: null,
    createdAt: now,
    due: nd,
    planDate: task.planDate != null ? startOfDay(nd) : task.planDate ?? null,
    reminderAt: null,
    reminderRepeatMin: null,
    order: task.order - 0.5,
    trackedSec: 0,
    entries: [],
    rescheduleCount: 0,
    archived: false,
    subtasks: resetSubtasks(task.subtasks)
  };
  return { clone, nd };
}
function completeRecurring(task, next, now) {
  if (!task.recurrence || !task.due) return next;
  const res = recurrenceClone(task, now);
  if (!res) {
    return task.recurrence.until != null ? pushToast(next, "\u0421\u0435\u0440\u0438\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0439 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430", "info") : next;
  }
  return pushToast(
    { ...next, tasks: [res.clone, ...next.tasks] },
    `\u041F\u043E\u0432\u0442\u043E\u0440 \u0441\u043E\u0437\u0434\u0430\u043D \u2192 ${fmtDate(res.nd)}${task.hasTime ? " " + fmtTime(res.nd) : ""}`,
    "info"
  );
}
function closeTrackers(t, now = Date.now()) {
  let added = 0;
  let changed = false;
  const entries = t.entries.map((e) => {
    if (e.end) return e;
    changed = true;
    added += Math.max(1, Math.round((now - e.start) / 1e3));
    return { ...e, end: now };
  });
  return changed ? { ...t, trackedSec: t.trackedSec + added, entries } : t;
}
function pushToast(state, text, tone2 = "info", undo2 = false) {
  const t = { id: uid(), text, tone: tone2, undo: undo2 };
  return { ...state, toasts: [...state.toasts.slice(-3), t] };
}
function phaseDur(p, s) {
  return (p === "focus" ? s.focusMin : p === "break" ? s.breakMin : s.longBreakMin) * 60;
}
function completePomo(state) {
  const now = Date.now();
  const s = state.settings;
  let next = { ...state };
  if (state.pomo.phase === "focus") {
    const task = state.tasks.find((t) => t.id === state.pomo.taskId);
    const session = {
      id: uid(),
      taskId: task?.id ?? null,
      taskTitle: task?.title ?? "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u0444\u043E\u043A\u0443\u0441",
      start: now - s.focusMin * 6e4,
      minutes: s.focusMin,
      kind: "focus"
    };
    const cycle = state.pomo.cycle + 1;
    const nextPhase = cycle % s.cyclesBeforeLong === 0 ? "long" : "break";
    next = {
      ...next,
      sessions: [...next.sessions, session],
      tasks: task ? next.tasks.map((t) => t.id === task.id ? { ...t, trackedSec: t.trackedSec + s.focusMin * 60 } : t) : next.tasks,
      pomo: { ...next.pomo, phase: nextPhase, cycle, running: true, endsAt: now + phaseDur(nextPhase, s) * 1e3, remaining: phaseDur(nextPhase, s) }
    };
    next = pushToast(next, `\u0424\u043E\u043A\u0443\u0441 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D \xB7 ${nextPhase === "long" ? "\u0434\u043B\u0438\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0440\u044B\u0432" : "\u043F\u0435\u0440\u0435\u0440\u044B\u0432"} ${nextPhase === "long" ? s.longBreakMin : s.breakMin} \u043C\u0438\u043D`, "ok");
  } else {
    next = {
      ...next,
      pomo: { ...next.pomo, phase: "focus", running: true, endsAt: now + s.focusMin * 6e4, remaining: s.focusMin * 60 }
    };
    next = pushToast(next, "\u041F\u0435\u0440\u0435\u0440\u044B\u0432 \u043E\u043A\u043E\u043D\u0447\u0435\u043D \u2014 \u043D\u043E\u0432\u044B\u0439 \u0444\u043E\u043A\u0443\u0441 " + s.focusMin + " \u043C\u0438\u043D", "info");
  }
  return next;
}
function reducer(state, a) {
  switch (a.type) {
    case "task/add":
      return { ...state, tasks: [a.task, ...state.tasks] };
    case "task/update":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          let nextT = { ...t, ...a.patch };
          if (a.patch.due === null) {
            nextT = { ...t, ...a.patch, hasTime: false, reminderMin: null, reminderAt: null, reminderRepeatMin: null };
          }
          if (a.patch.due != null && t.due != null && a.patch.due > t.due) {
            nextT = { ...nextT, rescheduleCount: (t.rescheduleCount ?? 0) + 1 };
          }
          if (a.patch.status === "done" || a.patch.archived || a.patch.deletedAt) nextT = closeTrackers(nextT);
          return nextT;
        })
      };
    case "task/toggle": {
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task) return state;
      const toDone = task.status !== "done";
      const now = Date.now();
      let next = {
        ...state,
        tasks: state.tasks.map(
          (t) => t.id === a.id ? closeTrackers({ ...t, status: toDone ? "done" : "todo", completedAt: toDone ? now : null }, now) : t
        )
      };
      if (toDone) next = completeRecurring(task, next, now);
      return next;
    }
    case "task/status": {
      const now = Date.now();
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task) return state;
      const toDone = a.status === "done" && task.status !== "done";
      let next = {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          let nextT = { ...t, status: a.status, completedAt: a.status === "done" ? t.completedAt ?? now : null };
          if (a.status === "done") nextT = closeTrackers(nextT, now);
          return nextT;
        })
      };
      if (toDone) next = completeRecurring(task, next, now);
      return next;
    }
    case "task/skip": {
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task || !task.recurrence || !task.due) return state;
      const nd = nextRecurrence(task.due, task.recurrence);
      if (nd == null) {
        return pushToast({ ...state, tasks: state.tasks.map((t) => t.id === task.id ? { ...t, recurrence: { ...task.recurrence, paused: true } } : t) }, "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u044F \u043D\u0435\u0442 \u2014 \u0441\u0435\u0440\u0438\u044F \u043F\u043E\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u0430 \u043D\u0430 \u043F\u0430\u0443\u0437\u0443", "warn");
      }
      return pushToast(
        {
          ...state,
          tasks: state.tasks.map((t) => t.id === task.id ? { ...t, due: nd, planDate: t.planDate != null ? startOfDay(nd) : t.planDate ?? null, reminderAt: null, completedAt: null } : t)
        },
        `\u041F\u043E\u0432\u0442\u043E\u0440 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D \u2192 ${fmtDate(nd)}${task.hasTime ? " " + fmtTime(nd) : ""}`,
        "ok"
      );
    }
    case "task/snooze": {
      const task = state.tasks.find((t) => t.id === a.id);
      if (!task) return state;
      const at = Date.now() + Math.max(1, a.minutes) * 6e4;
      return pushToast(
        { ...state, tasks: state.tasks.map((t) => t.id === task.id ? { ...t, reminderAt: at, reminderMin: null } : t) },
        `\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u043E\u0442\u043B\u043E\u0436\u0435\u043D\u043E \u043D\u0430 ${a.minutes} \u043C\u0438\u043D: ${task.title} \xB7 \u0432 ${fmtTime(at)}`,
        "info"
      );
    }
    case "task/delete": {
      const now = Date.now();
      const next = { ...state, tasks: state.tasks.map((t) => a.ids.includes(t.id) ? closeTrackers({ ...t, deletedAt: now }, now) : t), lastDeleted: a.ids, selectedTaskId: a.ids.includes(state.selectedTaskId ?? "") ? null : state.selectedTaskId };
      return pushToast(next, a.ids.length === 1 ? "\u0417\u0430\u0434\u0430\u0447\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0430" : `\u0423\u0434\u0430\u043B\u0435\u043D\u043E \u0437\u0430\u0434\u0430\u0447: ${a.ids.length}`, "danger", true);
    }
    case "task/restore":
      return pushToast({ ...state, tasks: state.tasks.map((t) => a.ids.includes(t.id) ? { ...t, deletedAt: null } : t), lastDeleted: [] }, "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E", "ok");
    case "task/purge":
      return pushToast({ ...state, tasks: state.tasks.filter((t) => !t.deletedAt) }, "\u041A\u043E\u0440\u0437\u0438\u043D\u0430 \u043E\u0447\u0438\u0449\u0435\u043D\u0430", "warn");
    case "task/archive": {
      const now = Date.now();
      return pushToast({ ...state, tasks: state.tasks.map((t) => t.id === a.id ? a.archived ? closeTrackers({ ...t, archived: true }, now) : { ...t, archived: false } : t), selectedTaskId: a.archived ? null : state.selectedTaskId }, a.archived ? "\u0417\u0430\u0434\u0430\u0447\u0430 \u0432 \u0430\u0440\u0445\u0438\u0432\u0435" : "\u0412\u043E\u0437\u0432\u0440\u0430\u0449\u0435\u043D\u043E \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430", "info");
    }
    case "task/reorder": {
      const sorted = state.tasks.filter((t) => !t.deletedAt && !t.archived).sort((x, y) => x.order - y.order);
      const from = sorted.findIndex((t) => t.id === a.dragId);
      const to = sorted.findIndex((t) => t.id === a.overId);
      if (from < 0 || to < 0 || from === to) return state;
      const arr = [...sorted];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      const orderMap = new Map(arr.map((t, i) => [t.id, i]));
      return { ...state, sort: "manual", tasks: state.tasks.map((t) => orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id) } : t) };
    }
    case "track/toggle": {
      const now = Date.now();
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          const open = t.entries.find((e) => !e.end);
          if (open) {
            const add = Math.max(1, Math.round((now - open.start) / 1e3));
            return { ...t, trackedSec: t.trackedSec + add, entries: t.entries.map((e) => e.id === open.id ? { ...e, end: now } : e) };
          }
          return { ...t, status: t.status === "todo" ? "progress" : t.status, entries: [...t.entries, { id: uid(), start: now, end: null }] };
        })
      };
    }
    case "track/stopAll": {
      const now = Date.now();
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          const open = t.entries.find((e) => !e.end);
          if (!open) return t;
          return { ...t, trackedSec: t.trackedSec + Math.max(1, Math.round((now - open.start) / 1e3)), entries: t.entries.map((e) => e.id === open.id ? { ...e, end: now } : e) };
        })
      };
    }
    case "track/closeAt":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          const open = t.entries.find((e) => !e.end);
          if (!open) return t;
          const end = Math.max(open.start + 1e3, a.at);
          const add = Math.max(1, Math.round((end - open.start) / 1e3));
          return {
            ...t,
            trackedSec: t.trackedSec + add,
            entries: t.entries.map((e) => e.id === open.id ? { ...e, end } : e)
          };
        })
      };
    case "track/addEntry": {
      const dur = Math.max(1, Math.round((a.end - a.start) / 1e3));
      return {
        ...state,
        tasks: state.tasks.map(
          (t) => t.id === a.id ? { ...t, trackedSec: t.trackedSec + dur, entries: [...t.entries, { id: uid(), start: a.start, end: a.end }] } : t
        )
      };
    }
    case "track/updateEntry":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          const old = t.entries.find((e) => e.id === a.entryId);
          if (!old) return t;
          const oldDur = old.end ? Math.max(1, Math.round((old.end - old.start) / 1e3)) : 0;
          const newDur = Math.max(1, Math.round((a.end - a.start) / 1e3));
          return {
            ...t,
            trackedSec: Math.max(0, t.trackedSec + newDur - oldDur),
            entries: t.entries.map((e) => e.id === a.entryId ? { ...e, start: a.start, end: a.end } : e)
          };
        })
      };
    case "track/deleteEntry":
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== a.id) return t;
          const old = t.entries.find((e) => e.id === a.entryId);
          if (!old) return t;
          const dur = old.end ? Math.max(1, Math.round((old.end - old.start) / 1e3)) : 0;
          return {
            ...t,
            trackedSec: Math.max(0, t.trackedSec - dur),
            entries: t.entries.filter((e) => e.id !== a.entryId)
          };
        })
      };
    case "track/setTotal":
      return {
        ...state,
        tasks: state.tasks.map((t) => t.id === a.id ? { ...t, trackedSec: Math.max(0, Math.round(a.seconds)) } : t)
      };
    case "project/add":
      return { ...state, projects: [...state.projects, a.project] };
    case "project/delete":
      return pushToast({
        ...state,
        projects: state.projects.filter((p) => p.id !== a.id),
        tasks: state.tasks.map((t) => t.projectId === a.id ? { ...t, projectId: null } : t),
        section: state.section.kind === "project" && state.section.id === a.id ? { kind: "all" } : state.section
      }, "\u041F\u0440\u043E\u0435\u043A\u0442 \u0443\u0434\u0430\u043B\u0451\u043D, \u0437\u0430\u0434\u0430\u0447\u0438 \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u044B \u0432\u043E \xAB\u0412\u0441\u0435\xBB", "warn");
    case "note/add":
      return { ...state, notes: [a.note, ...state.notes] };
    case "note/update":
      return {
        ...state,
        notes: state.notes.map((n) => n.id === a.id ? { ...n, ...a.patch, updatedAt: Date.now() } : n)
      };
    case "note/delete": {
      const now = Date.now();
      const note = state.notes.find((n) => n.id === a.id);
      return pushToast(
        {
          ...state,
          notes: state.notes.map((n) => n.id === a.id ? { ...n, deletedAt: now } : n),
          selectedNoteId: state.selectedNoteId === a.id ? null : state.selectedNoteId
        },
        note?.title ? `\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \xAB${note.title.slice(0, 40)}\xBB \u0443\u0434\u0430\u043B\u0435\u043D\u0430` : "\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0430",
        "danger",
        true
      );
    }
    case "note/restore":
      return pushToast(
        { ...state, notes: state.notes.map((n) => n.id === a.id ? { ...n, deletedAt: null } : n) },
        "\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430",
        "ok"
      );
    case "note/purge":
      return pushToast(
        { ...state, notes: state.notes.filter((n) => !n.deletedAt) },
        "\u041A\u043E\u0440\u0437\u0438\u043D\u0430 \u0437\u0430\u043C\u0435\u0442\u043E\u043A \u043E\u0447\u0438\u0449\u0435\u043D\u0430",
        "warn"
      );
    case "note/togglePin":
      return {
        ...state,
        notes: state.notes.map((n) => n.id === a.id ? { ...n, pinned: !n.pinned } : n)
      };
    case "ui":
      return { ...state, ...a.patch };
    case "settings": {
      const settings = { ...state.settings, ...a.patch };
      let pomo = state.pomo;
      if (!pomo.running && (a.patch.focusMin || a.patch.breakMin || a.patch.longBreakMin)) {
        pomo = { ...pomo, remaining: phaseDur(pomo.phase, settings) };
      }
      let backups = state.backups;
      if (a.patch.backupKeep !== void 0) {
        const keep = Math.min(200, Math.max(1, Math.round(Number(a.patch.backupKeep)) || 20));
        settings.backupKeep = keep;
        backups = state.backups.slice(0, keep);
        try {
          const raw = JSON.parse(storage.getItem("fokus-backups") || "[]");
          if (Array.isArray(raw)) storage.setItem("fokus-backups", JSON.stringify(raw.slice(0, keep)));
        } catch {
        }
      }
      return { ...state, settings, pomo, backups };
    }
    case "pomo": {
      const p = state.pomo;
      const s = state.settings;
      const now = Date.now();
      switch (a.op) {
        case "start":
          return { ...state, focusMode: state.focusMode, pomo: { ...p, running: true, endsAt: now + p.remaining * 1e3 } };
        case "pause":
          return { ...state, pomo: { ...p, running: false, remaining: p.endsAt ? Math.max(0, Math.ceil((p.endsAt - now) / 1e3)) : p.remaining, endsAt: null } };
        case "reset":
          return { ...state, pomo: { ...p, phase: "focus", running: false, endsAt: null, remaining: s.focusMin * 60 } };
        case "skip": {
          const np = p.phase === "focus" ? "break" : "focus";
          return { ...state, pomo: { ...p, phase: np, running: false, endsAt: null, remaining: phaseDur(np, s) } };
        }
        case "tick": {
          if (!p.running || !p.endsAt) return state;
          if (now >= p.endsAt) return completePomo(state);
          return { ...state, pomo: { ...p, remaining: Math.ceil((p.endsAt - now) / 1e3) } };
        }
      }
      return state;
    }
    case "pomo/task":
      return { ...state, pomo: { ...state.pomo, taskId: a.taskId } };
    case "toast/push":
      return { ...state, toasts: [...state.toasts.slice(-3), a.toast] };
    case "toast/dismiss":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== a.id) };
    case "unlock":
      return { ...state, unlocked: { ...state.unlocked, [a.id]: a.at } };
    case "import": {
      const existing = new Set(state.projects.map((p) => p.id));
      const newProjects = a.projects.filter((p) => !existing.has(p.id));
      const taskIds = new Set(state.tasks.map((t) => t.id));
      const newTasks = a.tasks.filter((t) => !taskIds.has(t.id));
      const skipped = a.tasks.length - newTasks.length;
      return pushToast({ ...state, projects: [...state.projects, ...newProjects], tasks: [...newTasks, ...state.tasks] }, `\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043E \u0437\u0430\u0434\u0430\u0447: ${newTasks.length}${skipped ? `, \u0443\u0436\u0435 \u0431\u044B\u043B\u0438: ${skipped}` : ""}`, "ok");
    }
    case "backup/add":
      return { ...state, backups: [a.meta, ...state.backups].slice(0, Math.max(1, state.settings.backupKeep || 1)) };
    case "clear":
      return pushToast({ ...state, tasks: [], sessions: [], unlocked: {}, selection: [], selectedTaskId: null }, "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0443\u0434\u0430\u043B\u0435\u043D\u044B. Ctrl+Z \u2014 \u0432\u0435\u0440\u043D\u0443\u0442\u044C", "warn");
    case "demo/load": {
      const seed = buildSeed();
      const have = new Set(state.projects.map((p) => p.id));
      return pushToast({ ...state, tasks: [...state.tasks.filter((t) => !t.demo), ...seed.tasks], sessions: [...state.sessions.filter((x) => !x.demo), ...seed.sessions], projects: [...state.projects, ...seed.projects.filter((p) => !have.has(p.id))] }, "\u041F\u0440\u0438\u043C\u0435\u0440\u044B \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u044B", "ok");
    }
    case "demo/remove":
      return pushToast({ ...state, tasks: state.tasks.filter((t) => !t.demo), sessions: state.sessions.filter((x) => !x.demo), unlocked: {}, selectedTaskId: null }, "\u041F\u0440\u0438\u043C\u0435\u0440\u044B \u0443\u0431\u0440\u0430\u043D\u044B, \u0432\u0430\u0448\u0438 \u0437\u0430\u0434\u0430\u0447\u0438 \u043E\u0441\u0442\u0430\u043B\u0438\u0441\u044C", "ok");
    case "data/restore":
      return pushToast({ ...state, tasks: a.tasks, projects: a.projects, sessions: a.sessions ?? state.sessions, notes: a.notes ?? state.notes, selection: [], selectedTaskId: null, section: { kind: "all" } }, "\u041A\u043E\u043F\u0438\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430. Ctrl+Z \u2014 \u0432\u0435\u0440\u043D\u0443\u0442\u044C \u043A\u0430\u043A \u0431\u044B\u043B\u043E", "ok");
    case "tasks/move": {
      const day = a.days === null ? null : addDays(Date.now(), a.days);
      return pushToast({ ...state, selection: [], tasks: state.tasks.map((t) => {
        if (!a.ids.includes(t.id)) return t;
        if (day === null) {
          return t.due === null && t.reminderAt == null && t.reminderRepeatMin == null ? t : { ...t, due: null, hasTime: false, reminderMin: null, reminderAt: null, reminderRepeatMin: null };
        }
        const old = t.due && t.hasTime ? new Date(t.due) : null;
        const due = atTime(day, old?.getHours() ?? 18, old?.getMinutes() ?? 0);
        const nextT = { ...t, due };
        if (t.planDate != null) {
          const prevPlan = startOfDay(t.planDate);
          const nextPlan = startOfDay(day);
          nextT.planDate = nextPlan;
          if (nextPlan > prevPlan) nextT.rescheduleCount = (t.rescheduleCount ?? 0) + 1;
        } else if (t.due !== null && due > t.due) {
          nextT.rescheduleCount = (t.rescheduleCount ?? 0) + 1;
        }
        return nextT;
      }) }, a.days === null ? "\u0421\u0440\u043E\u043A \u0441\u043D\u044F\u0442" : `\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u043E ${a.days === 0 ? "\u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F" : a.days === 1 ? "\u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430" : "\u043D\u0430 \u043D\u0435\u0434\u0435\u043B\u044E \u0432\u043F\u0435\u0440\u0451\u0434"}`, "ok");
    }
    case "tasks/patch": {
      const now = Date.now();
      const alive = new Set(state.tasks.map((t) => t.id));
      return {
        ...state,
        selection: state.selection.filter((id) => alive.has(id)),
        tasks: state.tasks.map((t) => {
          if (!a.ids.includes(t.id)) return t;
          let nextT = { ...t, ...a.patch };
          if (a.patch.due != null && t.due != null && a.patch.due > t.due) {
            nextT = { ...nextT, rescheduleCount: (t.rescheduleCount ?? 0) + 1 };
          }
          if (a.patch.status === "done" || a.patch.archived || a.patch.deletedAt) nextT = closeTrackers(nextT, now);
          return nextT;
        })
      };
    }
    case "tasks/done": {
      const next = a.ids.reduce((acc, id) => acc.tasks.find((t) => t.id === id)?.status !== "done" ? reducer(acc, { type: "task/toggle", id }) : acc, state);
      return { ...next, selection: [] };
    }
    case "tasks/status": {
      const next = a.ids.reduce((acc, id) => acc.tasks.some((t) => t.id === id) ? reducer(acc, { type: "task/status", id, status: a.status }) : acc, state);
      return next;
    }
    case "tasks/tags": {
      const add = a.add?.trim().replace(/^#/, "").toLowerCase();
      const remove = a.remove?.trim().replace(/^#/, "").toLowerCase();
      return {
        ...pushToast(state, add ? `\u0422\u0435\u0433 #${add} \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D` : remove ? `\u0422\u0435\u0433 #${remove} \u0441\u043D\u044F\u0442` : "\u0422\u0435\u0433\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u044B", "ok"),
        tasks: state.tasks.map((t) => {
          if (!a.ids.includes(t.id)) return t;
          let tags = t.tags;
          if (add && !tags.includes(add)) tags = [...tags, add];
          if (remove) tags = tags.filter((x) => x !== remove);
          return { ...t, tags };
        })
      };
    }
    case "task/plan": {
      const planDate = a.planDate === null ? null : startOfDay(a.planDate);
      return pushToast(
        {
          ...state,
          tasks: state.tasks.map((t) => a.ids.includes(t.id) ? { ...t, planDate } : t)
        },
        planDate === null ? "\u0423\u0431\u0440\u0430\u043D\u043E \u0438\u0437 \u043F\u043B\u0430\u043D\u0430 \u0434\u043D\u044F" : `\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u043D\u0430 ${fmtDate(planDate)}`,
        "ok"
      );
    }
    case "project/move": {
      const ordered = state.projects.slice().sort((x, y) => (x.order ?? 1e12) - (y.order ?? 1e12));
      const idx = ordered.findIndex((p) => p.id === a.id);
      const swap = idx + a.dir;
      if (idx < 0 || swap < 0 || swap >= ordered.length) return state;
      [ordered[idx], ordered[swap]] = [ordered[swap], ordered[idx]];
      const orderMap = new Map(ordered.map((p, i) => [p.id, i]));
      return { ...state, projects: state.projects.map((p) => ({ ...p, order: orderMap.get(p.id) ?? p.order ?? 0 })) };
    }
    case "savedFilter/add": {
      const sameName = state.savedFilters.filter((f) => f.name.toLowerCase() !== a.filter.name.toLowerCase());
      return pushToast({ ...state, savedFilters: [a.filter, ...sameName].slice(0, 30) }, `\u0424\u0438\u043B\u044C\u0442\u0440 \xAB${a.filter.name}\xBB \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D`, "ok");
    }
    case "savedFilter/delete":
      return { ...state, savedFilters: state.savedFilters.filter((f) => f.id !== a.id) };
    case "project/update":
      return { ...state, projects: state.projects.map((p) => p.id === a.id ? { ...p, ...a.patch } : p) };
    case "tag/rename": {
      const tasks = state.tasks.map((t) => {
        if (!t.tags.includes(a.from)) return t;
        const tags = t.tags.flatMap((x) => x === a.from ? a.to ? [a.to] : [] : [x]);
        return { ...t, tags: [...new Set(tags)] };
      });
      const onTag = state.section.kind === "tag" && state.section.name === a.from;
      return { ...state, tasks, section: onTag ? a.to ? { kind: "tag", name: a.to } : { kind: "all" } : state.section };
    }
    case "select":
      return { ...state, selection: state.selection.includes(a.id) ? state.selection.filter((x) => x !== a.id) : [...state.selection, a.id] };
    default:
      return state;
  }
}
function rootReducer(state, a) {
  if (a.type === "undo") return state.history.length ? pushToast(undo(state), "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043E\u0442\u043C\u0435\u043D\u0435\u043D\u043E", "info") : pushToast(state, "\u041E\u0442\u043C\u0435\u043D\u044F\u0442\u044C \u043D\u0435\u0447\u0435\u0433\u043E", "info");
  let next = reducer(state, a);
  if (a.type === "ui" && (a.patch.section || a.patch.view)) next = { ...next, selection: [] };
  if (a.type === "ui" && a.patch.section && a.patch.statusFilter === void 0) next = { ...next, statusFilter: null };
  if (!UNDOABLE.has(a.type)) return next;
  return record(state, next, a.type === "task/update" ? `edit:${a.id}:${Object.keys(a.patch).join()}` : a.type);
}
function freshState() {
  return {
    tasks: [],
    projects: [],
    notes: [],
    sessions: [],
    backups: [],
    unlocked: {},
    settings: DEFAULT_SETTINGS,
    pomo: { phase: "focus", running: false, endsAt: null, remaining: DEFAULT_SETTINGS.focusMin * 60, taskId: null, cycle: 0 },
    focusMode: false,
    section: { kind: "today" },
    view: "list",
    search: "",
    sort: "smart",
    statusFilter: null,
    showDone: true,
    priorityFilter: null,
    projectFilter: null,
    tagFilter: null,
    overdueOnly: false,
    noDateOnly: false,
    savedFilters: [],
    selectedTaskId: null,
    selectedNoteId: null,
    capture: null,
    paletteOpen: false,
    paletteMode: "all",
    voiceOpen: false,
    sidebarOpen: false,
    toasts: [],
    lastDeleted: [],
    lastVoiceText: "",
    selection: [],
    history: [],
    saveError: false,
    editor: null,
    folder: { status: "none", name: "", savedAt: null }
  };
}
function restorePomo(state) {
  try {
    const p = JSON.parse(storage.getItem(POMO_KEY) || "null");
    if (!p) return state;
    if (!p.running || !p.endsAt) return { ...state, pomo: p };
    if (p.endsAt > Date.now()) return { ...state, pomo: { ...p, remaining: Math.ceil((p.endsAt - Date.now()) / 1e3) } };
    const done = completePomo({ ...state, pomo: p });
    const sessions = done.sessions.length > state.sessions.length ? [...state.sessions, { ...done.sessions[done.sessions.length - 1], start: p.endsAt - state.settings.focusMin * 6e4 }] : state.sessions;
    return { ...done, sessions, pomo: { ...done.pomo, running: false, endsAt: null } };
  } catch {
    return state;
  }
}
function loadState() {
  const base = freshState();
  const current = storage.getItem(LS_KEY);
  const raw = current ?? storage.getItem("fokus-state-v1");
  if (raw) {
    try {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.tasks) && Array.isArray(saved.projects)) {
        return restorePomo({
          ...base,
          tasks: saved.tasks.map(normalizeTask),
          projects: saved.projects.map(normalizeProject),
          notes: Array.isArray(saved.notes) ? saved.notes : [],
          sessions: saved.sessions ?? [],
          backups: saved.backups ?? [],
          unlocked: saved.unlocked ?? {},
          savedFilters: Array.isArray(saved.savedFilters) ? saved.savedFilters : [],
          settings: { ...DEFAULT_SETTINGS, ...saved.settings ?? {}, ...current ? {} : { theme: "light", accent: "blue" } },
          view: saved.view ?? "list",
          sort: saved.sort ?? "smart"
        });
      }
      throw new Error("\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u0444\u043E\u0440\u043C\u0430\u0442");
    } catch {
      try {
        storage.setItem("fokus-corrupt-" + Date.now(), raw);
      } catch {
      }
      return pushToast({ ...base, projects: SEED_PROJECTS.map((p, i) => ({ ...p, order: i })) }, "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438. \u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u0438\u0445 \u0438\u0437 \u043A\u043E\u043F\u0438\u0438 \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445", "danger");
    }
  }
  return { ...base, projects: SEED_PROJECTS.map((p, i) => ({ ...p, order: i })) };
}
function persist(state) {
  try {
    const { tasks, projects, notes, sessions, backups, unlocked, settings, view, sort, savedFilters } = state;
    storage.setItem(LS_KEY, JSON.stringify({ tasks, projects, notes, sessions, backups, unlocked, settings, view, sort, savedFilters }));
    storage.setItem(POMO_KEY, JSON.stringify(state.pomo));
    return storageAvailable();
  } catch {
    return false;
  }
}
function StoreProvider({ children }) {
  const [state, dispatch] = (0, import_react.useReducer)(rootReducer, void 0, loadState);
  const ref = (0, import_react.useRef)(state);
  ref.current = state;
  const notified = (0, import_react.useRef)(/* @__PURE__ */ new Set());
  const achInit = (0, import_react.useRef)(false);
  const api = (0, import_react.useMemo)(() => {
    const toast = (text, tone2 = "info", undo2 = false) => dispatch({ type: "toast/push", toast: { id: uid(), text, tone: tone2, undo: undo2 } });
    const addTask = (input) => {
      const minOrder = Math.min(0, ...ref.current.tasks.map((t) => t.order));
      const task = {
        id: uid(),
        notes: "",
        status: "todo",
        priority: 4,
        projectId: null,
        tags: [],
        due: null,
        hasTime: false,
        reminderMin: null,
        reminderAt: null,
        reminderRepeatMin: null,
        recurrence: null,
        estimateMin: null,
        planDate: null,
        startDate: null,
        subtasks: [],
        createdAt: Date.now(),
        completedAt: null,
        archived: false,
        deletedAt: null,
        order: minOrder - 1,
        trackedSec: 0,
        entries: [],
        rescheduleCount: 0,
        ...input
      };
      dispatch({ type: "task/add", task });
      const start = startOfDay(Date.now());
      if (task.status !== "done" && (task.planDate != null && task.planDate < start + DAY || task.due !== null && task.due >= start && task.due < start + DAY)) {
        const n = ref.current.tasks.filter(
          (t) => !t.deletedAt && !t.archived && t.status !== "done" && (t.planDate != null && t.planDate >= start && t.planDate < start + DAY || t.due !== null && t.due >= start && t.due < start + DAY)
        ).length + 1;
        if (n >= 5) toast(`\u042D\u0442\u043E \u0443\u0436\u0435 ${n}-\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u2014 \u043C\u043E\u0436\u0435\u0442, \u0445\u0432\u0430\u0442\u0438\u0442?`, "info");
      }
      return task;
    };
    const ensureProject = (name) => {
      const clean = name.trim();
      if (!clean) return null;
      const found = ref.current.projects.find((pr2) => pr2.name.toLowerCase() === clean.toLowerCase());
      if (found) return found.id;
      const pr = { id: uid(), name: clean[0].toUpperCase() + clean.slice(1), color: PROJECT_COLORS[ref.current.projects.length % PROJECT_COLORS.length], icon: "folder" };
      dispatch({ type: "project/add", project: pr });
      return pr.id;
    };
    const addParsed = (p) => {
      const projectId = p.project ? ensureProject(p.project) : null;
      const sec = ref.current.section;
      const planDate = !p.due && sec.kind === "today" ? startOfDay(Date.now()) : null;
      return addTask({
        title: p.title || "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430",
        due: p.due ?? null,
        hasTime: p.due ? p.hasTime : false,
        priority: p.priority,
        tags: p.tags,
        projectId: projectId ?? (sec.kind === "project" ? sec.id : null),
        recurrence: p.recurrence,
        estimateMin: p.estimateMin,
        planDate,
        reminderMin: p.due && p.hasTime ? 0 : null
      });
    };
    const addNote = (input) => {
      const now = Date.now();
      const content = input.content ?? "";
      const firstLine = content.split("\n").find((l) => l.trim())?.trim() ?? "";
      const note = {
        id: uid(),
        title: input.title ?? (firstLine.slice(0, 60) || "\u0417\u0430\u043C\u0435\u0442\u043A\u0430"),
        content,
        createdAt: now,
        updatedAt: now,
        projectId: input.projectId ?? (ref.current.section.kind === "project" ? ref.current.section.id : null),
        context: input.context ?? null,
        tags: input.tags ?? [],
        pinned: false,
        deletedAt: null
      };
      dispatch({ type: "note/add", note });
      return note;
    };
    const toggleTask = (id) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (t && t.status !== "done") playDone();
      else playClick();
      dispatch({ type: "task/toggle", id });
    };
    const setStatus = (id, s) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (s === "done" && t && t.status !== "done") playDone();
      dispatch({ type: "task/status", id, status: s });
    };
    const deleteTasks = (ids) => dispatch({ type: "task/delete", ids });
    const captureFromText = (text) => {
      const clean = String(text ?? "").replace(/\s+/g, " ").trim();
      if (!clean) {
        toast("\u0411\u0443\u0444\u0435\u0440 \u043E\u0431\u043C\u0435\u043D\u0430 \u043F\u0443\u0441\u0442 \u0438\u043B\u0438 \u0432 \u043D\u0451\u043C \u043D\u0435\u0442 \u0442\u0435\u043A\u0441\u0442\u0430", "info");
        return;
      }
      const p = parseTask(clean);
      const sec = ref.current.section;
      const projectId = p.project ? ensureProject(p.project) ?? (sec.kind === "project" ? sec.id : null) : sec.kind === "project" ? sec.id : null;
      const title = (p.title || clean).slice(0, 300);
      const capture = {
        title,
        due: p.due,
        hasTime: p.due ? p.hasTime : false,
        priority: p.priority,
        tags: p.tags,
        projectId,
        recurrence: p.recurrence,
        estimateMin: p.estimateMin,
        reminderMin: p.due && p.hasTime ? 0 : null,
        reminderAt: null,
        reminderRepeatMin: null,
        planDate: !p.due && sec.kind === "today" ? startOfDay(Date.now()) : null,
        status: "todo"
      };
      dispatch({
        type: "ui",
        patch: { capture, selectedTaskId: "new", voiceOpen: false, paletteOpen: false, focusMode: false, editor: null, sidebarOpen: false }
      });
      toast(`\u0418\u0437 \u0431\u0443\u0444\u0435\u0440\u0430: ${title}`, "info");
    };
    const handleNotificationAction = (action, taskId) => {
      if (!taskId) return;
      const t = ref.current.tasks.find((x) => x.id === taskId);
      if (!t || t.deletedAt) {
        toast("\u0417\u0430\u0434\u0430\u0447\u0430 \u0438\u0437 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", "warn");
        return;
      }
      if (action === "done") {
        if (t.status !== "done") setStatus(t.id, "done");
        else toast("\u0417\u0430\u0434\u0430\u0447\u0430 \u0443\u0436\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430", "info");
        return;
      }
      if (action === "snooze15") {
        if (t.status === "done") {
          toast("\u0417\u0430\u0434\u0430\u0447\u0430 \u0443\u0436\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430", "info");
          return;
        }
        dispatch({ type: "task/snooze", id: t.id, minutes: 15 });
        return;
      }
      if (action === "tomorrow") {
        dispatch({ type: "tasks/move", ids: [t.id], days: 1 });
        return;
      }
      if (action === "tap") {
        dispatch({ type: "ui", patch: { selectedTaskId: t.id, paletteOpen: false, voiceOpen: false, focusMode: false, editor: null, capture: null } });
      }
    };
    const navigate = (s) => dispatch({
      type: "ui",
      patch: {
        section: s,
        search: "",
        sidebarOpen: false,
        paletteOpen: false,
        statusFilter: null,
        priorityFilter: null,
        projectFilter: null,
        tagFilter: null,
        overdueOnly: false,
        noDateOnly: false
      }
    });
    const setView = (v) => dispatch({ type: "ui", patch: { view: v } });
    const rescheduleTask = (t, target) => {
      if ("clear" in target) {
        dispatch({ type: "task/update", id: t.id, patch: { due: null, hasTime: false, reminderMin: null } });
        toast(`\u0421\u0440\u043E\u043A \u0441\u043D\u044F\u0442: ${t.title}`, "ok");
        return;
      }
      if ("days" in target) {
        const old = t.due && t.hasTime ? new Date(t.due) : null;
        const due = atTime(addDays(Date.now(), target.days), old?.getHours() ?? 18, old?.getMinutes() ?? 0);
        dispatch({ type: "task/update", id: t.id, patch: { due, hasTime: !!old } });
        toast(`\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u043E: ${t.title} \u2192 ${fmtDate(due)}${old ? " " + fmtTime(due) : ""}`, "ok");
        return;
      }
      dispatch({ type: "task/update", id: t.id, patch: { due: target.due, hasTime: target.hasTime } });
      toast(`\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u043E: ${t.title} \u2192 ${fmtDate(target.due)}${target.hasTime ? " " + fmtTime(target.due) : ""}`, "ok");
    };
    const runCommand = (cmd) => {
      switch (cmd.type) {
        case "show":
          navigate({ kind: cmd.target });
          toast("\u041E\u0442\u043A\u0440\u044B\u0442\u043E: " + { today: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F", all: "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438", upcoming: "\u041F\u043B\u0430\u043D", analytics: "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430" }[cmd.target], "info");
          break;
        case "delete_done": {
          const ids = ref.current.tasks.filter((t) => t.status === "done" && !t.deletedAt && !t.archived).map((t) => t.id);
          if (ids.length) deleteTasks(ids);
          else toast("\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u043D\u0435\u0442", "info");
          break;
        }
        case "focus_on":
          dispatch({ type: "ui", patch: { focusMode: true } });
          if (!ref.current.pomo.running) dispatch({ type: "pomo", op: "start" });
          toast("\u0420\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430 \u0432\u043A\u043B\u044E\u0447\u0451\u043D", "ok");
          break;
        case "pomo_start":
          dispatch({ type: "pomo", op: "start" });
          toast(`\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E \u0437\u0430\u043F\u0443\u0449\u0435\u043D \xB7 ${ref.current.settings.focusMin} \u043C\u0438\u043D`, "ok");
          break;
        case "next_task": {
          const candidates = ref.current.tasks.filter((t2) => !t2.deletedAt && !t2.archived && t2.status !== "done").sort((a, b) => a.priority - b.priority || (a.due ?? Infinity) - (b.due ?? Infinity));
          const t = candidates[0];
          if (t) {
            dispatch({ type: "task/status", id: t.id, status: "progress" });
            dispatch({ type: "pomo/task", taskId: t.id });
            dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
            toast("\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F: " + t.title, "ok");
          } else toast("\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u044B \u{1F389}", "ok");
          break;
        }
        case "stop":
          dispatch({ type: "pomo", op: "pause" });
          dispatch({ type: "track/stopAll" });
          toast("\u0422\u0430\u0439\u043C\u0435\u0440 \u0438 \u0442\u0440\u0435\u043A\u0438\u043D\u0433 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u044B", "warn");
          break;
        case "project": {
          const name = cmd.name.toLowerCase();
          const pr = ref.current.projects.find((p) => p.name.toLowerCase() === name);
          if (pr) {
            navigate({ kind: "project", id: pr.id });
            toast("\u041E\u0442\u043A\u0440\u044B\u0442\u043E: " + pr.name, "info");
          } else {
            toast("\u041F\u0440\u043E\u0435\u043A\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: " + cmd.name, "warn");
          }
          break;
        }
        case "complete_current": {
          const id = ref.current.pomo.taskId ?? ref.current.selectedTaskId;
          const t = id ? ref.current.tasks.find((x) => x.id === id) : null;
          if (t && t.status !== "done" && !t.deletedAt && !t.archived) {
            setStatus(t.id, "done");
            toast("\u0417\u0430\u0434\u0430\u0447\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430: " + t.title, "ok");
          } else {
            toast("\u041D\u0435\u0442 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0437\u0430\u0434\u0430\u0447\u0438 \u0434\u043B\u044F \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F", "info");
          }
          break;
        }
        case "note": {
          const n = addNote({ content: cmd.text });
          toast(`\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0430: ${n.title}`, "ok");
          break;
        }
        case "repeat": {
          const last = ref.current.lastVoiceText;
          if (last) void handleVoiceText(last);
          else toast("\u041D\u0435\u0442 \u0444\u0440\u0430\u0437\u044B \u0434\u043B\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u0430", "warn");
          break;
        }
        case "digest": {
          toast(buildDigest(ref.current.tasks, Date.now()), "info");
          break;
        }
        case "reschedule": {
          const t = pickTask(ref.current.tasks, cmd.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${cmd.query}\xBB`, "warn");
            break;
          }
          const target = resolveMoveTarget(cmd.target);
          if (!target) {
            toast(`\u041D\u0435 \u043F\u043E\u043D\u044F\u043B \u0441\u0440\u043E\u043A: \xAB${cmd.target}\xBB`, "warn");
            break;
          }
          rescheduleTask(t, target);
          break;
        }
        case "rename_task": {
          const t = pickTask(ref.current.tasks, cmd.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${cmd.query}\xBB`, "warn");
            break;
          }
          const title = cmd.title.trim();
          if (!title) {
            toast("\u041D\u043E\u0432\u043E\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043F\u0443\u0441\u0442\u043E\u0435", "warn");
            break;
          }
          dispatch({ type: "task/update", id: t.id, patch: { title } });
          toast(`\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D\u043E: ${t.title} \u2192 ${title}`, "ok");
          break;
        }
        case "append_note": {
          const t = pickTask(ref.current.tasks, cmd.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${cmd.query}\xBB`, "warn");
            break;
          }
          const text = cmd.text.trim();
          if (!text) {
            toast("\u0422\u0435\u043A\u0441\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0438 \u043F\u0443\u0441\u0442\u043E\u0439", "warn");
            break;
          }
          dispatch({ type: "task/update", id: t.id, patch: { notes: joinNoteText(t.notes, text) } });
          toast(`\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0430: ${t.title}`, "ok");
          break;
        }
      }
    };
    const runDeterministic = (clean) => {
      const navMatch = clean.match(
        /^(?:пожалуйста[,\s]+)?(?:покажи|показать|открой|открыть|перейди(?:\s+в)?|зайди(?:\s+в)?)\s+(?:мне\s+)?(заметк[аиу]?|настройк[аиу]?|аналитик[ауы]?|сегодня|на\s+сегодня|все\s+задачи|все|предстоящ(?:ие|их)?|план|календарь|архив)(?:\s*[.!?]*)$/i
      );
      if (navMatch) {
        const w = navMatch[1].toLowerCase();
        const kind = w.startsWith("\u0437\u0430\u043C\u0435\u0442\u043A") ? "notes" : w.startsWith("\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A") ? "settings" : w.startsWith("\u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A") ? "analytics" : w.startsWith("\u0441\u0435\u0433\u043E\u0434\u043D\u044F") || w.startsWith("\u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F") ? "today" : w.startsWith("\u043F\u0440\u0435\u0434\u0441\u0442\u043E\u044F\u0449") || w.startsWith("\u043F\u043B\u0430\u043D") || w.startsWith("\u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440") ? "upcoming" : w.startsWith("\u0430\u0440\u0445\u0438\u0432") ? "archive" : "all";
        navigate({ kind });
        toast(`\u041E\u0442\u043A\u0440\u044B\u0442\u043E: ${sectionLabel(kind)}`, "info");
        return true;
      }
      if (/^(?:пожалуйста[,\s]+)?(?:останови|выключи|стоп|прекрати)\s+(?:фокус|помодоро|таймер|трекинг|рекинг|рэкинг|запись)(?![а-яёa-z])/i.test(clean)) {
        dispatch({ type: "pomo", op: "pause" });
        dispatch({ type: "track/stopAll" });
        toast("\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E", "warn");
        return true;
      }
      const focusOn = clean.match(
        /^(?:пожалуйста[,\s]+)?(?:(?:включ|запуст|начн|вруб)\w*\s+)?фокус\s+(?:на|по)\s+(?:задач[аеуи]?\s+)?(.+)$/i
      );
      if (focusOn) {
        const q = focusOn[1].replace(/[.!?]+$/, "").trim();
        const t = pickTask(ref.current.tasks, q);
        if (t) {
          dispatch({ type: "pomo/task", taskId: t.id });
          dispatch({ type: "pomo", op: "start" });
          dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: t.id } });
          toast(`\u0424\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435: ${t.title}`, "ok");
        } else {
          toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${q}\xBB`, "warn");
        }
        return true;
      }
      const trackOn = clean.match(
        /^(?:пожалуйста[,\s]+)?(?:(?:включ|запуст|начн|вруб)\w*\s+)?(?:трекинг|рекинг|рэкинг|таймер|запись)\s+(?:на|по)\s+(?:задач[аеуи]?\s+)?(.+)$/i
      );
      if (trackOn) {
        const q = trackOn[1].replace(/[.!?]+$/, "").trim();
        const t = pickTask(ref.current.tasks, q);
        if (t) {
          const hasOpen = t.entries.some((e) => !e.end);
          if (hasOpen) {
            toast("\u0422\u0440\u0435\u043A\u0438\u043D\u0433 \u0443\u0436\u0435 \u0438\u0434\u0451\u0442", "info");
            return true;
          }
          dispatch({ type: "track/stopAll" });
          dispatch({ type: "track/toggle", id: t.id });
          toast(`\u0422\u0440\u0435\u043A\u0438\u043D\u0433: ${t.title}`, "ok");
        } else {
          toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${q}\xBB`, "warn");
        }
        return true;
      }
      return false;
    };
    const buildNluContext = () => {
      const now = /* @__PURE__ */ new Date();
      const selectedTaskTitle = ref.current.selectedTaskId && ref.current.selectedTaskId !== "new" ? ref.current.tasks.find((t) => t.id === ref.current.selectedTaskId)?.title ?? null : null;
      const selectedNoteTitle = ref.current.selectedNoteId ? ref.current.notes.find((n) => n.id === ref.current.selectedNoteId)?.title ?? null : null;
      const pomoTaskTitle = ref.current.pomo.taskId ? ref.current.tasks.find((t) => t.id === ref.current.pomo.taskId)?.title ?? null : null;
      return {
        today: now.toLocaleDateString("ru-RU"),
        dateTable: buildDateTable(now),
        nowTime: now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        projects: ref.current.projects.map((p) => p.name),
        tasks: ref.current.tasks.filter((t) => !t.deletedAt && !t.archived).slice(0, 30).map((t) => t.title),
        notes: ref.current.notes.filter((n) => !n.deletedAt).slice(0, 30).map((n) => n.title),
        currentSection: JSON.stringify(ref.current.section),
        selectedTask: selectedTaskTitle,
        selectedNote: selectedNoteTitle,
        pomoTask: pomoTaskTitle
      };
    };
    const runNluAction = (action, clean) => {
      if (action.action === "none") return null;
      const done = { kind: "command", label: clean };
      switch (action.action) {
        case "create_task": {
          const due = parseDueLoose(action.due ?? null);
          const rawProject = action.project?.trim() || null;
          let projectId = null;
          if (rawProject) {
            const pr = ref.current.projects.find((p) => p.name.toLowerCase() === rawProject.toLowerCase());
            const mentioned = clean.toLowerCase().includes(rawProject.toLowerCase()) || /проект/i.test(clean);
            if (pr && mentioned) projectId = pr.id;
          }
          const task = addTask({
            title: action.title.trim() || "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430",
            due,
            priority: action.priority && action.priority >= 1 && action.priority <= 4 ? action.priority : 4,
            projectId
          });
          toast(`\u0421\u043E\u0437\u0434\u0430\u043D\u043E: ${task.title}${due ? " \xB7 " + fmtDate(due) : ""}`, "ok");
          return { kind: "task", label: task.title };
        }
        case "edit_task": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${action.query}\xBB`, "warn");
            return done;
          }
          const patch = {};
          if (action.title && action.title.trim()) patch.title = action.title.trim();
          if (action.notesReplace != null) patch.notes = action.notesReplace;
          if (action.notesAppend != null) patch.notes = joinNoteText(t.notes, action.notesAppend);
          if (action.due !== void 0) {
            if (action.due === null) patch.due = null;
            else {
              const d = parseDueLoose(action.due);
              if (d !== null) patch.due = d;
            }
          }
          if (action.priority != null) {
            const pr = Number(action.priority);
            if (pr >= 1 && pr <= 4) patch.priority = pr;
          }
          if (action.project !== void 0) {
            if (action.project === null) patch.projectId = null;
            else {
              const pr = ref.current.projects.find((p) => p.name.toLowerCase() === action.project.toLowerCase());
              if (pr) patch.projectId = pr.id;
            }
          }
          dispatch({ type: "task/update", id: t.id, patch });
          toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0430: ${patch.title ?? t.title}`, "ok");
          return done;
        }
        case "complete_task": {
          const q = action.query?.trim();
          const t = q ? pickTask(ref.current.tasks, q) : (ref.current.pomo.taskId ? ref.current.tasks.find((x) => x.id === ref.current.pomo.taskId) : null) ?? (ref.current.selectedTaskId && ref.current.selectedTaskId !== "new" ? ref.current.tasks.find((x) => x.id === ref.current.selectedTaskId) : null);
          if (!t) {
            toast(q ? `\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${q}\xBB` : "\u041D\u0435\u0442 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0437\u0430\u0434\u0430\u0447\u0438", "warn");
            return done;
          }
          if (t.status !== "done") {
            setStatus(t.id, "done");
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430: ${t.title}`, "ok");
          } else toast("\u0417\u0430\u0434\u0430\u0447\u0430 \u0443\u0436\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430", "info");
          return done;
        }
        case "delete_task": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${action.query}\xBB`, "warn");
            return done;
          }
          deleteTasks([t.id]);
          toast(`\u0423\u0434\u0430\u043B\u0435\u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0430: ${t.title}`, "warn");
          return done;
        }
        case "start_track": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${action.query}\xBB`, "warn");
            return done;
          }
          const open = t.entries.some((e) => !e.end);
          if (open) {
            toast("\u0422\u0440\u0435\u043A\u0438\u043D\u0433 \u0443\u0436\u0435 \u0438\u0434\u0451\u0442", "info");
            return done;
          }
          dispatch({ type: "track/stopAll" });
          dispatch({ type: "track/toggle", id: t.id });
          toast(`\u0422\u0440\u0435\u043A\u0438\u043D\u0433: ${t.title}`, "ok");
          return done;
        }
        case "stop_track":
          dispatch({ type: "track/stopAll" });
          toast("\u0422\u0440\u0435\u043A\u0438\u043D\u0433 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D", "warn");
          return done;
        case "focus_task": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${action.query}\xBB`, "warn");
            return done;
          }
          dispatch({ type: "pomo/task", taskId: t.id });
          dispatch({ type: "pomo", op: "start" });
          dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: t.id } });
          toast(`\u0424\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435: ${t.title}`, "ok");
          return done;
        }
        case "create_note": {
          const n = addNote({ title: action.title ?? void 0, content: action.text });
          dispatch({ type: "ui", patch: { section: { kind: "notes" }, selectedNoteId: n.id } });
          toast(`\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0430: ${n.title}`, "ok");
          return { kind: "command", label: `\u0437\u0430\u043C\u0435\u0442\u043A\u0430 \xAB${n.title}\xBB` };
        }
        case "edit_note": {
          const n = pickNote(ref.current.notes, action.query);
          if (!n) {
            toast(`\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${action.query}\xBB`, "warn");
            return done;
          }
          let content = n.content;
          if (action.replace != null) content = action.replace;
          if (action.append != null) content = joinNoteText(content, action.append);
          if (action.prepend != null) content = joinNoteText(action.prepend, content);
          const patch = { content };
          if (action.title && action.title.trim()) patch.title = action.title.trim();
          dispatch({ type: "note/update", id: n.id, patch });
          dispatch({ type: "ui", patch: { section: { kind: "notes" }, selectedNoteId: n.id } });
          toast(`\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0430: ${patch.title ?? n.title}`, "ok");
          return done;
        }
        case "open": {
          if (action.section) navigate({ kind: action.section });
          if (action.project) {
            const pr = ref.current.projects.find((p) => p.name.toLowerCase() === action.project.toLowerCase());
            if (pr) navigate({ kind: "project", id: pr.id });
            else toast(`\u041F\u0440\u043E\u0435\u043A\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: \xAB${action.project}\xBB`, "warn");
          }
          if (action.tag) navigate({ kind: "tag", name: action.tag });
          if (action.note) {
            const n = pickNote(ref.current.notes, action.note);
            if (n) {
              dispatch({ type: "ui", patch: { section: { kind: "notes" }, selectedNoteId: n.id } });
              toast(`\u041E\u0442\u043A\u0440\u044B\u0442\u0430 \u0437\u0430\u043C\u0435\u0442\u043A\u0430: ${n.title}`, "info");
            } else {
              dispatch({ type: "ui", patch: { section: { kind: "notes" } } });
              toast("\u0417\u0430\u043C\u0435\u0442\u043A\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044B", "info");
            }
          }
          return done;
        }
        case "start_pomo":
          dispatch({ type: "pomo", op: "start" });
          toast("\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E \u0437\u0430\u043F\u0443\u0449\u0435\u043D", "ok");
          return done;
        case "stop":
          dispatch({ type: "pomo", op: "pause" });
          dispatch({ type: "track/stopAll" });
          toast("\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E", "warn");
          return done;
        case "delete_done": {
          const ids = ref.current.tasks.filter((t) => t.status === "done" && !t.deletedAt && !t.archived).map((t) => t.id);
          if (ids.length) deleteTasks(ids);
          else toast("\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u043D\u0435\u0442", "info");
          return done;
        }
        case "digest":
          toast(buildDigest(ref.current.tasks, Date.now()), "info");
          return done;
        case "reschedule": {
          const t = pickTask(ref.current.tasks, action.query);
          if (!t) {
            toast(`\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: \xAB${action.query}\xBB`, "warn");
            return done;
          }
          const target = resolveMoveTarget(action.target);
          if (!target) {
            toast(`\u041D\u0435 \u043F\u043E\u043D\u044F\u043B \u0441\u0440\u043E\u043A: \xAB${action.target}\xBB`, "warn");
            return done;
          }
          rescheduleTask(t, target);
          return done;
        }
      }
      return null;
    };
    const nluSafe = async (clean) => {
      try {
        return await nlu(clean, buildNluContext());
      } catch (e) {
        console.warn("NLU \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430, \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u043C \u043F\u0430\u0440\u0441\u0435\u0440", e);
        return { action: "none" };
      }
    };
    const interpretVoice = async (text) => {
      const clean = text.trim();
      if (!clean) return { kind: "command", label: "" };
      if (runDeterministic(clean)) {
        dispatch({ type: "ui", patch: { lastVoiceText: clean } });
        return { kind: "command", label: clean };
      }
      const cmd = parseVoiceCommand(clean) ?? parseCommand(clean);
      if (cmd) {
        if (cmd.type !== "repeat") dispatch({ type: "ui", patch: { lastVoiceText: clean } });
        runCommand(cmd);
        return { kind: "command", label: clean };
      }
      dispatch({ type: "ui", patch: { lastVoiceText: clean } });
      const viaNlu = runNluAction(await nluSafe(clean), clean);
      if (viaNlu) return viaNlu;
      const m = clean.match(/^(?:добавь|создай|новая)\s+задачу[:\s]+(.*)/i);
      const taskText = m && m[1].trim() ? m[1].trim() : clean;
      const t = addParsed(parseTask(taskText));
      toast(`\u0421\u043E\u0437\u0434\u0430\u043D\u043E: ${t.title}`, "ok");
      return { kind: "task", label: t.title };
    };
    const handleVoiceText = interpretVoice;
    const handleVoiceCommand = async (text) => {
      await interpretVoice(text);
    };
    const createBackup = (auto, download2 = false) => {
      const s = ref.current;
      const data = backupData(s);
      const meta = { id: uid(), at: Date.now(), size: data.length, auto };
      const keep = Math.min(200, Math.max(1, Math.round(Number(s.settings.backupKeep)) || 20));
      try {
        const prev = JSON.parse(storage.getItem("fokus-backups") || "[]");
        storage.setItem("fokus-backups", JSON.stringify([{ id: meta.id, data }, ...prev].slice(0, keep)));
      } catch {
        if (!download2) {
          toast("\u041D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u043C\u0435\u0441\u0442\u0430 \u0434\u043B\u044F \u043A\u043E\u043F\u0438\u0438. \u0421\u043A\u0430\u0447\u0430\u0439\u0442\u0435 \u0435\u0451 \u0444\u0430\u0439\u043B\u043E\u043C \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445", "danger");
          return;
        }
      }
      dispatch({ type: "backup/add", meta });
      if (download2) {
        download(`fokus-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, data, "application/json");
      }
      toast(auto ? "\u0410\u0432\u0442\u043E\u0431\u044D\u043A\u0430\u043F \u0441\u043E\u0437\u0434\u0430\u043D" : "\u0411\u044D\u043A\u0430\u043F \u0441\u043E\u0437\u0434\u0430\u043D", "ok");
    };
    const folderAction = async (op) => {
      try {
        const folder = await (op === "pick" ? pickFolder() : unlockFolder());
        dispatch({ type: "ui", patch: { folder } });
      } catch (e) {
        if (e.name !== "AbortError") toast("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0430\u043F\u043A\u0443", "danger");
      }
    };
    return {
      folderAction,
      toast,
      addTask,
      addParsed,
      addNote,
      toggleTask,
      setStatus,
      deleteTasks,
      runCommand,
      handleVoiceText,
      handleVoiceCommand,
      navigate,
      setView,
      createBackup,
      handleNotificationAction,
      captureFromText
    };
  }, []);
  const pausedRemaining = state.pomo.running ? 0 : state.pomo.remaining;
  (0, import_react.useEffect)(() => {
    const save = () => {
      const failed2 = !persist(ref.current);
      if (failed2 !== ref.current.saveError) dispatch({ type: "ui", patch: { saveError: failed2 } });
    };
    const h = setTimeout(save, 250);
    return () => clearTimeout(h);
  }, [
    state.tasks,
    state.projects,
    state.notes,
    state.sessions,
    state.backups,
    state.unlocked,
    state.settings,
    state.view,
    state.sort,
    state.savedFilters,
    state.pomo.phase,
    state.pomo.running,
    state.pomo.endsAt,
    state.pomo.taskId,
    state.pomo.cycle,
    pausedRemaining
  ]);
  (0, import_react.useEffect)(() => {
    const flush = () => {
      persist(ref.current);
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);
  (0, import_react.useEffect)(() => {
    void loadFolder().then((folder) => dispatch({ type: "ui", patch: { folder } }));
  }, []);
  (0, import_react.useEffect)(() => {
    if (state.folder.status !== "ready" || state.tasks.length === 0) return;
    const h = setTimeout(async () => {
      const folder = ref.current.folder;
      try {
        await writeToFolder(`fokus-${dayKey(Date.now())}.json`, backupData(ref.current));
        dispatch({ type: "ui", patch: { folder: { ...folder, savedAt: Date.now() } } });
      } catch {
        dispatch({ type: "ui", patch: { folder: { ...folder, status: "error" } } });
        api.toast("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u043A\u043E\u043F\u0438\u044E \u0432 \u043F\u0430\u043F\u043A\u0443", "danger");
      }
    }, 3e3);
    return () => clearTimeout(h);
  }, [state.tasks, state.projects, state.notes, state.sessions, state.folder.status, api]);
  (0, import_react.useEffect)(() => {
    document.documentElement.dataset.theme = state.settings.theme;
    document.documentElement.dataset.glass = state.settings.glass ? "on" : "off";
    const acc = ACCENTS.find((a) => a.id === state.settings.accent) ?? ACCENTS[0];
    document.documentElement.style.setProperty("--accent", acc.hex);
    document.documentElement.style.setProperty("--accent-ink", acc.ink);
    setSoundEnabled(state.settings.sound);
  }, [state.settings.theme, state.settings.accent, state.settings.sound, state.settings.glass]);
  (0, import_react.useEffect)(() => {
    if (!state.pomo.running) return;
    const h = setInterval(() => dispatch({ type: "pomo", op: "tick" }), 500);
    return () => clearInterval(h);
  }, [state.pomo.running]);
  (0, import_react.useEffect)(() => {
    let lastActivity = Date.now();
    let idleHandled = false;
    const onActivity = () => {
      lastActivity = Date.now();
      idleHandled = false;
    };
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));
    const timer = setInterval(() => {
      const hasOpen = ref.current.tasks.some((t) => !t.deletedAt && !t.archived && t.entries.some((e) => !e.end));
      if (!hasOpen) {
        idleHandled = false;
        return;
      }
      if (!idleHandled && Date.now() - lastActivity > 5 * 6e4) {
        idleHandled = true;
        if (window.confirm("\u0412\u044B \u043D\u0435\u0430\u043A\u0442\u0438\u0432\u043D\u044B 5 \u043C\u0438\u043D\u0443\u0442. \u0412\u044B\u0447\u0435\u0441\u0442\u044C \u043F\u0440\u043E\u0441\u0442\u043E\u0439 \u0438\u0437 \u0442\u0430\u0439\u043C\u0435\u0440\u0430?")) {
          dispatch({ type: "track/closeAt", at: lastActivity });
          api.toast("\u041F\u0440\u043E\u0441\u0442\u043E\u0439 \u0432\u044B\u0447\u0442\u0435\u043D \u0438\u0437 \u0442\u0430\u0439\u043C\u0435\u0440\u0430", "ok");
        }
      }
    }, 3e4);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
      clearInterval(timer);
    };
  }, [api]);
  const sessCount = state.sessions.length;
  const prevSess = (0, import_react.useRef)(sessCount);
  (0, import_react.useEffect)(() => {
    if (sessCount > prevSess.current) playChime();
    prevSess.current = sessCount;
  }, [sessCount]);
  (0, import_react.useEffect)(() => {
    const check2 = () => {
      const now = Date.now();
      const fire = (key, text) => {
        if (notified.current.has(key)) return;
        notified.current.add(key);
        if (ref.current.settings.notifications) {
          api.toast(text, "warn");
          playChime();
        }
      };
      for (const t of ref.current.tasks) {
        if (t.status === "done" || t.deletedAt || t.archived) continue;
        if (t.due && t.reminderMin != null) {
          const fireAt = t.due - t.reminderMin * 6e4;
          if (fireAt <= now && t.due > now - 6e4) {
            fire(`due@${t.id}@${Math.round(fireAt)}`, `\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435: ${t.title} \xB7 \u0432 ${fmtTime(t.due)}`);
          }
        }
        if (t.reminderAt != null && t.reminderAt <= now && t.reminderAt > now - 12 * 36e5) {
          fire(`abs@${t.id}@${Math.round(t.reminderAt)}`, `\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435: ${t.title} \xB7 ${fmtTime(t.reminderAt)}`);
        }
        if (t.due && t.reminderRepeatMin && t.reminderRepeatMin > 0 && t.due <= now) {
          const step = Math.max(1, t.reminderRepeatMin) * 6e4;
          const slot = t.due + Math.ceil((now - t.due) / step) * step;
          if (now - slot < 2e4) {
            const when = t.hasTime ? ` \xB7 \u0441\u0440\u043E\u043A \u0431\u044B\u043B \u0432 ${fmtTime(t.due)}` : "";
            fire(`rep@${t.id}@${Math.round(slot)}`, `\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E: ${t.title}${when}`);
          }
        }
      }
    };
    check2();
    const h = setInterval(check2, 15e3);
    return () => clearInterval(h);
  }, [api]);
  (0, import_react.useEffect)(() => {
    const daily = buildDaily(state.tasks, state.sessions, 112);
    const stats = achStats(state.tasks, state.sessions, daily);
    for (const def of ACHIEVEMENTS) {
      if (def.value(stats) >= def.goal && !state.unlocked[def.id]) {
        dispatch({ type: "unlock", id: def.id, at: Date.now() });
        if (achInit.current && ref.current.settings.gamification) api.toast(`\u0414\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u0435: ${def.title}`, "ok");
      }
    }
    achInit.current = true;
  }, [state.tasks, state.sessions, state.unlocked, api]);
  (0, import_react.useEffect)(() => {
    const check2 = () => {
      const s = ref.current;
      if (!s.settings.autoBackup) return;
      const last = s.backups[0]?.at ?? 0;
      const every = Math.max(1, s.settings.backupEveryH) * 36e5;
      if (Date.now() - last >= every) api.createBackup(true);
    };
    const first = setTimeout(check2, 4e3);
    const timer = setInterval(check2, 6e4);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [api]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ctx.Provider, { value: { state, dispatch, api }, children });
}
function useStore() {
  const v = (0, import_react.useContext)(Ctx);
  if (!v) throw new Error("StoreProvider missing");
  return v;
}
function activeFilterCount(state) {
  return (state.statusFilter ? 1 : 0) + (state.priorityFilter ? 1 : 0) + (state.projectFilter ? 1 : 0) + (state.tagFilter ? 1 : 0) + (state.overdueOnly ? 1 : 0) + (state.noDateOnly ? 1 : 0);
}
function selectTasks(state) {
  const { section, search, showDone } = state;
  const today = startOfDay(Date.now());
  const todayMs = today;
  const q = search.trim().toLowerCase();
  let list = state.tasks.filter((t) => !t.deletedAt);
  if (section.kind === "archive") list = list.filter((t) => t.archived || t.status === "done");
  else list = list.filter((t) => !t.archived);
  if (q) {
    const projectName = (t) => state.projects.find((p) => p.id === t.projectId)?.name.toLowerCase() ?? "";
    list = list.filter(
      (t) => t.title.toLowerCase().includes(q) || (t.notes ?? "").toLowerCase().includes(q) || t.tags.some((tag) => tag.toLowerCase().includes(q)) || projectName(t).includes(q)
    );
  } else {
    switch (section.kind) {
      case "today":
        list = list.filter(
          (t) => t.planDate != null && t.planDate < todayMs + DAY || t.due !== null && t.due < todayMs + DAY || t.status === "done" && t.completedAt !== null && t.completedAt >= todayMs
        );
        break;
      case "upcoming":
        list = list.filter(
          (t) => t.due !== null && t.due >= todayMs + DAY || t.planDate != null && t.planDate >= todayMs + DAY
        );
        break;
      case "someday":
        list = list.filter((t) => t.due === null && t.planDate === null && t.status !== "done");
        break;
      case "project":
        list = list.filter((t) => t.projectId === section.id);
        break;
      case "tag":
        list = list.filter((t) => t.tags.includes(section.name));
        break;
    }
  }
  if (state.statusFilter) list = list.filter((t) => t.status === state.statusFilter);
  if (state.priorityFilter) list = list.filter((t) => t.priority === state.priorityFilter);
  if (state.projectFilter) {
    list = state.projectFilter === "none" ? list.filter((t) => t.projectId === null) : list.filter((t) => t.projectId === state.projectFilter);
  }
  if (state.tagFilter) list = list.filter((t) => t.tags.includes(state.tagFilter));
  if (state.overdueOnly) list = list.filter((t) => t.due !== null && t.due < Date.now() && t.status !== "done");
  if (state.noDateOnly) list = list.filter((t) => t.due === null && (t.planDate === null || t.planDate === void 0));
  if (!showDone && state.statusFilter !== "done" && section.kind !== "archive") list = list.filter((t) => t.status !== "done");
  return sortTasks(list, state.sort);
}
function sortTasks(list, sort) {
  const arr = [...list];
  const when = (t) => t.due ?? t.planDate ?? Infinity;
  switch (sort) {
    case "priority":
      return arr.sort((a, b) => a.priority - b.priority || when(a) - when(b));
    case "due":
      return arr.sort((a, b) => when(a) - when(b));
    case "created":
      return arr.sort((a, b) => b.createdAt - a.createdAt);
    case "manual":
      return arr.sort((a, b) => a.order - b.order);
    default:
      return arr.sort((a, b) => {
        const ad = a.status === "done" ? 1 : 0, bd = b.status === "done" ? 1 : 0;
        return ad - bd || a.priority - b.priority || when(a) - when(b) || a.order - b.order;
      });
  }
}
function selectNotes(state, query = "") {
  const q = query.trim().toLowerCase();
  let list = state.notes.filter((n) => !n.deletedAt);
  if (q) {
    list = list.filter(
      (n) => (n.title || "").toLowerCase().includes(q) || (n.content || "").toLowerCase().includes(q) || (n.context || "").toLowerCase().includes(q) || (n.tags ?? []).some((t) => t.toLowerCase().includes(q)) || (state.projects.find((p) => p.id === n.projectId)?.name.toLowerCase() ?? "").includes(q)
    );
  }
  return [...list].sort((a, b) => {
    const pa = a.pinned ? 1 : 0, pb = b.pinned ? 1 : 0;
    if (pa !== pb) return pb - pa;
    return b.updatedAt - a.updatedAt;
  });
}
var import_react, import_jsx_runtime, LS_KEY, PROJECT_COLORS, resetSubtasks, UNDOABLE, POMO_KEY, normalizeProject, normalizeTask, backupData, Ctx, subtaskProgress, isTracking;
var init_store = __esm({
  "src/store.tsx"() {
    "use strict";
    init_storage();
    import_react = require("react");
    init_types();
    init_seed();
    init_io();
    init_history();
    init_folderBackup();
    init_date();
    init_analytics();
    init_sound();
    init_parser();
    init_voiceCommands();
    init_nlu();
    import_jsx_runtime = require("react/jsx-runtime");
    LS_KEY = "fokus-state-v2";
    PROJECT_COLORS = ["#4da3ff", "#3ecf8e", "#ff5d6c", "#a78bfa", "#ffb224", "#2fd4e6", "#f45bb5"];
    resetSubtasks = (subs) => subs.map((s) => ({ ...s, id: uid(), done: false, children: resetSubtasks(s.children) }));
    UNDOABLE = /* @__PURE__ */ new Set([
      "task/add",
      "task/update",
      "task/toggle",
      "task/status",
      "task/delete",
      "task/restore",
      "task/purge",
      "task/archive",
      "task/reorder",
      "project/add",
      "project/update",
      "project/delete",
      "project/move",
      "tag/rename",
      "tasks/move",
      "tasks/patch",
      "tasks/done",
      "tasks/status",
      "tasks/tags",
      "task/skip",
      "task/snooze",
      "task/plan",
      "note/add",
      "note/update",
      "note/delete",
      "note/restore",
      "note/purge",
      "note/togglePin",
      "import",
      "clear",
      "demo/load",
      "demo/remove",
      "data/restore",
      "track/addEntry",
      "track/updateEntry",
      "track/deleteEntry",
      "track/setTotal"
    ]);
    POMO_KEY = "fokus-pomo";
    normalizeProject = (p, i) => ({
      description: "",
      goal: "",
      deadline: null,
      archived: false,
      createdAt: Date.now(),
      ...p,
      order: typeof p.order === "number" ? p.order : i
    });
    normalizeTask = (t) => ({
      ...t,
      tags: Array.isArray(t.tags) ? t.tags : [],
      subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
      entries: Array.isArray(t.entries) ? t.entries : [],
      reminderAt: t.reminderAt ?? null,
      reminderRepeatMin: t.reminderRepeatMin ?? null,
      planDate: t.planDate ?? null,
      startDate: t.startDate ?? null,
      rescheduleCount: t.rescheduleCount ?? 0
    });
    backupData = (s) => JSON.stringify({ app: "fokus", version: 1, at: Date.now(), tasks: s.tasks, projects: s.projects, sessions: s.sessions, settings: s.settings, notes: s.notes });
    Ctx = (0, import_react.createContext)(null);
    subtaskProgress = (subs) => {
      let done = 0, total = 0;
      const walk = (arr) => {
        for (const s of arr) {
          if (s.children.length) walk(s.children);
          else {
            total++;
            if (s.done) done++;
          }
        }
      };
      walk(subs);
      return { done, total };
    };
    isTracking = (t) => t.entries.some((e) => !e.end);
  }
});

// src/components/ui.tsx
function Modal({
  open,
  onClose,
  children,
  width = 560,
  top = false,
  label = "\u0414\u0438\u0430\u043B\u043E\u0433"
}) {
  const panelRef = (0, import_react2.useRef)(null);
  const closeRef = (0, import_react2.useRef)(onClose);
  closeRef.current = onClose;
  const prevFocus = (0, import_react2.useRef)(null);
  const wasOpen = (0, import_react2.useRef)(false);
  if (open && !wasOpen.current) prevFocus.current = document.activeElement;
  wasOpen.current = open;
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = () => {
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };
    if (panel && !panel.contains(document.activeElement)) {
      const first = focusables()[0];
      (first ?? panel).focus?.();
    }
    const h = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        panel?.focus?.();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !panel?.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel?.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("keydown", h);
      const prev = prevFocus.current;
      if (prev && prev.isConnected) prev.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      className: "glass-scrim anim-fade fixed inset-0 z-[70] flex justify-center px-4",
      style: {
        alignItems: top ? "flex-start" : "center",
        paddingTop: top ? "12vh" : 0
      },
      onMouseDown: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "div",
        {
          ref: panelRef,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": label,
          tabIndex: -1,
          className: "glass-sheet anim-pop w-full overflow-hidden outline-none",
          style: { maxWidth: width, boxShadow: "var(--glass-shadow)", maxHeight: "80vh", display: "flex", flexDirection: "column" },
          children
        }
      )
    }
  );
}
function Toggle({
  checked,
  onChange,
  label,
  disabled
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": label,
      disabled,
      onClick: () => onChange(!checked),
      className: "relative h-[24px] w-[42px] flex-none cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
      style: { background: checked ? "var(--accent)" : "color-mix(in srgb, var(--text) 18%, transparent)" },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "span",
        {
          className: "absolute top-[3px] h-[18px] w-[18px] rounded-full transition-all",
          style: {
            left: checked ? 21 : 3,
            background: checked ? "var(--accent-ink)" : "var(--bg-2)",
            boxShadow: "0 1px 3px rgba(0,0,0,.35)"
          }
        }
      )
    }
  );
}
function Bar({ value, color, className = "" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "progress-track " + className, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      className: "progress-fill",
      style: { width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, background: color ?? "var(--accent)" }
    }
  ) });
}
function PriorityFlag({ p, size = 13 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_lucide_react.Flag, { size, style: { color: PRIORITY_META[p].color, fill: p < 4 ? PRIORITY_META[p].color : "none", fillOpacity: 0.25 } });
}
function ProjectIcon({ project, size = 14 }) {
  const C = ICONS[project.icon] ?? import_lucide_react.Folder;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(C, { size, className: "project-color", style: { "--pc": project.color } });
}
function ProjectChip({ project }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "chip project-chip", style: { "--pc": project.color }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "project-dot h-1.5 w-1.5 rounded-full" }),
    project.name
  ] });
}
function Empty({ icon, title, sub }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "anim-rise flex flex-col items-center justify-center py-16 text-center", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        className: "mb-4 grid h-16 w-16 place-items-center rounded-2xl",
        style: { background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent-text)", animation: "floaty 4s ease-in-out infinite" },
        children: icon
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "font-display text-sm font-semibold", children: title }),
    sub && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "mt-1.5 max-w-[340px] text-[14px] leading-relaxed", style: { color: "var(--muted)" }, children: sub })
  ] });
}
function CloseBtn({ onClick }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "icon-btn", onClick, "aria-label": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C", title: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_lucide_react.X, { size: 16 }) });
}
function Kbd({ children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "kbd", children });
}
var import_react2, import_lucide_react, import_jsx_runtime2, ICONS;
var init_ui = __esm({
  "src/components/ui.tsx"() {
    "use strict";
    import_react2 = require("react");
    import_lucide_react = require("lucide-react");
    init_types();
    import_jsx_runtime2 = require("react/jsx-runtime");
    ICONS = {
      briefcase: import_lucide_react.Briefcase,
      home: import_lucide_react.Home,
      heart: import_lucide_react.Heart,
      book: import_lucide_react.BookOpen,
      folder: import_lucide_react.Folder
    };
  }
});

// src/components/Sidebar.tsx
function Sidebar() {
  const { state, dispatch, api } = useStore();
  const [addingProject, setAddingProject] = (0, import_react3.useState)(false);
  const [prName, setPrName] = (0, import_react3.useState)("");
  const [allTags, setAllTags] = (0, import_react3.useState)(false);
  const [tagQuery, setTagQuery] = (0, import_react3.useState)("");
  const [archivedOpen, setArchivedOpen] = (0, import_react3.useState)(false);
  const today = startOfDay(Date.now());
  const counts = (0, import_react3.useMemo)(() => {
    const alive = state.tasks.filter((t) => !t.deletedAt && !t.archived);
    const active = alive.filter((t) => t.status !== "done");
    return {
      today: active.filter((t) => t.planDate != null && t.planDate < today + DAY || t.due !== null && t.due < today + DAY).length,
      upcoming: active.filter((t) => t.due !== null && t.due >= today + DAY || t.planDate != null && t.planDate >= today + DAY).length,
      someday: active.filter((t) => t.due === null && t.planDate === null).length,
      all: active.length,
      archive: state.tasks.filter((t) => !t.deletedAt && (t.archived || t.status === "done")).length,
      notes: state.notes.filter((n) => !n.deletedAt).length
    };
  }, [state.tasks, state.notes, today]);
  const tags = (0, import_react3.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const t of state.tasks) if (!t.deletedAt && !t.archived) for (const tag of t.tags) map.set(tag, (map.get(tag) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [state.tasks]);
  const activeTag = state.section.kind === "tag" ? state.section.name : null;
  const q = tagQuery.trim().toLowerCase().replace(/^#/, "");
  const visibleTags = (0, import_react3.useMemo)(() => {
    if (!allTags) {
      const top = tags.slice(0, 5);
      if (activeTag && !top.some(([t]) => t === activeTag) && tags.some(([t]) => t === activeTag)) top.push([activeTag, tags.find(([t]) => t === activeTag)[1]]);
      return top;
    }
    const list = q ? tags.filter(([t]) => t.includes(q)) : tags;
    return list.slice(0, 80);
  }, [tags, allTags, q, activeTag]);
  const projects = (0, import_react3.useMemo)(
    () => state.projects.filter((p) => !p.archived).slice().sort((a, b) => (a.order ?? 1e12) - (b.order ?? 1e12)),
    [state.projects]
  );
  const archivedProjects = (0, import_react3.useMemo)(() => state.projects.filter((p) => p.archived), [state.projects]);
  const streak = (0, import_react3.useMemo)(() => computeStreak(state.tasks), [state.tasks]);
  const isActive = (s) => JSON.stringify(state.section) === JSON.stringify(s);
  const nav = (s) => {
    playClick();
    api.navigate(s);
  };
  const NavBtn = ({ s, icon, label, count }) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "button",
    {
      type: "button",
      onClick: () => nav(s),
      className: `nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold ${isActive(s) ? "active" : ""}`,
      style: { color: "var(--muted)" },
      "aria-current": isActive(s) ? "page" : void 0,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: isActive(s) ? { color: "var(--accent-text)" } : void 0, children: icon }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "flex-1 truncate text-left", children: label }),
        count !== void 0 && count > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: count })
      ]
    }
  );
  const addProject = () => {
    const name = prName.trim();
    if (!name) {
      setAddingProject(false);
      return;
    }
    const order = state.projects.reduce((m, p2) => Math.max(m, p2.order ?? -1), -1) + 1;
    const p = {
      id: uid(),
      name,
      color: PROJECT_COLORS2[state.projects.length % PROJECT_COLORS2.length],
      icon: "folder",
      description: "",
      goal: "",
      deadline: null,
      archived: false,
      order,
      createdAt: Date.now()
    };
    dispatch({ type: "project/add", project: p });
    setPrName("");
    setAddingProject(false);
    api.navigate({ kind: "project", id: p.id });
    api.toast(`\u041F\u0440\u043E\u0435\u043A\u0442 \xAB${name}\xBB \u0441\u043E\u0437\u0434\u0430\u043D`, "ok");
  };
  const pomoTask = state.tasks.find((t) => t.id === state.pomo.taskId);
  const renderProject = (p) => {
    const items = state.tasks.filter((t) => t.projectId === p.id && !t.deletedAt && !t.archived);
    const done = items.filter((t) => t.status === "done").length;
    const active = state.section.kind === "project" && state.section.id === p.id;
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "group relative", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "button",
        {
          type: "button",
          onClick: () => nav({ kind: "project", id: p.id }),
          className: `nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold ${active ? "active" : ""}`,
          style: { color: "var(--muted)" },
          "aria-current": active ? "page" : void 0,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ProjectIcon, { project: p }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "flex-1 truncate text-left", children: p.name }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "font-mono text-[12px] transition-opacity group-hover:opacity-0 group-focus-within:opacity-0", style: { color: "var(--faint)" }, children: items.length - done })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "button",
        {
          type: "button",
          className: "icon-btn absolute right-1.5 top-1.5 !h-7 !w-7 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100",
          onClick: () => dispatch({ type: "ui", patch: { editor: { kind: "project", id: p.id } } }),
          "aria-label": `\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u043E\u0435\u043A\u0442 ${p.name}`,
          title: "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u043E\u0435\u043A\u0442",
          children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Pencil, { size: 13 })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "px-3 pb-1", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Bar, { value: items.length ? done / items.length : 0, color: p.color, className: "!h-[3px]" }) })
    ] }, p.id);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    state.sidebarOpen && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "glass-scrim anim-fade fixed inset-0 z-40 lg:hidden", onClick: () => dispatch({ type: "ui", patch: { sidebarOpen: false } }) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "aside",
      {
        id: "app-sidebar",
        className: `glass-drawer fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col transition-transform lg:static lg:translate-x-0 lg:visible ${state.sidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"}`,
        "aria-label": "\u0411\u043E\u043A\u043E\u0432\u0430\u044F \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-3 px-5 pb-4 pt-5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "grid h-9 w-9 flex-none place-items-center rounded-xl font-display text-[15px] font-bold", style: { background: "var(--accent)", color: "var(--accent-ink)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.38), 0 6px 18px -10px color-mix(in srgb, var(--accent) 60%, transparent)" }, children: "\u0424" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "min-w-0", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "font-display text-[14px] font-bold tracking-wide", children: "\u0424\u041E\u041A\u0423\u0421" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "font-mono text-[11px]", style: { color: "var(--faint)" }, children: "\u0432\u0430\u0448\u0438 \u0437\u0430\u0434\u0430\u0447\u0438 \u0438 \u0444\u043E\u043A\u0443\u0441" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "icon-btn ml-auto lg:hidden",
                onClick: () => dispatch({ type: "ui", patch: { sidebarOpen: false } }),
                "aria-label": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043C\u0435\u043D\u044E",
                title: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043C\u0435\u043D\u044E",
                children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.X, { size: 15 })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "px-4 pb-3", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "btn btn-accent w-full !h-11", onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: "new", sidebarOpen: false } }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Plus, { size: 17 }),
            "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430"
          ] }) }),
          state.settings.gamification && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mx-4 mb-3 flex items-center gap-2.5 rounded-xl border px-3 py-2.5", style: { borderColor: "color-mix(in srgb, var(--p2) 30%, transparent)", background: "color-mix(in srgb, var(--p2) 8%, transparent)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Flame, { size: 17, style: { color: "var(--p2)", fill: "color-mix(in srgb, var(--p2) 30%, transparent)" } }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex-1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "text-[13.5px] font-bold leading-none", children: [
                streak,
                " ",
                streak % 10 === 1 && streak % 100 !== 11 ? "\u0434\u0435\u043D\u044C" : [2, 3, 4].includes(streak % 10) && ![12, 13, 14].includes(streak % 100) ? "\u0434\u043D\u044F" : "\u0434\u043D\u0435\u0439",
                " \u043F\u043E\u0434\u0440\u044F\u0434"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0441 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u043C\u0438 \u0437\u0430\u0434\u0430\u0447\u0430\u043C\u0438" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "font-display text-[16px] font-bold", style: { color: "var(--p2)" }, children: streak })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("nav", { className: "flex-1 space-y-0.5 overflow-y-auto px-3 pb-3", "aria-label": "\u0420\u0430\u0437\u0434\u0435\u043B\u044B", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "overview" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.LayoutDashboard, { size: 16 }), label: "\u041E\u0431\u0437\u043E\u0440" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "today" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.CalendarCheck, { size: 16 }), label: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F", count: counts.today }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "upcoming" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.CalendarDays, { size: 16 }), label: "\u041F\u043B\u0430\u043D", count: counts.upcoming }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "someday" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Inbox, { size: 16 }), label: "\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C", count: counts.someday }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "all" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Layers, { size: 16 }), label: "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438", count: counts.all }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "archive" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Archive, { size: 16 }), label: "\u0410\u0440\u0445\u0438\u0432", count: counts.archive }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "mx-3 my-2 h-px", style: { background: "var(--line)" } }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "notes" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.FileText, { size: 16 }), label: "\u0417\u0430\u043C\u0435\u0442\u043A\u0438", count: counts.notes }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "analytics" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.BarChart3, { size: 16 }), label: "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(NavBtn, { s: { kind: "settings" }, icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Settings, { size: 16 }), label: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center justify-between px-3 pb-1 pt-5", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "label", children: "\u041F\u0440\u043E\u0435\u043A\u0442\u044B" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "icon-btn !h-6 !w-6", onClick: () => setAddingProject((v) => !v), "aria-label": "\u041D\u043E\u0432\u044B\u0439 \u043F\u0440\u043E\u0435\u043A\u0442", title: "\u041D\u043E\u0432\u044B\u0439 \u043F\u0440\u043E\u0435\u043A\u0442", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Plus, { size: 13 }) })
            ] }),
            addingProject && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "anim-pop px-1 pb-1", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                autoFocus: true,
                className: "input !h-8 text-[14px]",
                placeholder: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u2026",
                "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u043E\u0432\u043E\u0433\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430",
                value: prName,
                onChange: (e) => setPrName(e.target.value),
                onKeyDown: (e) => {
                  if (e.key === "Enter") addProject();
                  if (e.key === "Escape") setAddingProject(false);
                },
                onBlur: addProject
              }
            ) }),
            projects.map(renderProject),
            projects.length === 0 && !addingProject && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "px-3 py-1 text-[12.5px]", style: { color: "var(--faint)" }, children: "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432" }),
            archivedProjects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  type: "button",
                  className: "btn btn-ghost mt-1 w-full !h-7 !justify-start !px-3 !text-[12.5px]",
                  onClick: () => setArchivedOpen((v) => !v),
                  "aria-expanded": archivedOpen,
                  children: [
                    archivedOpen ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.ChevronUp, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.ChevronDown, { size: 12 }),
                    "\u0410\u0440\u0445\u0438\u0432\u043D\u044B\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u044B \xB7 ",
                    archivedProjects.length
                  ]
                }
              ),
              archivedOpen && archivedProjects.map(renderProject)
            ] }),
            tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center justify-between px-3 pb-1.5 pt-5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "label", children: "\u0422\u0435\u0433\u0438" }),
                activeTag && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "icon-btn !h-6 !w-6",
                    title: "\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u0433",
                    "aria-label": `\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u0433 ${activeTag}`,
                    onClick: () => dispatch({ type: "ui", patch: { editor: { kind: "tag", name: activeTag } } }),
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Pencil, { size: 12 })
                  }
                )
              ] }),
              activeTag && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  type: "button",
                  className: "btn btn-ghost mb-1.5 !h-7 w-full !justify-start !px-3 !text-[13px]",
                  onClick: () => dispatch({ type: "ui", patch: { editor: { kind: "tag", name: activeTag } } }),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Pencil, { size: 13 }),
                    "\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u0433"
                  ]
                }
              ),
              allTags && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "relative mb-1.5 px-1", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Search, { size: 12, className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2", style: { color: "var(--faint)" } }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    className: "input !h-8 !pl-7 text-[13px]",
                    placeholder: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0442\u0435\u0433\u0430\u043C\u2026",
                    "aria-label": "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0442\u0435\u0433\u0430\u043C",
                    value: tagQuery,
                    onChange: (e) => setTagQuery(e.target.value)
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex flex-wrap gap-1.5 px-3", children: [
                visibleTags.map(([tag, n]) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "button",
                  {
                    type: "button",
                    onClick: () => nav({ kind: "tag", name: tag }),
                    className: "chip cursor-pointer transition-transform hover:scale-105",
                    "aria-current": activeTag === tag ? "page" : void 0,
                    style: activeTag === tag ? { background: "var(--accent)", color: "var(--accent-ink)" } : { background: "var(--bg-3)", color: "var(--muted)" },
                    children: [
                      "#",
                      tag,
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { opacity: 0.65 }, children: n })
                    ]
                  },
                  tag
                )),
                allTags && visibleTags.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "px-1 py-1 text-[12.5px]", style: { color: "var(--faint)" }, children: "\u041D\u0435\u0442 \u0442\u0435\u0433\u043E\u0432 \u043F\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0443" })
              ] }),
              tags.length > 5 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  type: "button",
                  className: "btn btn-ghost mt-1.5 !h-7 w-full !justify-start !px-3 !text-[12.5px]",
                  onClick: () => {
                    setAllTags((v) => !v);
                    setTagQuery("");
                  },
                  "aria-expanded": allTags,
                  children: [
                    allTags ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.ChevronUp, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.ChevronDown, { size: 12 }),
                    allTags ? "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0442\u0435\u0433\u0438" : `\u0412\u0441\u0435 \u0442\u0435\u0433\u0438 \xB7 ${tags.length}`
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "glass-soft mx-3 mb-3 rounded-2xl p-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "h-2 w-2 rounded-full", style: { background: state.pomo.phase === "focus" ? "var(--p1)" : "var(--ok)", animation: state.pomo.running ? "pulseDot 1.6s infinite" : "none" } }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-[12.5px] font-semibold", style: { color: "var(--muted)" }, children: state.pomo.phase === "focus" ? "\u0424\u043E\u043A\u0443\u0441" : state.pomo.phase === "break" ? "\u041F\u0435\u0440\u0435\u0440\u044B\u0432" : "\u0414\u043B\u0438\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0440\u044B\u0432" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ml-auto font-mono text-[17px] font-semibold tabular-nums", children: fmtClock(state.pomo.remaining) })
            ] }),
            pomoTask && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mt-1 truncate text-[12px]", style: { color: "var(--faint)" }, children: [
              "\u2192 ",
              pomoTask.title
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mt-2 flex items-center gap-1.5", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  type: "button",
                  className: "btn btn-accent !h-7 flex-1 !text-[13px]",
                  "aria-label": state.pomo.running ? "\u041F\u0430\u0443\u0437\u0430 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E" : "\u0421\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E",
                  onClick: () => dispatch({ type: "pomo", op: state.pomo.running ? "pause" : "start" }),
                  children: [
                    state.pomo.running ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Pause, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Play, { size: 12 }),
                    state.pomo.running ? "\u041F\u0430\u0443\u0437\u0430" : "\u0421\u0442\u0430\u0440\u0442"
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "icon-btn !h-7 !w-7", title: "\u0420\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430", "aria-label": "\u0420\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430", onClick: () => dispatch({ type: "ui", patch: { focusMode: true } }), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.Maximize2, { size: 13 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ml-1 flex gap-1", role: "group", "aria-label": "\u0426\u0438\u043A\u043B\u044B \u0434\u043E \u0434\u043B\u0438\u043D\u043D\u043E\u0433\u043E \u043F\u0435\u0440\u0435\u0440\u044B\u0432\u0430", children: Array.from({ length: state.settings.cyclesBeforeLong }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "h-1.5 w-1.5 rounded-full", style: { background: i < state.pomo.cycle % state.settings.cyclesBeforeLong ? "var(--accent)" : "color-mix(in srgb, var(--text) 15%, transparent)" } }, i)) })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-2 border-t px-5 py-3", style: { borderColor: "var(--line)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_lucide_react2.HardDrive, { size: 14, style: { color: "var(--faint)" } }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "\u0417\u0430\u0434\u0430\u0447\u0438 \u0445\u0440\u0430\u043D\u044F\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435" })
          ] })
        ]
      }
    )
  ] });
}
var import_react3, import_lucide_react2, import_jsx_runtime3, PROJECT_COLORS2;
var init_Sidebar = __esm({
  "src/components/Sidebar.tsx"() {
    "use strict";
    import_react3 = require("react");
    import_lucide_react2 = require("lucide-react");
    init_store();
    init_types();
    init_date();
    init_ui();
    init_analytics();
    init_sound();
    import_jsx_runtime3 = require("react/jsx-runtime");
    PROJECT_COLORS2 = ["#2f62e8", "#15915f", "#d9480f", "#7c3aed", "#b45309", "#0891b2", "#be185d", "#64748b"];
  }
});

// src/components/TopBar.tsx
function isTaskSection(kind) {
  return ["today", "all", "upcoming", "archive", "project", "tag", "someday"].includes(kind);
}
function TopBar() {
  const { state, dispatch, api } = useStore();
  const sec = state.section;
  const [panel, setPanel] = (0, import_react4.useState)(false);
  const [saveName, setSaveName] = (0, import_react4.useState)(null);
  const title = (0, import_react4.useMemo)(() => {
    switch (sec.kind) {
      case "overview":
        return "\u041E\u0431\u0437\u043E\u0440";
      case "today":
        return "\u0421\u0435\u0433\u043E\u0434\u043D\u044F";
      case "all":
        return "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438";
      case "upcoming":
        return "\u041F\u043B\u0430\u043D";
      case "someday":
        return "\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C";
      case "archive":
        return "\u0410\u0440\u0445\u0438\u0432";
      case "analytics":
        return "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430";
      case "settings":
        return "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438";
      case "architecture":
        return "\u0410\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430";
      case "notes":
        return "\u0417\u0430\u043C\u0435\u0442\u043A\u0438";
      case "project":
        return state.projects.find((p) => p.id === sec.id)?.name ?? "\u041F\u0440\u043E\u0435\u043A\u0442";
      case "tag":
        return "#" + sec.name;
    }
  }, [sec, state.projects]);
  const subtitle = (0, import_react4.useMemo)(() => {
    switch (sec.kind) {
      case "overview":
        return "\u0423\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043F\u043B\u0430\u043D, \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F, \u0432\u0435\u0447\u0435\u0440\u043D\u0438\u0439 \u0440\u0430\u0437\u0431\u043E\u0440 \u0438 \u0438\u0442\u043E\u0433\u0438 \u043D\u0435\u0434\u0435\u043B\u0438";
      case "today":
        return "\u041F\u043B\u0430\u043D \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0438 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043D\u043E\u0435 \xB7 " + (/* @__PURE__ */ new Date()).toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
      case "upcoming":
        return "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u043D\u0430 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0435 \u0434\u043D\u0438 \u0438 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u044B";
      case "someday":
        return "\u0411\u044D\u043A\u043B\u043E\u0433 \u0431\u0435\u0437 \u0434\u0430\u0442\u044B \u0438 \u043F\u043B\u0430\u043D\u0430 \u2014 \u043A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C \u0440\u0443\u043A\u0438 \u0434\u043E\u0439\u0434\u0443\u0442";
      case "all":
        return "\u0412\u0441\u0435 \u0432\u0430\u0448\u0438 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432 \u043E\u0434\u043D\u043E\u043C \u043C\u0435\u0441\u0442\u0435";
      case "archive":
        return "\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435 \u0438 \u043E\u0442\u043B\u043E\u0436\u0435\u043D\u043D\u044B\u0435 \u0432 \u0430\u0440\u0445\u0438\u0432";
      case "project":
        return state.projects.find((p) => p.id === sec.id)?.goal || "\u0417\u0430\u0434\u0430\u0447\u0438 \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430";
      case "tag":
        return "\u0417\u0430\u0434\u0430\u0447\u0438 \u0441 \u044D\u0442\u0438\u043C \u0442\u0435\u0433\u043E\u043C";
      case "notes":
        return "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0438, \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u044B\u0435 \u043A \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u043C \u0438 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0443";
      case "analytics":
        return "\u0412\u0430\u0448 \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441 \u0438 \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F";
      case "settings":
        return "\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435, \u0442\u0430\u0439\u043C\u0435\u0440, \u0433\u043E\u043B\u043E\u0441 \u0438 \u0432\u0430\u0448\u0438 \u0434\u0430\u043D\u043D\u044B\u0435";
      case "architecture":
        return "\u0421\u043F\u0440\u0430\u0432\u043A\u0430 \u0434\u043B\u044F \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u043A\u0430: \u043F\u0440\u043E\u0435\u043A\u0442 \u0432\u0435\u0440\u0441\u0438\u0438 \u043D\u0430 Rust";
    }
  }, [sec, state.projects]);
  const taskSection = isTaskSection(sec.kind);
  const filterCount = activeFilterCount(state);
  const newTask = () => dispatch({ type: "ui", patch: { selectedTaskId: "new", capture: null } });
  const patch = (p) => dispatch({ type: "ui", patch: p });
  const tags = (0, import_react4.useMemo)(() => {
    const m = /* @__PURE__ */ new Map();
    for (const t of state.tasks) if (!t.deletedAt && !t.archived) for (const tag of t.tags) m.set(tag, (m.get(tag) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [state.tasks]);
  const clearFilters = () => patch({ statusFilter: null, priorityFilter: null, projectFilter: null, tagFilter: null, overdueOnly: false, noDateOnly: false });
  const saveFilter = () => {
    const name = (saveName ?? "").trim();
    if (!name) return;
    dispatch({
      type: "savedFilter/add",
      filter: {
        id: uid(),
        name: name.slice(0, 40),
        status: state.statusFilter,
        priority: state.priorityFilter,
        projectId: state.projectFilter,
        tag: state.tagFilter,
        overdue: state.overdueOnly,
        noDate: state.noDateOnly,
        search: state.search.trim()
      }
    });
    setSaveName(null);
  };
  const applyFilter = (f) => dispatch({
    type: "ui",
    patch: {
      section: { kind: "all" },
      statusFilter: f.status,
      priorityFilter: f.priority,
      projectFilter: f.projectId,
      tagFilter: f.tag,
      overdueOnly: f.overdue,
      noDateOnly: f.noDate,
      search: f.search,
      sidebarOpen: false,
      paletteOpen: false
    }
  });
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { className: "glass-bar relative z-30 flex-none px-4 pb-3 pt-3 lg:px-7", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          className: "icon-btn lg:hidden",
          onClick: () => patch({ sidebarOpen: true }),
          "aria-label": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043C\u0435\u043D\u044E",
          "aria-controls": "app-sidebar",
          "aria-expanded": state.sidebarOpen,
          title: "\u041C\u0435\u043D\u044E",
          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Menu, { size: 18 })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { className: "font-display truncate text-[19px] font-bold leading-tight lg:text-[22px]", children: title }),
        subtitle && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "mt-0.5 truncate text-[13px]", style: { color: "var(--muted)" }, children: subtitle })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-none items-center gap-1.5", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: "icon-btn hidden sm:inline-grid",
            title: state.settings.sound ? "\u0417\u0432\u0443\u043A \u0432\u043A\u043B\u044E\u0447\u0451\u043D" : "\u0417\u0432\u0443\u043A \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D",
            "aria-label": state.settings.sound ? "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0437\u0432\u0443\u043A" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0437\u0432\u0443\u043A",
            "aria-pressed": state.settings.sound,
            onClick: () => dispatch({ type: "settings", patch: { sound: !state.settings.sound } }),
            children: state.settings.sound ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Volume2, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.VolumeX, { size: 16 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: "icon-btn",
            title: state.settings.theme === "dark" ? "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u0432\u0435\u0442\u043B\u0443\u044E \u0442\u0435\u043C\u0443" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0442\u0451\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443",
            "aria-label": state.settings.theme === "dark" ? "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u0432\u0435\u0442\u043B\u0443\u044E \u0442\u0435\u043C\u0443" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0442\u0451\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443",
            onClick: () => dispatch({ type: "settings", patch: { theme: state.settings.theme === "dark" ? "light" : "dark" } }),
            children: state.settings.theme === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Sun, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Moon, { size: 16 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: "icon-btn",
            title: "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434 (V)",
            "aria-label": "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434 (V)",
            style: { color: "var(--accent-text)", background: "color-mix(in srgb, var(--accent) 12%, transparent)" },
            onClick: () => patch({ voiceOpen: true }),
            children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Mic, { size: 16 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            className: "btn btn-outline hidden !h-10 !gap-2 !px-2.5 sm:inline-flex md:!px-3",
            title: "\u041F\u0430\u043B\u0438\u0442\u0440\u0430 \u043A\u043E\u043C\u0430\u043D\u0434 (Ctrl+K)",
            "aria-label": "\u041F\u0430\u043B\u0438\u0442\u0440\u0430 \u043A\u043E\u043C\u0430\u043D\u0434 (Ctrl+K)",
            onClick: () => patch({ paletteOpen: true, paletteMode: "all" }),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Command, { size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "hidden text-[13.5px] md:inline", style: { color: "var(--muted)" }, children: "\u041A\u043E\u043C\u0430\u043D\u0434\u044B" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "hidden lg:inline-flex", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Kbd, { children: "Ctrl K" }) })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "btn btn-accent !h-10", onClick: newTask, "aria-label": "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430 (N)", title: "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430 (N)", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Plus, { size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "hidden sm:inline", children: "\u0417\u0430\u0434\u0430\u0447\u0430" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "kbd hidden !border-black/20 !bg-black/10 lg:inline-flex", style: { color: "var(--accent-ink)" }, children: "N" })
        ] })
      ] })
    ] }),
    taskSection && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "relative min-w-[170px] flex-1 sm:max-w-[300px]", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Search, { size: 13, className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2", style: { color: "var(--faint)" } }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "input",
            {
              className: "input !h-10 !pl-8 !pr-8 text-[14px]",
              type: "search",
              "aria-label": "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0432\u0441\u0435\u043C \u0437\u0430\u0434\u0430\u0447\u0430\u043C",
              placeholder: "\u041F\u043E\u0438\u0441\u043A \u0432\u0435\u0437\u0434\u0435: \u0437\u0430\u0434\u0430\u0447\u0438, \u043F\u0440\u043E\u0435\u043A\u0442, \u0442\u0435\u0433\u2026",
              value: state.search,
              onChange: (e) => patch({ search: e.target.value })
            }
          ),
          state.search && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "button",
            {
              type: "button",
              className: "absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg",
              "aria-label": "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043F\u043E\u0438\u0441\u043A",
              title: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043F\u043E\u0438\u0441\u043A",
              onClick: () => patch({ search: "" }),
              children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.X, { size: 13, style: { color: "var(--muted)" } })
            }
          )
        ] }),
        sec.kind !== "someday" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "seg", role: "group", "aria-label": "\u0412\u0438\u0434 \u0437\u0430\u0434\u0430\u0447", children: VIEWS.map((v) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            onClick: () => api.setView(v.id),
            className: "seg-btn",
            "aria-pressed": state.view === v.id,
            title: v.label,
            "aria-label": "\u0412\u0438\u0434: " + v.label,
            children: [
              v.icon,
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: v.label })
            ]
          },
          v.id
        )) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "relative", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Flag, { size: 12, className: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2", style: { color: state.statusFilter ? "var(--accent-text)" : "var(--faint)" } }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "select",
            {
              className: "input !h-10 !w-auto !pl-7 text-[13.5px]",
              value: state.statusFilter ?? "",
              "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0441\u0442\u0430\u0442\u0443\u0441\u0443",
              onChange: (e) => patch({ statusFilter: e.target.value || null }),
              title: "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0441\u0442\u0430\u0442\u0443\u0441\u0443",
              style: state.statusFilter ? { borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)", color: "var(--accent-text)" } : void 0,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: "\u0412\u0441\u0435 \u0441\u0442\u0430\u0442\u0443\u0441\u044B" }),
                STATUS_ORDER.map((s) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: s, children: STATUS_META[s].label }, s))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "relative", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.ArrowUpDown, { size: 12, className: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2", style: { color: "var(--faint)" } }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "select",
            {
              className: "input !h-10 !w-auto !pl-7 text-[13.5px]",
              value: state.sort,
              "aria-label": "\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430",
              onChange: (e) => patch({ sort: e.target.value }),
              title: "\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "smart", children: "\u0423\u043C\u043D\u0430\u044F" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "priority", children: "\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "due", children: "\u0421\u0440\u043E\u043A \u0438\u043B\u0438 \u043F\u043B\u0430\u043D" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "created", children: "\u0421\u043E\u0437\u0434\u0430\u043D\u0430" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "manual", children: "\u0412\u0440\u0443\u0447\u043D\u0443\u044E" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            className: `btn !h-10 !px-2.5 ${filterCount > 0 || panel ? "btn-accent" : "btn-outline"}`,
            onClick: () => setPanel((v) => !v),
            "aria-expanded": panel,
            "aria-controls": panel ? "filter-panel" : void 0,
            "aria-label": `\u0424\u0438\u043B\u044C\u0442\u0440\u044B${filterCount ? `, \u0430\u043A\u0442\u0438\u0432\u043D\u043E: ${filterCount}` : ""}`,
            title: "\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442, \u043F\u0440\u043E\u0435\u043A\u0442, \u0442\u0435\u0433, \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0430, \u0431\u0435\u0437 \u0434\u0430\u0442\u044B",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.SlidersHorizontal, { size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "hidden sm:inline", children: "\u0424\u0438\u043B\u044C\u0442\u0440\u044B" }),
              filterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "grid h-5 min-w-5 place-items-center rounded-full px-1 font-mono text-[11px] font-bold", style: { background: "var(--accent)", color: "var(--accent-ink)" }, children: filterCount })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: "icon-btn !h-10 !w-10",
            title: state.showDone ? "\u0421\u043A\u0440\u044B\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435" : "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435",
            "aria-label": state.showDone ? "\u0421\u043A\u0440\u044B\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435" : "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435",
            "aria-pressed": !state.showDone,
            style: state.showDone ? void 0 : { color: "var(--accent-text)" },
            onClick: () => patch({ showDone: !state.showDone }),
            children: state.showDone ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Eye, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.EyeOff, { size: 15 })
          }
        )
      ] }),
      panel && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "div",
        {
          id: "filter-panel",
          className: "glass-soft anim-rise mt-2 flex flex-wrap items-center gap-2 rounded-2xl p-2.5",
          role: "region",
          "aria-label": "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0444\u0438\u043B\u044C\u0442\u0440\u044B",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "select",
              {
                className: "input !h-9 !w-auto text-[13px]",
                value: state.priorityFilter ?? "",
                "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0443",
                title: "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0443",
                onChange: (e) => patch({ priorityFilter: e.target.value ? Number(e.target.value) : null }),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: "\u041B\u044E\u0431\u043E\u0439 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442" }),
                  [1, 2, 3, 4].map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: p, children: PRIORITY_META[p].label }, p))
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "select",
              {
                className: "input !h-9 !w-auto text-[13px]",
                value: state.projectFilter ?? "",
                "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0443",
                title: "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0443",
                onChange: (e) => patch({ projectFilter: e.target.value || null }),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: "\u0412\u0441\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u044B" }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "none", children: "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }),
                  state.projects.filter((p) => !p.archived).map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: p.id, children: p.name }, p.id))
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "select",
              {
                className: "input !h-9 !w-auto text-[13px]",
                value: state.tagFilter ?? "",
                "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0442\u0435\u0433\u0443",
                title: "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0442\u0435\u0433\u0443",
                onChange: (e) => patch({ tagFilter: e.target.value || null }),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: "\u0412\u0441\u0435 \u0442\u0435\u0433\u0438" }),
                  tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value: t, children: [
                    "#",
                    t
                  ] }, t))
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: `btn !h-9 !text-[13px] ${state.overdueOnly ? "btn-accent" : "btn-outline"}`,
                "aria-pressed": state.overdueOnly,
                onClick: () => patch({ overdueOnly: !state.overdueOnly }),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Flag, { size: 12 }),
                  "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043D\u044B\u0435"
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: `btn !h-9 !text-[13px] ${state.noDateOnly ? "btn-accent" : "btn-outline"}`,
                "aria-pressed": state.noDateOnly,
                onClick: () => patch({ noDateOnly: !state.noDateOnly }),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.CalendarX, { size: 12 }),
                  "\u0411\u0435\u0437 \u0434\u0430\u0442\u044B"
                ]
              }
            ),
            filterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "btn btn-ghost !h-9 !text-[13px]", onClick: clearFilters, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.X, { size: 12 }),
                "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C"
              ] }),
              saveName === null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "btn btn-outline !h-9 !text-[13px]", onClick: () => setSaveName(""), children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Bookmark, { size: 12 }),
                "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u0430\u043A \u0441\u043F\u0438\u0441\u043E\u043A"
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "input",
                  {
                    autoFocus: true,
                    className: "input !h-9 !w-[160px] text-[13px]",
                    placeholder: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0441\u043F\u0438\u0441\u043A\u0430\u2026",
                    "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0443\u043C\u043D\u043E\u0433\u043E \u0441\u043F\u0438\u0441\u043A\u0430",
                    value: saveName,
                    onChange: (e) => setSaveName(e.target.value),
                    onKeyDown: (e) => {
                      if (e.key === "Enter") saveFilter();
                      if (e.key === "Escape") setSaveName(null);
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "btn btn-accent !h-9 !text-[13px]", onClick: saveFilter, children: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "icon-btn !h-9 !w-9", "aria-label": "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435", onClick: () => setSaveName(null), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.X, { size: 13 }) })
              ] })
            ] })
          ]
        }
      ),
      state.savedFilters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "mt-2 flex flex-wrap items-center gap-1.5", "aria-label": "\u0421\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0444\u0438\u043B\u044C\u0442\u0440\u044B", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "label mr-1 flex items-center gap-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Bookmark, { size: 11 }),
          "\u0421\u043F\u0438\u0441\u043A\u0438"
        ] }),
        state.savedFilters.map((f) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "chip inline-flex items-center gap-0.5", style: { background: "var(--bg-3)", color: "var(--text)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "rounded-md px-1 text-left hover:underline", title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0439 \u0444\u0438\u043B\u044C\u0442\u0440", onClick: () => applyFilter(f), children: f.name }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "button",
            {
              type: "button",
              className: "grid h-5 w-5 place-items-center rounded-full opacity-70 hover:opacity-100",
              "aria-label": `\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u043F\u0438\u0441\u043E\u043A ${f.name}`,
              title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u043F\u0438\u0441\u043E\u043A",
              onClick: () => dispatch({ type: "savedFilter/delete", id: f.id }),
              children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.Trash2, { size: 10 })
            }
          )
        ] }, f.id))
      ] }),
      state.search.trim() && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "mt-1.5 text-[12px]", style: { color: "var(--muted)" }, "aria-live": "polite", children: [
        "\u0413\u043B\u043E\u0431\u0430\u043B\u044C\u043D\u044B\u0439 \u043F\u043E\u0438\u0441\u043A \u043F\u043E \u0432\u0441\u0435\u043C \u0437\u0430\u0434\u0430\u0447\u0430\u043C \u0438 \u0440\u0430\u0437\u0434\u0435\u043B\u0430\u043C: \xAB",
        state.search.trim(),
        "\xBB"
      ] })
    ] })
  ] });
}
var import_react4, import_lucide_react3, import_jsx_runtime4, VIEWS;
var init_TopBar = __esm({
  "src/components/TopBar.tsx"() {
    "use strict";
    import_react4 = require("react");
    import_lucide_react3 = require("lucide-react");
    init_store();
    init_types();
    init_ui();
    import_jsx_runtime4 = require("react/jsx-runtime");
    VIEWS = [
      { id: "list", icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.List, { size: 14 }), label: "\u0421\u043F\u0438\u0441\u043E\u043A" },
      { id: "kanban", icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.SquareKanban, { size: 14 }), label: "\u0414\u043E\u0441\u043A\u0430" },
      { id: "calendar", icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.CalendarDays, { size: 14 }), label: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C" },
      { id: "timeline", icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react3.GanttChart, { size: 14 }), label: "\u0422\u0430\u0439\u043C\u043B\u0430\u0439\u043D" }
    ];
  }
});

// src/components/Extras.tsx
function BulkBar() {
  const { state, dispatch, api } = useStore();
  const ids = state.selection;
  const [tag, setTag] = (0, import_react5.useState)("");
  const [removeTag, setRemoveTag] = (0, import_react5.useState)("");
  if (!ids.length) return null;
  const selectedTasks = state.tasks.filter((t) => ids.includes(t.id));
  const tagsAmong = [...new Set(selectedTasks.flatMap((t) => t.tags))].sort();
  const today = startOfDay(Date.now());
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    "div",
    {
      role: "toolbar",
      "aria-label": "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0441 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u043C\u0438",
      className: "glass-sheet anim-rise fixed bottom-4 left-1/2 z-[50] flex w-max max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 p-3",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { className: "px-1 text-[14px]", children: [
          "\u0412\u044B\u0431\u0440\u0430\u043D\u043E: ",
          ids.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "btn btn-accent !h-9 !text-[13px]", onClick: () => dispatch({ type: "tasks/done", ids }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.Check, { size: 14 }),
          "\u0413\u043E\u0442\u043E\u0432\u043E"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-auto text-[13px]",
            value: "",
            "aria-label": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u0441\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0442\u0430\u0442\u0443\u0441",
            title: "\u0421\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0442\u0430\u0442\u0443\u0441",
            onChange: (e) => {
              if (e.target.value) dispatch({ type: "tasks/status", ids, status: e.target.value });
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u0421\u0442\u0430\u0442\u0443\u0441\u2026" }),
              STATUS_ORDER.map((s) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: s, children: STATUS_META[s].label }, s))
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-auto text-[13px]",
            value: "",
            "aria-label": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u0441\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442",
            title: "\u0421\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442",
            onChange: (e) => {
              if (e.target.value) dispatch({ type: "tasks/patch", ids, patch: { priority: Number(e.target.value) } });
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u2026" }),
              [1, 2, 3, 4].map((p) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: p, children: PRIORITY_META[p].label }, p))
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-auto text-[13px]",
            value: "",
            "aria-label": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438",
            title: "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438",
            onChange: (e) => {
              const v = e.target.value;
              if (v === "today") dispatch({ type: "tasks/move", ids, days: 0 });
              else if (v === "tomorrow") dispatch({ type: "tasks/move", ids, days: 1 });
              else if (v === "week") dispatch({ type: "tasks/move", ids, days: 7 });
              else if (v === "none") dispatch({ type: "tasks/move", ids, days: null });
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438\u2026" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "today", children: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "tomorrow", children: "\u0417\u0430\u0432\u0442\u0440\u0430" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "week", children: "\u0427\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "none", children: "\u0411\u0435\u0437 \u0441\u0440\u043E\u043A\u0430" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-auto text-[13px]",
            value: "",
            "aria-label": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043D\u0430 \u0434\u0435\u043D\u044C",
            title: "\u041F\u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0432 \u043F\u043B\u0430\u043D",
            onChange: (e) => {
              const v = e.target.value;
              if (v === "today") dispatch({ type: "task/plan", ids, planDate: today });
              else if (v === "tomorrow") dispatch({ type: "task/plan", ids, planDate: addDays(today, 1) });
              else if (v === "none") dispatch({ type: "task/plan", ids, planDate: null });
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u0412 \u043F\u043B\u0430\u043D\u2026" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "today", children: "\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "tomorrow", children: "\u041D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "none", children: "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u043F\u043B\u0430\u043D\u0430" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-[150px] text-[13px]",
            value: "",
            "aria-label": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u043F\u0435\u0440\u0435\u043C\u0435\u0441\u0442\u0438\u0442\u044C \u0432 \u043F\u0440\u043E\u0435\u043A\u0442",
            title: "\u041F\u0435\u0440\u0435\u043C\u0435\u0441\u0442\u0438\u0442\u044C \u0432 \u043F\u0440\u043E\u0435\u043A\u0442",
            onChange: (e) => {
              if (e.target.value) dispatch({ type: "tasks/patch", ids, patch: { projectId: e.target.value === "none" ? null : e.target.value } });
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", disabled: true, children: "\u0412 \u043F\u0440\u043E\u0435\u043A\u0442\u2026" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "none", children: "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }),
              state.projects.filter((p) => !p.archived).map((p) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: p.id, children: p.name }, p.id))
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            className: "input !h-9 !w-[110px] text-[13px]",
            placeholder: "+ \u0442\u0435\u0433 \u23CE",
            "aria-label": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u0433 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u043C",
            value: tag,
            onChange: (e) => setTag(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter" && tag.trim()) {
                e.preventDefault();
                dispatch({ type: "tasks/tags", ids, add: tag.trim() });
                setTag("");
              }
            }
          }
        ),
        tagsAmong.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-auto text-[13px]",
            value: removeTag,
            "aria-label": "\u0421\u043D\u044F\u0442\u044C \u0442\u0435\u0433 \u0441 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0445",
            title: "\u0421\u043D\u044F\u0442\u044C \u0442\u0435\u0433",
            onChange: (e) => {
              setRemoveTag(e.target.value);
              if (e.target.value) {
                dispatch({ type: "tasks/tags", ids, remove: e.target.value });
                setRemoveTag("");
              }
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u0421\u043D\u044F\u0442\u044C \u0442\u0435\u0433\u2026" }),
              tagsAmong.map((t) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("option", { value: t, children: [
                "#",
                t
              ] }, t))
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "select",
          {
            className: "input !h-9 !w-auto text-[13px]",
            value: "",
            "aria-label": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u043F\u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435",
            title: "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435",
            onChange: (e) => {
              const v = e.target.value;
              if (v === "15") dispatch({ type: "tasks/patch", ids, patch: { reminderAt: Date.now() + 15 * 6e4, reminderMin: null } });
              else if (v === "60") dispatch({ type: "tasks/patch", ids, patch: { reminderAt: Date.now() + 60 * 6e4, reminderMin: null } });
              else if (v === "none") dispatch({ type: "tasks/patch", ids, patch: { reminderAt: null, reminderRepeatMin: null } });
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C\u2026" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "15", children: "\u0427\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "60", children: "\u0427\u0435\u0440\u0435\u0437 \u0447\u0430\u0441" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "none", children: "\u0423\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "btn btn-danger !h-9 !text-[13px]", onClick: () => {
          api.deleteTasks(ids);
          dispatch({ type: "ui", patch: { selection: [] } });
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.Trash2, { size: 14 }),
          "\u0423\u0434\u0430\u043B\u0438\u0442\u044C"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "icon-btn !h-9 !w-9", "aria-label": "\u0421\u043D\u044F\u0442\u044C \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435", title: "\u0421\u043D\u044F\u0442\u044C \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435", onClick: () => dispatch({ type: "ui", patch: { selection: [] } }), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.X, { size: 16 }) })
      ]
    }
  );
}
function Editor() {
  const { state } = useStore();
  const target = state.editor;
  if (!target) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EditorForm, {}, target.kind === "project" ? target.id : target.name);
}
function EditorForm() {
  const { state, dispatch } = useStore();
  const target = state.editor;
  const project = target.kind === "project" ? state.projects.find((p) => p.id === target.id) : void 0;
  const [name, setName] = (0, import_react5.useState)(target.kind === "tag" ? target.name : project?.name ?? "");
  const [color, setColor] = (0, import_react5.useState)(project?.color ?? COLORS2[0]);
  const [icon, setIcon] = (0, import_react5.useState)(project?.icon ?? "folder");
  const [description, setDescription] = (0, import_react5.useState)(project?.description ?? "");
  const [goal, setGoal] = (0, import_react5.useState)(project?.goal ?? "");
  const [deadline, setDeadline] = (0, import_react5.useState)(project?.deadline ? toLocalDate(project.deadline) : "");
  const [archived, setArchived] = (0, import_react5.useState)(!!project?.archived);
  const close = () => dispatch({ type: "ui", patch: { editor: null } });
  const save = () => {
    const clean = name.trim();
    if (!clean) return;
    if (target.kind === "project") {
      dispatch({
        type: "project/update",
        id: target.id,
        patch: {
          name: clean,
          color,
          icon,
          description: description.trim(),
          goal: goal.trim(),
          deadline: deadline ? endOfDay(parseLocalDate(deadline)) : null,
          archived
        }
      });
    } else {
      const tag = clean.replace(/^#/, "").toLowerCase().replace(/\s+/g, "-");
      if (tag !== target.name) dispatch({ type: "tag/rename", from: target.name, to: tag });
    }
    close();
  };
  const remove = () => {
    if (target.kind === "project") dispatch({ type: "project/delete", id: target.id });
    else dispatch({ type: "tag/rename", from: target.name, to: null });
    close();
  };
  const ordered = state.projects.slice().sort((x, y) => (x.order ?? 1e12) - (y.order ?? 1e12));
  const pos = project ? ordered.findIndex((p) => p.id === project.id) : -1;
  const move = (dir) => {
    if (project) dispatch({ type: "project/move", id: project.id, dir });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Modal, { open: true, onClose: close, width: 460, label: target.kind === "project" ? "\u041F\u0440\u043E\u0435\u043A\u0442" : "\u0422\u0435\u0433", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "space-y-3 overflow-y-auto p-5", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex items-center", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "flex-1 text-[17px] font-extrabold", children: target.kind === "project" ? "\u041F\u0440\u043E\u0435\u043A\u0442" : "\u0422\u0435\u0433" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CloseBtn, { onClick: close })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      "input",
      {
        autoFocus: true,
        className: "input",
        "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
        placeholder: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
        value: name,
        onChange: (e) => setName(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter") save();
        }
      }
    ),
    target.kind === "project" && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "label mb-1 block", htmlFor: "ed-goal", children: "\u0426\u0435\u043B\u044C \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { id: "ed-goal", className: "input", placeholder: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440: \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0441\u0430\u0439\u0442 \u043A \u043C\u0430\u0440\u0442\u0443", value: goal, onChange: (e) => setGoal(e.target.value) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "label mb-1 block", htmlFor: "ed-desc", children: "\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("textarea", { id: "ed-desc", className: "input min-h-[64px]", placeholder: "\u0417\u0430\u0447\u0435\u043C \u044D\u0442\u043E\u0442 \u043F\u0440\u043E\u0435\u043A\u0442 \u0438 \u0447\u0442\u043E \u0432 \u043D\u0451\u043C \u0432\u0430\u0436\u043D\u043E\u2026", value: description, onChange: (e) => setDescription(e.target.value) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "grid grid-cols-2 items-end gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "label mb-1 block", htmlFor: "ed-deadline", children: "\u0421\u0440\u043E\u043A \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { id: "ed-deadline", type: "date", className: "input", value: deadline, onChange: (e) => setDeadline(e.target.value) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex items-center gap-3 pb-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Toggle, { checked: archived, onChange: setArchived, label: "\u0412 \u0430\u0440\u0445\u0438\u0432\u0435" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "text-[13.5px]", children: "\u0412 \u0430\u0440\u0445\u0438\u0432\u0435" }),
          project && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ml-auto flex gap-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "icon-btn !h-8 !w-8 border", style: { borderColor: "var(--line)" }, disabled: pos <= 0, "aria-label": "\u0412\u044B\u0448\u0435 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435", title: "\u0412\u044B\u0448\u0435 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435", onClick: () => move(-1), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.ArrowUp, { size: 13 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "icon-btn !h-8 !w-8 border", style: { borderColor: "var(--line)" }, disabled: pos < 0 || pos >= ordered.length - 1, "aria-label": "\u041D\u0438\u0436\u0435 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435", title: "\u041D\u0438\u0436\u0435 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435", onClick: () => move(1), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.ArrowDown, { size: 13 }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "label mb-1.5", children: "\u0426\u0432\u0435\u0442" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "flex flex-wrap gap-2", children: COLORS2.map((c) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            "aria-label": "\u0426\u0432\u0435\u0442 " + c,
            "aria-pressed": color === c,
            className: "h-8 w-8 rounded-full",
            style: { background: c, outline: color === c ? "3px solid var(--text)" : "none", outlineOffset: 2 },
            onClick: () => setColor(c)
          },
          c
        )) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "label mb-1.5", children: "\u0417\u043D\u0430\u0447\u043E\u043A" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "flex gap-2", children: Object.entries(ICONS2).map(([id, Icon]) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            "aria-label": "\u0417\u043D\u0430\u0447\u043E\u043A " + id,
            "aria-pressed": icon === id,
            className: "icon-btn border",
            style: icon === id ? { background: "var(--bg-3)", color: "var(--text)", borderColor: "var(--line-2)" } : { borderColor: "var(--line)" },
            onClick: () => setIcon(id),
            children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { size: 18 })
          },
          id
        )) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex gap-2 pt-1", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "btn btn-danger", onClick: remove, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.Trash2, { size: 15 }),
        "\u0423\u0434\u0430\u043B\u0438\u0442\u044C"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "flex-1" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "btn btn-accent", onClick: save, children: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C" })
    ] })
  ] }) });
}
function Alerts() {
  const { state, api } = useStore();
  const locked = state.folder.status === "locked";
  if (!state.saveError && !locked) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { role: "alert", className: "flex flex-wrap items-center gap-3 px-5 py-2 text-[14px] font-bold", style: { background: "color-mix(in srgb, var(--warn) 14%, var(--bg-2))" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.AlertTriangle, { size: 17, style: { color: "var(--warn)" } }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "flex-1", children: state.saveError ? "\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442\u0441\u044F: \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435 \u043F\u0435\u0440\u0435\u043F\u043E\u043B\u043D\u0435\u043D\u043E \u0438\u043B\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E." : `\u041A\u043E\u043F\u0438\u0438 \u0432 \u043F\u0430\u043F\u043A\u0443 \xAB${state.folder.name}\xBB \u043F\u0440\u0438\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u044B: \u043D\u0443\u0436\u043D\u043E \u0440\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F.` }),
    state.saveError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "btn btn-accent", onClick: () => api.createBackup(false, true), children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react4.CalendarClock, { size: 14 }),
      "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u043A\u043E\u043F\u0438\u044E"
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "btn btn-accent", onClick: () => void api.folderAction("unlock"), children: "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C" })
  ] });
}
var import_react5, import_lucide_react4, import_jsx_runtime5, MOVES, COLORS2, ICONS2, toLocalDate, parseLocalDate;
var init_Extras = __esm({
  "src/components/Extras.tsx"() {
    "use strict";
    import_react5 = require("react");
    import_lucide_react4 = require("lucide-react");
    init_types();
    init_store();
    init_date();
    init_ui();
    import_jsx_runtime5 = require("react/jsx-runtime");
    MOVES = [
      { days: 0, label: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F" },
      { days: 1, label: "\u0417\u0430\u0432\u0442\u0440\u0430" },
      { days: 7, label: "\u0427\u0435\u0440\u0435\u0437 \u043D\u0435\u0434\u0435\u043B\u044E" },
      { days: null, label: "\u0411\u0435\u0437 \u0441\u0440\u043E\u043A\u0430" }
    ];
    COLORS2 = ["#2f62e8", "#15915f", "#d9480f", "#7c3aed", "#b45309", "#0891b2", "#be185d", "#64748b"];
    ICONS2 = { folder: import_lucide_react4.Folder, briefcase: import_lucide_react4.Briefcase, home: import_lucide_react4.Home, heart: import_lucide_react4.Heart, book: import_lucide_react4.BookOpen };
    toLocalDate = (ms) => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    parseLocalDate = (v) => {
      const [y, m, d] = v.split("-").map(Number);
      return new Date(y, m - 1, d).getTime();
    };
  }
});

// src/components/Welcome.tsx
function Welcome() {
  const { state, dispatch } = useStore();
  const hasDemo = state.tasks.some((t) => t.demo);
  const [hidden, setHidden] = (0, import_react6.useState)(() => storage.getItem(KEY) === "1");
  const show = (v) => {
    setHidden(!v);
    storage.setItem(KEY, v ? "0" : "1");
  };
  if (hidden) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "mb-2 flex justify-end", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { className: "btn btn-ghost !h-8 !text-[13px]", onClick: () => show(true), children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_lucide_react5.CircleHelp, { size: 15 }),
      "\u041A\u0430\u043A \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C\u0441\u044F"
    ] }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "card mb-4 p-4", "aria-label": "\u041A\u0430\u043A \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C\u0441\u044F", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mb-3 flex items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { className: "text-[16px] font-extrabold", children: "\u041A\u0430\u043A \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C\u0441\u044F" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "icon-btn ml-auto", onClick: () => show(false), "aria-label": "\u0421\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_lucide_react5.X, { size: 16 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4", children: STEPS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "rounded-xl p-3", style: { background: "var(--bg-3)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mb-1 flex items-center gap-2 font-extrabold", style: { color: "var(--accent-text)" }, children: [
        s.icon,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-[14px]", style: { color: "var(--text)" }, children: s.title })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "text-[13px] leading-snug", style: { color: "var(--muted)" }, children: s.text })
    ] }, s.title)) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-accent", onClick: () => show(false), children: "\u041F\u043E\u043D\u044F\u0442\u043D\u043E" }),
      hasDemo && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-outline", onClick: () => dispatch({ type: "demo/remove" }), children: "\u0423\u0431\u0440\u0430\u0442\u044C \u043F\u0440\u0438\u043C\u0435\u0440\u044B" }),
      state.tasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-outline", onClick: () => dispatch({ type: "demo/load" }), children: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u043F\u0440\u0438\u043C\u0435\u0440\u0430\u0445" })
    ] })
  ] });
}
var import_react6, import_lucide_react5, import_jsx_runtime6, KEY, STEPS;
var init_Welcome = __esm({
  "src/components/Welcome.tsx"() {
    "use strict";
    init_storage();
    import_react6 = require("react");
    import_lucide_react5 = require("lucide-react");
    init_store();
    import_jsx_runtime6 = require("react/jsx-runtime");
    KEY = "fokus-welcome-hidden";
    STEPS = [
      { icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_lucide_react5.Plus, { size: 18 }), title: "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0443", text: "\u041D\u0430\u043F\u0438\u0448\u0438\u0442\u0435 \u0432 \u043F\u043E\u043B\u0435 \u043D\u0438\u0436\u0435, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 \xAB\u041A\u0443\u043F\u0438\u0442\u044C \u0445\u043B\u0435\u0431 \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 18:00\xBB, \u0438 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 Enter." },
      { icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_lucide_react5.CircleCheck, { size: 18 }), title: "\u041E\u0442\u043C\u0435\u0447\u0430\u0439\u0442\u0435 \u0433\u043E\u0442\u043E\u0432\u043E\u0435", text: "\u041A\u0440\u0443\u0436\u043E\u043A \u0441\u043B\u0435\u0432\u0430 \u043E\u0442 \u0437\u0430\u0434\u0430\u0447\u0438 \u0437\u0430\u0432\u0435\u0440\u0448\u0430\u0435\u0442 \u0435\u0451. \u0429\u0435\u043B\u0447\u043E\u043A \u043F\u043E \u0441\u0430\u043C\u043E\u0439 \u0437\u0430\u0434\u0430\u0447\u0435 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u0434\u0435\u0442\u0430\u043B\u0438." },
      { icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_lucide_react5.SquareKanban, { size: 18 }), title: "\u0421\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u043F\u043E-\u0440\u0430\u0437\u043D\u043E\u043C\u0443", text: "\u0421\u0432\u0435\u0440\u0445\u0443 \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u044E\u0442\u0441\u044F \u0441\u043F\u0438\u0441\u043E\u043A, \u0434\u043E\u0441\u043A\u0430, \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C (\u043C\u0435\u0441\u044F\u0446, \u043D\u0435\u0434\u0435\u043B\u044F, \u0434\u0435\u043D\u044C) \u0438 \u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D." },
      { icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_lucide_react5.Timer, { size: 18 }), title: "\u0421\u043E\u0441\u0440\u0435\u0434\u043E\u0442\u043E\u0447\u044C\u0442\u0435\u0441\u044C", text: "\u0422\u0430\u0439\u043C\u0435\u0440 \u0432\u043D\u0438\u0437\u0443 \u0441\u043B\u0435\u0432\u0430 \u043F\u043E\u043C\u043E\u0436\u0435\u0442 \u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C \u043E\u0442\u0440\u0435\u0437\u043A\u0430\u043C\u0438 \u043F\u043E 25 \u043C\u0438\u043D\u0443\u0442." }
    ];
  }
});

// src/components/QuickAdd.tsx
function QuickAdd({ inputRef }) {
  const { dispatch, api } = useStore();
  const [text, setText] = (0, import_react7.useState)("");
  const [focused, setFocused] = (0, import_react7.useState)(false);
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const localRef = (0, import_react7.useRef)(null);
  const ref = inputRef ?? localRef;
  const parsed = (0, import_react7.useMemo)(() => text.trim() ? parseTask(text) : null, [text]);
  const command = (0, import_react7.useMemo)(() => text.trim() ? parseCommand(text) : null, [text]);
  const submit = async () => {
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      const r = await api.handleVoiceText(t);
      if (r.kind === "task") playClick();
      setText("");
    } finally {
      setBusy(false);
    }
  };
  const chips = [];
  if (parsed && !command) {
    if (parsed.due) chips.push(
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p3) 14%, transparent)", color: "var(--p3)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.CalendarClock, { size: 10 }),
        humanDue(parsed.due, parsed.hasTime).text
      ] }, "d")
    );
    if (parsed.priority < 4) chips.push(
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: `color-mix(in srgb, ${PRIORITY_META[parsed.priority].color} 14%, transparent)`, color: PRIORITY_META[parsed.priority].color }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Flag, { size: 10 }),
        PRIORITY_META[parsed.priority].label
      ] }, "p")
    );
    if (parsed.project) chips.push(
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--ok) 14%, transparent)", color: "var(--ok)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.FolderOpen, { size: 10 }),
        parsed.project
      ] }, "pr")
    );
    for (const tag of parsed.tags) chips.push(
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Hash, { size: 10 }),
        tag
      ] }, "t" + tag)
    );
    if (parsed.recurrence) chips.push(
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent-text)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Repeat, { size: 10 }),
        RECURRENCE_LABEL(parsed.recurrence)
      ] }, "r")
    );
    if (parsed.estimateMin) chips.push(
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Hourglass, { size: 10 }),
        fmtMin(parsed.estimateMin)
      ] }, "e")
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "card relative z-20 mb-4 overflow-visible p-1.5 transition-shadow", style: focused ? { borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)", boxShadow: "0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent)" } : void 0, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "grid h-8 w-8 flex-none place-items-center rounded-lg", style: { background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent-text)" }, children: command ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Terminal, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Plus, { size: 15 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "input",
        {
          ref,
          className: "h-9 min-w-0 flex-1 bg-transparent text-[15px] outline-none",
          style: { color: "var(--text)" },
          placeholder: "\u0427\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u0442\u044C? \u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440: \u043F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0432 \u0431\u0430\u043D\u043A \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 15:00",
          value: text,
          onChange: (e) => setText(e.target.value),
          onFocus: () => setFocused(true),
          onBlur: () => setTimeout(() => setFocused(false), 150),
          onKeyDown: (e) => {
            if (e.key === "Enter") void submit();
            if (e.key === "Escape") {
              setText("");
              e.target.blur();
            }
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { className: "icon-btn !h-8 !w-8", title: "\u0413\u043E\u043B\u043E\u0441\u043E\u043C", onClick: () => dispatch({ type: "ui", patch: { voiceOpen: true } }), children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Mic, { size: 14 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { className: "btn btn-accent !h-8 !px-3 !text-[13.5px]", onClick: () => void submit(), disabled: !text.trim() || busy, style: !text.trim() || busy ? { opacity: 0.4 } : void 0, children: [
        busy ? "\u2026" : command ? "\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C" : "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C",
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.CornerDownLeft, { size: 11 })
      ] })
    ] }),
    (chips.length > 0 || command) && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "flex flex-wrap items-center gap-1.5 border-t px-2.5 py-2 anim-fade", style: { borderColor: "var(--line)" }, children: command ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react6.Terminal, { size: 10 }),
      "\u041A\u043E\u043C\u0430\u043D\u0434\u0430 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D\u0430 \xB7 Enter \u2014 \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C"
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "font-mono text-[11px] uppercase tracking-wider", style: { color: "var(--faint)" }, children: "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D\u043E:" }),
      chips,
      parsed?.title && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: [
        "\xAB",
        parsed.title,
        "\xBB"
      ] })
    ] }) }),
    !text && focused && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "flex flex-wrap items-center gap-1.5 border-t px-2.5 py-2 anim-fade", style: { borderColor: "var(--line)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "font-mono text-[11px] uppercase tracking-wider", style: { color: "var(--faint)" }, children: "\u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0438:" }),
      EXAMPLES.map((e) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "button",
        {
          className: "chip cursor-pointer transition-transform hover:scale-105",
          style: { background: "var(--bg-3)", color: "var(--muted)" },
          onMouseDown: (ev) => {
            ev.preventDefault();
            setText((t) => (t ? t + " " : "") + e);
            ref.current?.focus();
          },
          children: e
        },
        e
      )),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ml-auto hidden font-mono text-[11px] sm:inline", style: { color: "var(--faint)" }, children: "\xAB\u0441\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E\xBB \xB7 \xAB\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F\xBB" })
    ] })
  ] });
}
var import_react7, import_lucide_react6, import_jsx_runtime7, EXAMPLES;
var init_QuickAdd = __esm({
  "src/components/QuickAdd.tsx"() {
    "use strict";
    import_react7 = require("react");
    import_lucide_react6 = require("lucide-react");
    init_store();
    init_parser();
    init_date();
    init_types();
    init_sound();
    import_jsx_runtime7 = require("react/jsx-runtime");
    EXAMPLES = ["\u0437\u0430\u0432\u0442\u0440\u0430 \u0432 15:00", "p1", "#\u0434\u043E\u043C", "\u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0420\u0430\u0431\u043E\u0442\u0430", "\u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C", "\u043D\u0430 2 \u0447\u0430\u0441\u0430"];
  }
});

// src/components/TaskDrawer.tsx
function editSubs(subs, id, fn) {
  const out = [];
  for (const s of subs) {
    if (s.id === id) {
      const r = fn(s);
      if (r) out.push(r);
    } else out.push({ ...s, children: editSubs(s.children, id, fn) });
  }
  return out;
}
function SubEditor({ subs, onChange, depth = 0 }) {
  const update = (id, fn) => onChange(editSubs(subs, id, fn));
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: depth > 0 ? "ml-4 border-l pl-3" : "", style: depth > 0 ? { borderColor: "var(--line)" } : void 0, children: subs.map((s) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "mb-1", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "group flex items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "button",
        {
          type: "button",
          className: "grid h-[16px] w-[16px] flex-none place-items-center rounded-[5px] border transition-colors",
          style: { borderColor: s.done ? "var(--ok)" : "var(--line-2)", background: s.done ? "var(--ok)" : "transparent" },
          "aria-label": s.done ? `\u0421\u043D\u044F\u0442\u044C \u043E\u0442\u043C\u0435\u0442\u043A\u0443: ${s.title || "\u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0430"}` : `\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0443: ${s.title || "\u0431\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F"}`,
          "aria-pressed": s.done,
          onClick: () => update(s.id, (x) => ({ ...x, done: !x.done })),
          children: s.done && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("svg", { width: "9", height: "9", viewBox: "0 0 12 12", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M2 6.5L4.5 9L10 3", stroke: "var(--bg)", strokeWidth: "2", fill: "none", strokeLinecap: "round" }) })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "input",
        {
          className: "min-w-0 flex-1 bg-transparent text-[14px] outline-none",
          style: { color: s.done ? "var(--faint)" : "var(--text)", textDecoration: s.done ? "line-through" : "none" },
          value: s.title,
          "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438",
          placeholder: "\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0430\u2026 (Enter \u2014 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F)",
          ref: (el) => {
            if (el && focusNext === s.id) {
              focusNext = null;
              el.focus();
            }
          },
          onKeyDown: (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            focusNext = uid();
            const at = subs.findIndex((x) => x.id === s.id) + 1;
            onChange([...subs.slice(0, at), { id: focusNext, title: "", done: false, children: [] }, ...subs.slice(at)]);
          },
          onChange: (e) => update(s.id, (x) => ({ ...x, title: e.target.value }))
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "button",
        {
          type: "button",
          className: "icon-btn !h-6 !w-6 opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
          title: "\u0412\u043B\u043E\u0436\u0435\u043D\u043D\u0430\u044F \u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0430",
          "aria-label": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u0443\u044E \u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0443",
          onClick: () => update(s.id, (x) => ({ ...x, children: [...x.children, { id: uid(), title: "", done: false, children: [] }] })),
          children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Plus, { size: 11 })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "button",
        {
          type: "button",
          className: "icon-btn !h-6 !w-6 opacity-0 hover:!text-[var(--danger)] group-hover:opacity-100 focus-visible:opacity-100",
          title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
          "aria-label": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0443",
          onClick: () => update(s.id, () => null),
          children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.X, { size: 11 })
        }
      )
    ] }),
    s.children.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(SubEditor, { subs: s.children, depth: depth + 1, onChange: (ch) => update(s.id, (x) => ({ ...x, children: ch })) })
  ] }, s.id)) });
}
function TaskDrawer() {
  const { state, dispatch, api } = useStore();
  const isNew = state.selectedTaskId === "new";
  const existing = state.tasks.find((t) => t.id === state.selectedTaskId);
  const open = isNew || !!existing;
  const blank = (0, import_react8.useMemo)(() => ({
    id: uid(),
    title: "",
    notes: "",
    status: "todo",
    priority: 4,
    projectId: state.section.kind === "project" ? state.section.id : null,
    tags: state.section.kind === "tag" ? [state.section.name] : [],
    due: null,
    hasTime: false,
    reminderMin: null,
    reminderAt: null,
    reminderRepeatMin: null,
    recurrence: null,
    estimateMin: null,
    // «Сегодня» — это план на сегодня, а не дедлайн.
    planDate: state.section.kind === "today" ? startOfDay(Date.now()) : null,
    startDate: null,
    subtasks: [],
    createdAt: Date.now(),
    completedAt: null,
    archived: false,
    deletedAt: null,
    order: -Date.now(),
    trackedSec: 0,
    entries: [],
    rescheduleCount: 0,
    ...state.capture ?? {}
  }), [state.selectedTaskId, state.capture]);
  const [draft, setDraft] = (0, import_react8.useState)(blank);
  (0, import_react8.useEffect)(() => {
    if (isNew) setDraft(blank);
  }, [isNew, blank]);
  const task = isNew ? draft : existing;
  const [tagInput, setTagInput] = (0, import_react8.useState)("");
  const [now, setNow] = (0, import_react8.useState)(Date.now());
  const tracking = task ? isTracking(task) : false;
  (0, import_react8.useEffect)(() => {
    if (!tracking) return;
    const h = setInterval(() => setNow(Date.now()), 1e3);
    return () => clearInterval(h);
  }, [tracking]);
  const panelRef = (0, import_react8.useRef)(null);
  const prevFocus = (0, import_react8.useRef)(null);
  const wasOpen = (0, import_react8.useRef)(false);
  if (open && !wasOpen.current) prevFocus.current = document.activeElement;
  wasOpen.current = open;
  (0, import_react8.useEffect)(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = () => panel ? Array.from(
      panel.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ) : [];
    if (panel && !panel.contains(document.activeElement)) panel.focus();
    const h = (e) => {
      if (e.key === "Escape") {
        dispatch({ type: "ui", patch: { selectedTaskId: null, capture: null } });
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("keydown", h);
      const prev = prevFocus.current;
      if (prev && prev.isConnected) prev.focus?.();
    };
  }, [open, dispatch]);
  if (!open || !task) return null;
  const patch = (p) => {
    if (isNew) setDraft((d) => ({ ...d, ...p }));
    else dispatch({ type: "task/update", id: task.id, patch: p });
  };
  const close = () => dispatch({ type: "ui", patch: { selectedTaskId: null, capture: null } });
  const today = startOfDay(Date.now());
  const create = () => {
    if (!draft.title.trim()) {
      api.toast("\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438", "warn");
      return;
    }
    const minOrder = Math.min(0, ...state.tasks.map((t) => t.order));
    api.addTask({ ...draft, title: draft.title.trim(), order: minOrder - 1 });
    api.toast(`\u0421\u043E\u0437\u0434\u0430\u043D\u043E: ${draft.title.trim()}`, "ok");
    close();
  };
  const setRec = (kind) => {
    if (kind === "none") patch({ recurrence: null });
    else if (kind === "custom") patch({ recurrence: { kind: "custom", interval: task.recurrence?.interval ?? 3 } });
    else if (kind === "weekly") patch({ recurrence: { kind: "weekly", weekdays: task.recurrence?.weekdays?.length ? task.recurrence.weekdays : [0] } });
    else if (kind === "monthly") patch({ recurrence: { kind: "monthly", monthDay: task.recurrence?.monthDay ?? new Date(task.due ?? Date.now()).getDate() } });
    else patch({ recurrence: { kind } });
  };
  const patchRec = (p) => {
    if (task.recurrence) patch({ recurrence: { ...task.recurrence, ...p } });
  };
  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "").toLowerCase();
    if (t && !task.tags.includes(t)) patch({ tags: [...task.tags, t] });
    setTagInput("");
  };
  const setPlan = (day) => patch({ planDate: day === null ? null : startOfDay(day) });
  const openEntry = task.entries.find((e) => !e.end);
  const liveSec = task.trackedSec + (openEntry ? Math.round((now - openEntry.start) / 1e3) : 0);
  const r = task.recurrence;
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "anim-fade fixed inset-0 z-[55] bg-black/40 lg:bg-black/25", style: { background: "var(--scrim)" }, onClick: close }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
      "aside",
      {
        ref: panelRef,
        tabIndex: -1,
        className: "glass-drawer anim-drawer fixed inset-y-0 right-0 z-[60] flex w-full max-w-[440px] flex-col outline-none",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": isNew ? "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430" : `\u0417\u0430\u0434\u0430\u0447\u0430: ${task.title}`,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-2 border-b px-5 py-3.5", style: { borderColor: "var(--line)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "chip", style: { background: `color-mix(in srgb, ${STATUS_META[task.status].color} 15%, transparent)`, color: STATUS_META[task.status].color }, children: STATUS_META[task.status].short }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
              "#",
              task.id.slice(0, 8)
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ml-auto" }),
            !isNew && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "icon-btn", title: task.archived ? "\u0418\u0437 \u0430\u0440\u0445\u0438\u0432\u0430" : "\u0412 \u0430\u0440\u0445\u0438\u0432", "aria-label": task.archived ? "\u0412\u0435\u0440\u043D\u0443\u0442\u044C \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430" : "\u0412 \u0430\u0440\u0445\u0438\u0432", onClick: () => dispatch({ type: "task/archive", id: task.id, archived: !task.archived }), children: task.archived ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.ArchiveRestore, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Archive, { size: 15 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "icon-btn hover:!text-[var(--danger)]", title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C (\u043C\u044F\u0433\u043A\u043E\u0435)", "aria-label": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443", onClick: () => api.deleteTasks([task.id]), children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Trash2, { size: 15 }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "icon-btn", onClick: close, "aria-label": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443", title: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.X, { size: 16 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex-1 space-y-5 overflow-y-auto px-5 py-5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "textarea",
              {
                className: "w-full resize-none bg-transparent font-display text-[17px] font-semibold leading-snug outline-none",
                rows: 2,
                placeholder: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438\u2026",
                "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438",
                value: task.title,
                autoFocus: isNew,
                onChange: (e) => patch({ title: e.target.value }),
                onKeyDown: (e) => {
                  if (e.key === "Enter" && isNew) {
                    e.preventDefault();
                    create();
                  }
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u0421\u0442\u0430\u0442\u0443\u0441", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "grid grid-cols-3 gap-1 rounded-[12px] border p-1", style: { borderColor: "var(--glass-border)", background: "var(--glass-bg-soft)" }, children: STATUS_ORDER.map((s) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "button",
              {
                type: "button",
                className: "rounded-[8px] py-1.5 text-[12px] font-bold transition-all",
                "aria-pressed": task.status === s,
                style: task.status === s ? { background: `color-mix(in srgb, ${STATUS_META[s].color} 18%, transparent)`, color: STATUS_META[s].color } : { color: "var(--muted)" },
                onClick: () => isNew ? patch({ status: s, completedAt: s === "done" ? Date.now() : null }) : api.setStatus(task.id, s),
                children: STATUS_META[s].label
              },
              s
            )) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "flex gap-1", children: [1, 2, 3, 4].map((p) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                "button",
                {
                  type: "button",
                  className: "flex-1 rounded-lg border py-1.5 font-mono text-[12.5px] font-bold transition-all",
                  "aria-pressed": task.priority === p,
                  "aria-label": PRIORITY_META[p].label,
                  style: task.priority === p ? { borderColor: PRIORITY_META[p].color, background: `color-mix(in srgb, ${PRIORITY_META[p].color} 16%, transparent)`, color: PRIORITY_META[p].color } : { borderColor: "var(--line)", color: "var(--muted)" },
                  onClick: () => patch({ priority: p }),
                  children: [
                    "P",
                    p
                  ]
                },
                p
              )) }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041F\u0440\u043E\u0435\u043A\u0442", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("select", { className: "input", "aria-label": "\u041F\u0440\u043E\u0435\u043A\u0442", value: task.projectId ?? "", onChange: (e) => patch({ projectId: e.target.value || null }), children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "", children: "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }),
                state.projects.filter((p) => !p.archived || p.id === task.projectId).map((p) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: p.id, children: p.name }, p.id))
              ] }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "glass-soft space-y-3 rounded-2xl p-3.5", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.CalendarCheck, { size: 12 }),
                "\u041F\u043B\u0430\u043D \u0438 \u0434\u0435\u0434\u043B\u0430\u0439\u043D"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041F\u043B\u0430\u043D \u043D\u0430 \u0434\u0435\u043D\u044C", htmlFor: "td-plan", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    id: "td-plan",
                    type: "date",
                    className: "input",
                    "aria-label": "\u041F\u043B\u0430\u043D \u043D\u0430 \u0434\u0435\u043D\u044C",
                    value: task.planDate != null ? toLocalDate2(task.planDate) : "",
                    onChange: (e) => {
                      const ms = e.target.value ? parseLocalDate2(e.target.value) : null;
                      patch({ planDate: ms !== null ? startOfDay(ms) : null });
                    }
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041D\u0430\u0447\u0430\u0442\u044C \u0441 (\u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E)", htmlFor: "td-start", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    id: "td-start",
                    type: "date",
                    className: "input",
                    "aria-label": "\u041D\u0430\u0447\u0430\u0442\u044C \u0441",
                    value: task.startDate != null ? toLocalDate2(task.startDate) : "",
                    onChange: (e) => {
                      const ms = e.target.value ? parseLocalDate2(e.target.value) : null;
                      patch({ startDate: ms !== null ? startOfDay(ms) : null });
                    }
                  }
                ) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-wrap gap-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "btn btn-outline !h-8 !text-[12.5px]", "aria-pressed": task.planDate != null && startOfDay(task.planDate) === today, onClick: () => setPlan(today), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.CalendarCheck, { size: 12 }),
                  "\u0412 \u043F\u043B\u0430\u043D \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "btn btn-outline !h-8 !text-[12.5px]", "aria-pressed": task.planDate != null && startOfDay(task.planDate) === today + DAY, onClick: () => setPlan(today + DAY), children: "\u041D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430" }),
                task.planDate != null && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "btn btn-ghost !h-8 !text-[12.5px]", onClick: () => setPlan(null), children: "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u043F\u043B\u0430\u043D\u0430" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u0414\u0435\u0434\u043B\u0430\u0439\u043D", htmlFor: "td-due", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    id: "td-due",
                    type: "date",
                    className: "input",
                    "aria-label": "\u0414\u0435\u0434\u043B\u0430\u0439\u043D",
                    value: task.due ? toLocalDate2(task.due) : "",
                    onChange: (e) => {
                      if (!e.target.value) {
                        patch({ due: null });
                        return;
                      }
                      const [y, m, d] = e.target.value.split("-").map(Number);
                      const old = task.hasTime && task.due ? new Date(task.due) : null;
                      const base = new Date(y, m - 1, d, old ? old.getHours() : 9, old ? old.getMinutes() : 0).getTime();
                      patch({ due: base });
                    }
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u0412\u0440\u0435\u043C\u044F \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430", htmlFor: "td-time", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    id: "td-time",
                    type: "time",
                    className: "input",
                    "aria-label": "\u0412\u0440\u0435\u043C\u044F \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430",
                    disabled: !task.due,
                    value: task.due && task.hasTime ? toLocalTime(task.due) : "",
                    onChange: (e) => {
                      if (!task.due) return;
                      if (!e.target.value) {
                        patch({ hasTime: false, due: atTime(task.due, 9, 0) });
                        return;
                      }
                      const [h, m] = e.target.value.split(":").map(Number);
                      patch({ due: atTime(task.due, h, m), hasTime: true });
                    }
                  }
                ) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "\u041F\u043B\u0430\u043D \u2014 \u043A\u043E\u0433\u0434\u0430 \u0432\u044B \u0441\u043E\u0431\u0438\u0440\u0430\u0435\u0442\u0435\u0441\u044C \u0434\u0435\u043B\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443; \u0434\u0435\u0434\u043B\u0430\u0439\u043D \u2014 \u043A\u0440\u0430\u0439\u043D\u0438\u0439 \u0441\u0440\u043E\u043A. \u041C\u043E\u0436\u043D\u043E \u043F\u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043F\u043B\u0430\u043D \u0431\u0435\u0437 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430." })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "glass-soft space-y-3 rounded-2xl p-3.5", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.BellRing, { size: 12 }),
                "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041E\u0442\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                  "select",
                  {
                    className: "input",
                    "aria-label": "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u043E\u0442\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430",
                    value: task.reminderMin ?? "",
                    disabled: !task.due,
                    onChange: (e) => patch({ reminderMin: e.target.value === "" ? null : Number(e.target.value) }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "", children: "\u041D\u0435\u0442" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "0", children: "\u0412 \u043C\u043E\u043C\u0435\u043D\u0442 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "5", children: "\u0417\u0430 5 \u043C\u0438\u043D\u0443\u0442" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "15", children: "\u0417\u0430 15 \u043C\u0438\u043D\u0443\u0442" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "30", children: "\u0417\u0430 30 \u043C\u0438\u043D\u0443\u0442" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "60", children: "\u0417\u0430 \u0447\u0430\u0441" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "1440", children: "\u0417\u0430 \u0441\u0443\u0442\u043A\u0438" })
                    ]
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C \u043E \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0435", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                  "select",
                  {
                    className: "input",
                    "aria-label": "\u041F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u043E \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0435",
                    value: task.reminderRepeatMin ?? "",
                    disabled: !task.due,
                    onChange: (e) => patch({ reminderRepeatMin: e.target.value === "" ? null : Number(e.target.value) }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "", children: "\u041D\u0435 \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "15", children: "\u041A\u0430\u0436\u0434\u044B\u0435 15 \u043C\u0438\u043D\u0443\u0442" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "30", children: "\u041A\u0430\u0436\u0434\u044B\u0435 30 \u043C\u0438\u043D\u0443\u0442" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "60", children: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0447\u0430\u0441" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "120", children: "\u041A\u0430\u0436\u0434\u044B\u0435 2 \u0447\u0430\u0441\u0430" }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "1440", children: "\u0420\u0430\u0437 \u0432 \u0434\u0435\u043D\u044C" })
                    ]
                  }
                ) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u0422\u043E\u0447\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F (\u043D\u0435 \u0437\u0430\u0432\u0438\u0441\u0438\u0442 \u043E\u0442 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430)", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-wrap gap-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    type: "datetime-local",
                    className: "input min-w-[190px] flex-1",
                    "aria-label": "\u0422\u043E\u0447\u043D\u043E\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435",
                    value: task.reminderAt ? toLocalDateTime(task.reminderAt) : "",
                    onChange: (e) => {
                      const ms = e.target.value ? parseLocalDateTime(e.target.value) : null;
                      patch({ reminderAt: ms });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-outline !h-10 !px-2.5",
                    title: "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442",
                    "aria-label": "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442",
                    onClick: () => {
                      if (isNew) patch({ reminderAt: Date.now() + 15 * 6e4 });
                      else dispatch({ type: "task/snooze", id: task.id, minutes: 15 });
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.BellRing, { size: 13 }),
                      "+15 \u043C\u0438\u043D"
                    ]
                  }
                ),
                task.reminderAt && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "btn btn-ghost !h-10 !px-2.5", title: "\u0423\u0431\u0440\u0430\u0442\u044C \u0442\u043E\u0447\u043D\u043E\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435", "aria-label": "\u0423\u0431\u0440\u0430\u0442\u044C \u0442\u043E\u0447\u043D\u043E\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435", onClick: () => patch({ reminderAt: null }), children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.X, { size: 13 }) })
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "text-[12px]", style: { color: "var(--faint)" }, children: [
                "\u0421\u043D\u0443\u0437 \u0438\u0437 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0438\u043B\u0438 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F \u0441\u0442\u0430\u0432\u0438\u0442 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442 \u2014 \u0434\u0435\u0434\u043B\u0430\u0439\u043D \u043F\u0440\u0438 \u044D\u0442\u043E\u043C \u043D\u0435 \u0441\u0434\u0432\u0438\u0433\u0430\u0435\u0442\u0441\u044F.",
                task.due && task.reminderRepeatMin ? " \u041F\u043E\u043A\u0430 \u0437\u0430\u0434\u0430\u0447\u0430 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u0430, \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u0431\u0443\u0434\u0435\u0442 \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C\u0441\u044F." : ""
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "grid grid-cols-2 gap-4", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u041E\u0446\u0435\u043D\u043A\u0430, \u043C\u0438\u043D", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "input",
              {
                type: "number",
                min: 0,
                step: 5,
                className: "input",
                "aria-label": "\u041E\u0446\u0435\u043D\u043A\u0430 \u0432 \u043C\u0438\u043D\u0443\u0442\u0430\u0445",
                placeholder: "\u2014",
                value: task.estimateMin ?? "",
                onChange: (e) => patch({ estimateMin: e.target.value ? Math.max(0, Number(e.target.value)) : null })
              }
            ) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(Field, { label: "\u041F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("select", { className: "input !w-auto flex-1", "aria-label": "\u041F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435", value: r?.kind ?? "none", onChange: (e) => setRec(e.target.value), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "none", children: "\u0411\u0435\u0437 \u043F\u043E\u0432\u0442\u043E\u0440\u0430" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "daily", children: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "weekdays", children: "\u041F\u043E \u0431\u0443\u0434\u043D\u044F\u043C" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "weekly", children: "\u0415\u0436\u0435\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "monthly", children: "\u0415\u0436\u0435\u043C\u0435\u0441\u044F\u0447\u043D\u043E" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "custom", children: "\u0421\u0432\u043E\u0439 \u0446\u0438\u043A\u043B" })
                ] }),
                r?.kind === "custom" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                    "input",
                    {
                      type: "number",
                      min: 2,
                      className: "input !w-[70px]",
                      "aria-label": "\u0418\u043D\u0442\u0435\u0440\u0432\u0430\u043B \u0432 \u0434\u043D\u044F\u0445",
                      value: r.interval ?? 3,
                      onChange: (e) => patchRec({ interval: Math.max(2, Number(e.target.value) || 2) })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: "\u0434\u043D." })
                ] }),
                r?.kind === "monthly" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                    "input",
                    {
                      type: "number",
                      min: 1,
                      max: 31,
                      className: "input !w-[70px]",
                      "aria-label": "\u0414\u0435\u043D\u044C \u043C\u0435\u0441\u044F\u0446\u0430",
                      value: r.monthDay ?? 1,
                      onChange: (e) => patchRec({ monthDay: Math.min(31, Math.max(1, Number(e.target.value) || 1)) })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: "\u0447\u0438\u0441\u043B\u043E" })
                ] })
              ] }),
              r?.kind === "weekly" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "mt-2 flex gap-1", children: WD2.map((d, i) => {
                const on = r.weekdays?.includes(i);
                return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "flex-1 rounded-md border py-1 font-mono text-[12px] font-semibold transition-all",
                    "aria-pressed": !!on,
                    "aria-label": "\u0414\u0435\u043D\u044C \u043D\u0435\u0434\u0435\u043B\u0438: " + d,
                    style: on ? { borderColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" } : { borderColor: "var(--line)", color: "var(--muted)" },
                    onClick: () => {
                      const cur = r.weekdays ?? [];
                      const next = on ? cur.filter((x) => x !== i) : [...cur, i].sort();
                      patchRec({ kind: "weekly", weekdays: next.length ? next : [i] });
                    },
                    children: d
                  },
                  d
                );
              }) }),
              r && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "mt-2.5 flex flex-wrap items-end gap-3", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "min-w-[150px] flex-1", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("label", { className: "mb-1 block text-[12px]", style: { color: "var(--muted)" }, htmlFor: "td-until", children: "\u0414\u0430\u0442\u0430 \u043E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u044F \u0441\u0435\u0440\u0438\u0438 (\u0432\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u043E)" }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                      "input",
                      {
                        id: "td-until",
                        type: "date",
                        className: "input",
                        "aria-label": "\u0414\u0430\u0442\u0430 \u043E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u044F \u0441\u0435\u0440\u0438\u0438",
                        value: r.until != null ? toLocalDate2(r.until) : "",
                        onChange: (e) => {
                          const ms = e.target.value ? parseLocalDate2(e.target.value) : null;
                          patchRec({ until: ms !== null ? endOfDay(ms) : null });
                        }
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "flex items-center gap-2 pb-2 text-[13px]", style: { color: "var(--muted)" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Toggle, { checked: !!r.paused, onChange: (v) => patchRec({ paused: v }), label: "\u0421\u0435\u0440\u0438\u044F \u043D\u0430 \u043F\u0430\u0443\u0437\u0435" }),
                    "\u041F\u0430\u0443\u0437\u0430 \u0441\u0435\u0440\u0438\u0438"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "mt-2 flex flex-wrap items-center gap-2 text-[12px]", style: { color: "var(--faint)" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Repeat, { size: 10 }),
                    RECURRENCE_LABEL(r)
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\xB7" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: r.paused ? "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u043D\u0435 \u0441\u043E\u0437\u0434\u0430\u0441\u0442\u0441\u044F, \u043F\u043E\u043A\u0430 \u0441\u0435\u0440\u0438\u044F \u043D\u0430 \u043F\u0430\u0443\u0437\u0435" : r.until != null ? "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u043F\u043E\u0432\u0442\u043E\u0440 \u2014 \u043D\u0435 \u043F\u043E\u0437\u0436\u0435 \u0434\u0430\u0442\u044B \u043E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u044F" : "\u041F\u0440\u0438 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u0438 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0441\u043E\u0437\u0434\u0430\u0441\u0442\u0441\u044F \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F" }),
                  !isNew && r && task.due && !r.paused && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                    "button",
                    {
                      type: "button",
                      className: "btn btn-outline !ml-auto !h-7 !px-2 !text-[12px]",
                      title: "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435",
                      onClick: () => dispatch({ type: "task/skip", id: task.id }),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.SkipForward, { size: 12 }),
                        "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435"
                      ]
                    }
                  )
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u0422\u0435\u0433\u0438", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-wrap items-center gap-1.5", children: [
              task.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "chip", style: { background: "var(--bg-3)", color: "var(--text)" }, children: [
                "#",
                t,
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "ml-0.5 opacity-60 hover:opacity-100", "aria-label": `\u0423\u0431\u0440\u0430\u0442\u044C \u0442\u0435\u0433 ${t}`, onClick: () => patch({ tags: task.tags.filter((x) => x !== t) }), children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.X, { size: 9 }) })
              ] }, t)),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                "input",
                {
                  className: "h-6 min-w-[90px] flex-1 bg-transparent font-mono text-[12.5px] outline-none",
                  placeholder: "+ \u0442\u0435\u0433 \u23CE",
                  "aria-label": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u0433",
                  value: tagInput,
                  onChange: (e) => setTagInput(e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag();
                    }
                  },
                  onBlur: addTag
                }
              )
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "\u0417\u0430\u043C\u0435\u0442\u043A\u0438", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("textarea", { className: "input min-h-[70px]", "aria-label": "\u0417\u0430\u043C\u0435\u0442\u043A\u0438 \u043A \u0437\u0430\u0434\u0430\u0447\u0435", placeholder: "Markdown-\u0437\u0430\u043C\u0435\u0442\u043A\u0438, \u0441\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 \u0444\u0430\u0439\u043B\u044B\u2026", value: task.notes, onChange: (e) => patch({ notes: e.target.value }) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "mb-1.5 flex items-center justify-between", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "label", children: "\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438 \xB7 \u043B\u044E\u0431\u0430\u044F \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-ghost !h-6 !px-2 !text-[12.5px]",
                    onClick: () => patch({ subtasks: [...task.subtasks, { id: focusNext = uid(), title: "", done: false, children: [] }] }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Plus, { size: 11 }),
                      "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C"
                    ]
                  }
                )
              ] }),
              task.subtasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "rounded-lg border border-dashed px-3 py-3 text-center text-[13px]", style: { borderColor: "var(--line)", color: "var(--faint)" }, children: "\u0420\u0430\u0437\u0431\u0435\u0439\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0443 \u043D\u0430 \u0448\u0430\u0433\u0438 \u2014 \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441 \u043F\u043E\u043F\u0430\u0434\u0451\u0442 \u0432 SQL-\u0430\u0433\u0440\u0435\u0433\u0430\u0446\u0438\u044E" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(SubEditor, { subs: task.subtasks, onChange: (s) => patch({ subtasks: s }) })
            ] }),
            !isNew && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "glass-soft rounded-2xl p-4", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "grid h-9 w-9 place-items-center rounded-lg", style: { background: tracking ? "color-mix(in srgb, var(--p1) 15%, transparent)" : "var(--bg-3)", color: tracking ? "var(--p1)" : "var(--muted)" }, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Timer, { size: 16, style: tracking ? { animation: "pulseDot 1.4s infinite" } : void 0 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex-1", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "font-mono text-[16px] font-semibold tabular-nums", children: fmtDur(liveSec) }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "text-[12px]", style: { color: "var(--muted)" }, children: [
                    "\u0443\u0447\u0442\u0451\u043D\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F \xB7 ",
                    task.entries.length,
                    " \u0441\u0435\u0441\u0441\u0438\u0439"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: `btn ${tracking ? "btn-danger" : "btn-outline"} !h-8`, "aria-pressed": tracking, onClick: () => dispatch({ type: "track/toggle", id: task.id }), children: [
                  tracking ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Square, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.Play, { size: 12 }),
                  tracking ? "\u0421\u0442\u043E\u043F" : "\u0421\u0442\u0430\u0440\u0442"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-accent !h-8",
                    title: "\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E \u043D\u0430 \u044D\u0442\u043E\u0439 \u0437\u0430\u0434\u0430\u0447\u0435",
                    onClick: () => {
                      dispatch({ type: "pomo/task", taskId: task.id });
                      dispatch({ type: "pomo", op: "start" });
                      dispatch({ type: "ui", patch: { focusMode: true, selectedTaskId: null } });
                    },
                    children: "\u0424\u043E\u043A\u0443\u0441"
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "mt-3 flex flex-wrap items-center gap-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-ghost !h-6 !px-2 !text-[11.5px]",
                    title: "\u0412\u044B\u0447\u0435\u0441\u0442\u044C 5 \u043C\u0438\u043D\u0443\u0442",
                    onClick: () => dispatch({ type: "track/setTotal", id: task.id, seconds: task.trackedSec - 300 }),
                    children: "\u22125 \u043C\u0438\u043D"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-ghost !h-6 !px-2 !text-[11.5px]",
                    title: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C 5 \u043C\u0438\u043D\u0443\u0442",
                    onClick: () => dispatch({ type: "track/setTotal", id: task.id, seconds: task.trackedSec + 300 }),
                    children: "+5 \u043C\u0438\u043D"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-ghost !h-6 !px-2 !text-[11.5px]",
                    title: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0440\u0443\u0447\u043D\u043E\u0439 \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B \u043D\u0430 15 \u043C\u0438\u043D\u0443\u0442",
                    onClick: () => {
                      const end = Date.now();
                      dispatch({ type: "track/addEntry", id: task.id, start: end - 15 * 6e4, end });
                    },
                    children: "+15 \u043C\u0438\u043D \u0432\u0440\u0443\u0447\u043D\u0443\u044E"
                  }
                )
              ] }),
              task.entries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "mt-3 space-y-1 border-t pt-2.5", style: { borderColor: "var(--line)" }, children: task.entries.slice().reverse().slice(0, 8).map((e) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "group flex items-center justify-between gap-2 font-mono text-[12px]", style: { color: "var(--muted)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                  fmtTime(e.start),
                  " \u2192 ",
                  e.end ? fmtTime(e.end) : "\u0441\u0435\u0439\u0447\u0430\u0441"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: fmtDur(Math.max(1, ((e.end ?? now) - e.start) / 1e3)) }),
                  e.end && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "opacity-0 transition-opacity hover:!text-[var(--danger)] group-hover:opacity-100 focus-visible:opacity-100",
                      title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B",
                      "aria-label": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B",
                      onClick: () => dispatch({ type: "track/deleteEntry", id: task.id, entryId: e.id }),
                      children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.X, { size: 11 })
                    }
                  )
                ] })
              ] }, e.id)) })
            ] }),
            !isNew && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-2 text-[12px]", style: { color: "var(--faint)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.CalendarClock, { size: 11 }),
              "\u0421\u043E\u0437\u0434\u0430\u043D\u0430 ",
              fmtDateFull(task.createdAt),
              task.completedAt && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
                "\xB7 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430 ",
                fmtDateFull(task.completedAt)
              ] })
            ] })
          ] }),
          isNew && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-wrap items-center gap-2 border-t px-5 py-3.5", style: { borderColor: "var(--line)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "flex items-center gap-2 text-[13px]", style: { color: "var(--muted)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Toggle, { checked: task.hasTime, onChange: (v) => task.due && patch({ hasTime: v }), label: "\u0423\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C \u0432\u0440\u0435\u043C\u044F \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430", disabled: !task.due }),
              "\u0432\u0440\u0435\u043C\u044F \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "ml-auto" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "btn btn-ghost", onClick: close, children: "\u041E\u0442\u043C\u0435\u043D\u0430" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "btn btn-accent", onClick: create, children: [
              "\u0421\u043E\u0437\u0434\u0430\u0442\u044C",
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react7.CornerDownLeft, { size: 12 })
            ] })
          ] })
        ]
      }
    )
  ] });
}
var import_react8, import_lucide_react7, import_jsx_runtime8, toLocalDate2, toLocalTime, toLocalDateTime, parseLocalDate2, parseLocalDateTime, focusNext, WD2, Field;
var init_TaskDrawer = __esm({
  "src/components/TaskDrawer.tsx"() {
    "use strict";
    import_react8 = require("react");
    import_lucide_react7 = require("lucide-react");
    init_types();
    init_store();
    init_date();
    init_ui();
    import_jsx_runtime8 = require("react/jsx-runtime");
    toLocalDate2 = (ms) => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    toLocalTime = (ms) => `${String(new Date(ms).getHours()).padStart(2, "0")}:${String(new Date(ms).getMinutes()).padStart(2, "0")}`;
    toLocalDateTime = (ms) => `${toLocalDate2(ms)}T${toLocalTime(ms)}`;
    parseLocalDate2 = (v) => {
      const [y, m, d] = v.split("-").map(Number);
      if (!y || !m || !d) return null;
      return new Date(y, m - 1, d).getTime();
    };
    parseLocalDateTime = (v) => {
      const [d, t] = v.split("T");
      if (!d || !t) return null;
      const [y, mo, da] = d.split("-").map(Number);
      const [h, mi] = t.split(":").map(Number);
      if (!y || !mo || !da) return null;
      return new Date(y, mo - 1, da, h || 0, mi || 0).getTime();
    };
    focusNext = null;
    WD2 = ["\u043F\u043D", "\u0432\u0442", "\u0441\u0440", "\u0447\u0442", "\u043F\u0442", "\u0441\u0431", "\u0432\u0441"];
    Field = ({ label, children, htmlFor }) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "label mb-1.5", children: htmlFor ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("label", { htmlFor, children: label }) : label }),
      children
    ] });
  }
});

// src/components/CommandPalette.tsx
function CommandPalette() {
  const { state, dispatch, api } = useStore();
  const [q, setQ] = (0, import_react9.useState)("");
  const [sel, setSel] = (0, import_react9.useState)(0);
  const listRef = (0, import_react9.useRef)(null);
  const open = state.paletteOpen;
  (0, import_react9.useEffect)(() => {
    if (open) {
      setQ("");
      setSel(0);
    }
  }, [open]);
  const close = () => dispatch({ type: "ui", patch: { paletteOpen: false } });
  const cmds = (0, import_react9.useMemo)(() => {
    const c = [
      { id: "overview", label: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043E\u0431\u0437\u043E\u0440: \u043F\u043B\u0430\u043D, \u0440\u0430\u0437\u0431\u043E\u0440 \u0438 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.LayoutDashboard, { size: 14 }), run: () => api.navigate({ kind: "overview" }) },
      { id: "today", label: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.CalendarCheck, { size: 14 }), run: () => api.navigate({ kind: "today" }) },
      { id: "all", label: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Layers, { size: 14 }), run: () => api.navigate({ kind: "all" }) },
      { id: "upcoming", label: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043B\u0430\u043D", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.CalendarDays, { size: 14 }), run: () => api.navigate({ kind: "upcoming" }) },
      { id: "someday", label: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB (\u0431\u044D\u043A\u043B\u043E\u0433)", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Inbox, { size: 14 }), run: () => api.navigate({ kind: "someday" }) },
      { id: "notes", label: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0438", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.FileText, { size: 14 }), run: () => api.navigate({ kind: "notes" }) },
      { id: "analytics", label: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.BarChart3, { size: 14 }), run: () => api.navigate({ kind: "analytics" }) },
      { id: "settings", label: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438", hint: "\u043F\u0435\u0440\u0435\u0439\u0442\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Settings, { size: 14 }), run: () => api.navigate({ kind: "settings" }) },
      { id: "arch", label: "\u0410\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430 \u0432\u0435\u0440\u0441\u0438\u0438 \u043D\u0430 Rust", hint: "\u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0446\u0438\u044F", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Code2, { size: 14 }), run: () => api.navigate({ kind: "architecture" }) },
      { id: "new", label: "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430", hint: "N", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Plus, { size: 14 }), run: () => dispatch({ type: "ui", patch: { selectedTaskId: "new" } }) },
      { id: "voice", label: "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434", hint: "V", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Mic, { size: 14 }), run: () => dispatch({ type: "ui", patch: { voiceOpen: true } }) },
      { id: "focus", label: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0444\u043E\u043A\u0443\u0441", hint: "pomodoro overlay", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Flame, { size: 14 }), run: () => api.runCommand({ type: "focus_on" }) },
      { id: "pomo", label: state.pomo.running ? "\u041F\u0430\u0443\u0437\u0430 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E" : "\u0421\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E", hint: `${state.settings.focusMin}/${state.settings.breakMin}`, icon: state.pomo.running ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Pause, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Play, { size: 14 }), run: () => dispatch({ type: "pomo", op: state.pomo.running ? "pause" : "start" }) },
      { id: "next", label: "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430", hint: "\u0432\u0437\u044F\u0442\u044C \u0432 \u0440\u0430\u0431\u043E\u0442\u0443", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.ArrowRight, { size: 14 }), run: () => api.runCommand({ type: "next_task" }) },
      { id: "del-done", label: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435", hint: "soft delete + undo", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Trash2, { size: 14 }), run: () => api.runCommand({ type: "delete_done" }) },
      { id: "backup", label: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u0443\u044E \u043A\u043E\u043F\u0438\u044E", hint: "\u0441\u043A\u0430\u0447\u0430\u0442\u044C \u0444\u0430\u0439\u043B", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.DatabaseBackup, { size: 14 }), run: () => api.createBackup(false, true) },
      { id: "exp-json", label: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 JSON", hint: "\u0432\u0441\u0435 \u0434\u0430\u043D\u043D\u044B\u0435", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Download, { size: 14 }), run: () => {
        download("fokus-export.json", toJSON(state), "application/json");
        api.toast("\u042D\u043A\u0441\u043F\u043E\u0440\u0442 JSON \u0433\u043E\u0442\u043E\u0432", "ok");
      } },
      { id: "exp-csv", label: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 CSV", hint: "\u0437\u0430\u0434\u0430\u0447\u0438", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Download, { size: 14 }), run: () => {
        download("fokus-tasks.csv", toCSV(state.tasks, state.projects), "text/csv");
        api.toast("\u042D\u043A\u0441\u043F\u043E\u0440\u0442 CSV \u0433\u043E\u0442\u043E\u0432", "ok");
      } },
      { id: "exp-md", label: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 Markdown", hint: "\u0447\u0435\u043A-\u043B\u0438\u0441\u0442", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Download, { size: 14 }), run: () => {
        download("fokus-tasks.md", toMarkdown(state.tasks, state.projects), "text/markdown");
        api.toast("\u042D\u043A\u0441\u043F\u043E\u0440\u0442 Markdown \u0433\u043E\u0442\u043E\u0432", "ok");
      } },
      { id: "theme", label: state.settings.theme === "dark" ? "\u0421\u0432\u0435\u0442\u043B\u0430\u044F \u0442\u0435\u043C\u0430" : "\u0422\u0451\u043C\u043D\u0430\u044F \u0442\u0435\u043C\u0430", hint: "\u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C", icon: state.settings.theme === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Sun, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Moon, { size: 14 }), run: () => dispatch({ type: "settings", patch: { theme: state.settings.theme === "dark" ? "light" : "dark" } }) }
    ];
    return c;
  }, [state, api, dispatch]);
  const cmdResults = (0, import_react9.useMemo)(() => {
    const pool = cmds.map((c) => ({ c, score: fuzzyScore(q, c.label + " " + c.hint) }));
    return pool.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.c).slice(0, q.trim() ? 9 : 30);
  }, [q, cmds]);
  const taskResults = (0, import_react9.useMemo)(() => {
    if (state.paletteMode === "commands" || !q.trim()) return [];
    return state.tasks.filter((t) => !t.deletedAt).map((t) => ({ t, score: fuzzyScore(q, t.title + " " + t.tags.join(" ")) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 6).map((x) => x.t);
  }, [q, state.tasks, state.paletteMode]);
  const noteResults = (0, import_react9.useMemo)(() => {
    if (state.paletteMode === "commands" || !q.trim()) return [];
    return state.notes.filter((n) => !n.deletedAt).map((n) => ({
      n,
      score: fuzzyScore(q, [n.title, n.context ?? "", ...n.tags ?? [], n.content].join(" "))
    })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.n);
  }, [q, state.notes, state.paletteMode]);
  const total = cmdResults.length + taskResults.length + noteResults.length;
  const runIdx = (i) => {
    if (i < cmdResults.length) {
      cmdResults[i].run();
    } else if (i < cmdResults.length + taskResults.length) {
      const t = taskResults[i - cmdResults.length];
      if (t) dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
    } else {
      const n = noteResults[i - cmdResults.length - taskResults.length];
      if (n) {
        api.navigate({ kind: "notes" });
        dispatch({ type: "ui", patch: { selectedNoteId: n.id } });
      }
    }
    close();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Modal, { open, onClose: close, width: 600, top: true, label: "\u041F\u0430\u043B\u0438\u0442\u0440\u0430 \u043A\u043E\u043C\u0430\u043D\u0434", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center gap-3 border-b px-4 py-3", style: { borderColor: "var(--line)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Search, { size: 16, style: { color: "var(--accent-text)" } }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        "input",
        {
          autoFocus: true,
          className: "flex-1 bg-transparent text-[14px] outline-none",
          placeholder: state.paletteMode === "commands" ? "\u041A\u043E\u043C\u0430\u043D\u0434\u0430\u2026" : "\u041A\u043E\u043C\u0430\u043D\u0434\u0430, \u0437\u0430\u0434\u0430\u0447\u0430 \u0438\u043B\u0438 \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u2026",
          "aria-label": "\u041F\u043E\u0438\u0441\u043A \u043A\u043E\u043C\u0430\u043D\u0434, \u0437\u0430\u0434\u0430\u0447 \u0438 \u0437\u0430\u043C\u0435\u0442\u043E\u043A",
          value: q,
          onChange: (e) => {
            setQ(e.target.value);
            setSel(0);
          },
          onKeyDown: (e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSel((s) => (s + 1) % Math.max(1, total));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setSel((s) => (s - 1 + Math.max(1, total)) % Math.max(1, total));
            }
            if (e.key === "Enter" && total > 0) runIdx(Math.min(sel, total - 1));
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Kbd, { children: "esc" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { ref: listRef, className: "min-h-0 flex-1 overflow-y-auto p-2", children: [
      cmdResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "px-2 pb-1 pt-1 label", children: "\u041A\u043E\u043C\u0430\u043D\u0434\u044B" }),
      cmdResults.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "button",
        {
          className: "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14.5px] transition-colors",
          style: sel === i ? { background: "color-mix(in srgb, var(--accent) 12%, transparent)" } : void 0,
          onMouseEnter: () => setSel(i),
          onClick: () => runIdx(i),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { color: sel === i ? "var(--accent-text)" : "var(--muted)" }, children: c.icon }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "flex-1", children: c.label }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: c.hint })
          ]
        },
        c.id
      )),
      taskResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "px-2 pb-1 pt-2 label", children: "\u0417\u0430\u0434\u0430\u0447\u0438" }),
      taskResults.map((t, i) => {
        const idx = cmdResults.length + i;
        return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          "button",
          {
            className: "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14.5px]",
            style: sel === idx ? { background: "color-mix(in srgb, var(--accent) 12%, transparent)" } : void 0,
            onMouseEnter: () => setSel(idx),
            onClick: () => runIdx(idx),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(PriorityFlag, { p: t.priority }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "flex-1 truncate", style: { textDecoration: t.status === "done" ? "line-through" : "none", color: t.status === "done" ? "var(--faint)" : "var(--text)" }, children: t.title }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "font-mono text-[12px]", style: { color: PRIORITY_META[t.priority].color }, children: [
                "P",
                t.priority
              ] })
            ]
          },
          t.id
        );
      }),
      noteResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "px-2 pb-1 pt-2 label", children: "\u0417\u0430\u043C\u0435\u0442\u043A\u0438" }),
      noteResults.map((n, i) => {
        const idx = cmdResults.length + taskResults.length + i;
        return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          "button",
          {
            className: "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14.5px]",
            style: sel === idx ? { background: "color-mix(in srgb, var(--accent) 12%, transparent)" } : void 0,
            onMouseEnter: () => setSel(idx),
            onClick: () => runIdx(idx),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.FileText, { size: 14, style: { color: "var(--accent-text)" } }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "flex-1 truncate", children: n.title || "\u0411\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F" }),
              n.context && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
                "@",
                n.context
              ] })
            ]
          },
          n.id
        );
      }),
      total === 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "px-3 py-8 text-center text-[14px]", style: { color: "var(--muted)" }, children: [
        "\u041D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u043F\u043E \xAB",
        q,
        "\xBB"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center gap-3 border-t px-4 py-2 text-[12px]", style: { borderColor: "var(--line)", color: "var(--faint)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Kbd, { children: "\u2191\u2193" }),
        " \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Kbd, { children: "\u23CE" }),
        " \u0432\u044B\u0431\u0440\u0430\u0442\u044C"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ml-auto flex items-center gap-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react8.Flag, { size: 10 }),
        "\u0431\u044B\u0441\u0442\u0440\u044B\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F"
      ] })
    ] })
  ] });
}
var import_react9, import_lucide_react8, import_jsx_runtime9;
var init_CommandPalette = __esm({
  "src/components/CommandPalette.tsx"() {
    "use strict";
    import_react9 = require("react");
    import_lucide_react8 = require("lucide-react");
    init_store();
    init_parser();
    init_ui();
    init_io();
    init_types();
    import_jsx_runtime9 = require("react/jsx-runtime");
  }
});

// src/components/VoiceModal.tsx
function VoiceModal() {
  const { state, dispatch, api } = useStore();
  const open = state.voiceOpen;
  const [phase, setPhase] = (0, import_react10.useState)("idle");
  const [text, setText] = (0, import_react10.useState)("");
  const [input, setInput] = (0, import_react10.useState)("");
  const [busy, setBusy] = (0, import_react10.useState)(false);
  const [step, setStep] = (0, import_react10.useState)(0);
  const [result, setResult] = (0, import_react10.useState)("");
  const [ollama, setOllama] = (0, import_react10.useState)(null);
  const recRef = (0, import_react10.useRef)(null);
  const timers = (0, import_react10.useRef)([]);
  const browserSR = (0, import_react10.useMemo)(() => {
    const w = window;
    return w.SpeechRecognition ?? w.webkitSpeechRecognition;
  }, []);
  const desktopSR = (0, import_react10.useMemo)(
    () => isDesktop ? WhisperRecognizer : void 0,
    []
  );
  const SR = isDesktop ? desktopSR ?? (state.settings.voiceFallback ? browserSR : void 0) : browserSR;
  const close = () => {
    recRef.current?.abort();
    timers.current.forEach(clearTimeout);
    dispatch({ type: "ui", patch: { voiceOpen: false } });
  };
  (0, import_react10.useEffect)(() => {
    if (open) {
      setPhase("idle");
      setText("");
      setInput("");
      setResult("");
      setStep(0);
      setBusy(false);
    }
    return () => {
      recRef.current?.abort();
      timers.current.forEach(clearTimeout);
    };
  }, [open]);
  (0, import_react10.useEffect)(() => {
    if (!open) return;
    let cancelled = false;
    setOllama(null);
    void ollamaStatus().then((s) => {
      if (!cancelled) setOllama(s);
    }).catch(() => {
      if (!cancelled) setOllama({ available: false, model: null });
    });
    return () => {
      cancelled = true;
    };
  }, [open]);
  const process2 = (t) => {
    const clean = t.trim();
    if (!clean) return;
    setText(clean);
    setPhase("processing");
    setStep(0);
    [1, 2, 3].forEach((s, i) => timers.current.push(window.setTimeout(() => setStep(s), 260 * (i + 1))));
    timers.current.push(window.setTimeout(() => {
      setBusy(false);
      setPhase("preview");
    }, 260 * 3 + 200));
  };
  const listen2 = () => {
    if (!SR) {
      setPhase("idle");
      return;
    }
    const startWith = (Ctor, fallback) => {
      try {
        const rec = new Ctor();
        recRef.current = rec;
        rec.lang = state.settings.whisperLang === "ru" ? "ru-RU" : "en-US";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        if (rec instanceof WhisperRecognizer) rec.model = state.settings.whisperModel;
        setPhase("listening");
        setBusy(false);
        rec.onprocessing = () => setBusy(true);
        rec.onresult = (e) => {
          const t = e.results?.[0]?.[0]?.transcript ?? "";
          process2(t);
        };
        rec.onerror = () => {
          if (!fallback && isDesktop && state.settings.voiceFallback && browserSR) {
            startWith(browserSR, true);
            return;
          }
          setPhase("idle");
          api.toast("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0442\u044C. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435", "warn");
        };
        rec.onend = () => setPhase((p) => p === "listening" && recRef.current === rec ? "idle" : p);
        rec.start();
      } catch {
        setPhase("idle");
      }
    };
    startWith(SR, !isDesktop || SR === browserSR);
  };
  const parsed = (0, import_react10.useMemo)(() => text ? parseTask(text) : null, [text]);
  const command = (0, import_react10.useMemo)(() => text ? parseCommand(text) : null, [text]);
  const execute = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await api.handleVoiceText(text);
      setResult(
        r.kind === "command" ? r.label === text ? `\u041A\u043E\u043C\u0430\u043D\u0434\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430: \xAB${text}\xBB` : `\u0413\u043E\u0442\u043E\u0432\u043E: ${r.label}` : `\u0417\u0430\u0434\u0430\u0447\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0430: \xAB${r.label}\xBB`
      );
      setPhase("done");
    } finally {
      setBusy(false);
    }
  };
  const steps = [
    { label: "\u0420\u0435\u0447\u044C", icon: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Mic, { size: 11 }) },
    { label: "\u0422\u0435\u043A\u0441\u0442", icon: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Sparkles, { size: 11 }) },
    { label: "\u0420\u0430\u0437\u0431\u043E\u0440", icon: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Terminal, { size: 11 }) }
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(Modal, { open, onClose: close, width: 560, children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "flex items-center gap-2 border-b px-5 py-3.5", style: { borderColor: "var(--line)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Mic, { size: 15, style: { color: "var(--accent-text)" } }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "font-display text-[14.5px] font-bold", children: "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.AlertTriangle, { size: 9 }),
        isDesktop ? "\u0431\u0435\u0437 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430" : SR ? "\u043D\u0443\u0436\u0435\u043D \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442" : "\u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ml-auto" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(CloseBtn, { onClick: close })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "min-h-0 flex-1 overflow-y-auto px-5 py-5", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "mb-4 rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed", style: { borderColor: "color-mix(in srgb, var(--p2) 30%, transparent)", background: "color-mix(in srgb, var(--p2) 7%, transparent)", color: "var(--muted)" }, children: isDesktop ? "\u0420\u0435\u0447\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0451\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435 \u043C\u043E\u0434\u0435\u043B\u044C\u044E Whisper. \u0417\u0430\u043F\u0438\u0441\u044C \u043D\u0438\u043A\u0443\u0434\u0430 \u043D\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F." : SR ? "\u0420\u0435\u0447\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0451\u0442 \u0431\u0440\u0430\u0443\u0437\u0435\u0440: \u0437\u0430\u043F\u0438\u0441\u044C \u043C\u043E\u0436\u0435\u0442 \u043F\u0435\u0440\u0435\u0434\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u044B Microsoft \u0438\u043B\u0438 Google." : "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0440\u0435\u0447\u0438 \u0437\u0434\u0435\u0441\u044C \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E. \u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0444\u0440\u0430\u0437\u0443 \u0442\u0435\u043A\u0441\u0442\u043E\u043C." }),
      ollama && !ollama.available && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
        "div",
        {
          className: "mb-4 flex items-start gap-2 rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed anim-pop",
          style: { borderColor: "color-mix(in srgb, var(--p2) 35%, transparent)", background: "color-mix(in srgb, var(--p2) 8%, transparent)", color: "var(--muted)" },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.AlertTriangle, { size: 13, className: "mt-0.5 flex-none", style: { color: "var(--p2)" } }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "Ollama \u043D\u0435 \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u0430 \u0438\u043B\u0438 \u043C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430 \u2014 \u0441\u043B\u043E\u0436\u043D\u044B\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u044B (NLU) \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B. \u0411\u0430\u0437\u043E\u0432\u044B\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u044B, \u043F\u0435\u0440\u0435\u043D\u043E\u0441, \u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D\u0438\u0435 \u0438 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447 \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442 \u043A\u0430\u043A \u043E\u0431\u044B\u0447\u043D\u043E." })
          ]
        }
      ),
      ollama?.available && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "mb-3 flex items-center gap-1.5 text-[12px]", style: { color: "var(--faint)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Sparkles, { size: 11 }),
        "Ollama: ",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "font-mono", children: ollama.model }),
        " \u2014 \u0441\u043B\u043E\u0436\u043D\u044B\u0435 \u0433\u043E\u043B\u043E\u0441\u043E\u0432\u044B\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u044B \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "mb-5 flex flex-col items-center", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "button",
          {
            className: "relative grid h-20 w-20 place-items-center rounded-full transition-transform hover:scale-105 active:scale-95",
            style: {
              background: phase === "listening" ? "var(--danger)" : "color-mix(in srgb, var(--accent) 16%, transparent)",
              color: phase === "listening" ? "#fff" : "var(--accent-text)",
              boxShadow: phase === "listening" ? "0 0 40px -4px color-mix(in srgb, var(--danger) 70%, transparent)" : "0 0 30px -8px color-mix(in srgb, var(--accent) 50%, transparent)"
            },
            onClick: () => phase === "listening" ? recRef.current?.stop() : listen2(),
            disabled: !SR,
            title: SR ? "\u0417\u0430\u043F\u0438\u0441\u044C" : "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0432 \u044D\u0442\u043E\u0439 \u0441\u0440\u0435\u0434\u0435 \u2014 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u0432\u0432\u043E\u0434 \u043D\u0438\u0436\u0435",
            children: [
              phase === "listening" && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "mic-ring" }),
              SR ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Mic, { size: 28 }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.MicOff, { size: 28 })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "mt-3 flex h-5 items-end gap-[3px]", children: phase === "listening" ? Array.from({ length: 9 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "eq-bar", style: { height: 8 + i % 4 * 4, animationDelay: `${i * 0.09}s` } }, i)) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "text-[13px]", style: { color: "var(--muted)" }, children: SR ? "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u0438 \u0433\u043E\u0432\u043E\u0440\u0438\u0442\u0435 \xB7 ru-RU" : "\u041C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u2014 \u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u0444\u0440\u0430\u0437\u0443" }) }),
        phase === "listening" && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "text-[13px] font-semibold", style: { color: "var(--danger)" }, children: busy ? "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u044E\u2026" : "\u0421\u043B\u0443\u0448\u0430\u044E\u2026 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u043A\u043E\u043D\u0447\u0438\u0442\u044C" })
      ] }),
      (phase === "processing" || phase === "preview" || phase === "done") && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "mb-4 flex items-center justify-center gap-1.5", children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip transition-all", style: {
          background: step > i || phase !== "processing" ? "color-mix(in srgb, var(--ok) 14%, transparent)" : step === i ? "color-mix(in srgb, var(--accent) 16%, transparent)" : "var(--bg-3)",
          color: step > i || phase !== "processing" ? "var(--ok)" : step === i ? "var(--accent-text)" : "var(--faint)"
        }, children: [
          step > i || phase !== "processing" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Check, { size: 9 }) : s.icon,
          s.label
        ] }),
        i < steps.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { style: { color: "var(--faint)" }, children: "\u2192" })
      ] }, s.label)) }),
      (phase === "preview" || phase === "done") && text && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "card mb-4 p-4 anim-pop", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "mb-2 font-mono text-[12px] uppercase tracking-wider", style: { color: "var(--faint)" }, children: "\u0442\u0440\u0430\u043D\u0441\u043A\u0440\u0438\u043F\u0442" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "text-[14px] font-medium", children: [
          "\xAB",
          text,
          "\xBB"
        ] }),
        phase === "preview" && (command ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "mt-3 flex items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent-text)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Terminal, { size: 10 }),
            "\u041A\u043E\u043C\u0430\u043D\u0434\u0430 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D\u0430"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { className: "btn btn-accent ml-auto !h-8", onClick: () => void execute(), disabled: busy, children: busy ? "\u0412\u044B\u043F\u043E\u043B\u043D\u044F\u044E\u2026" : "\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C" })
        ] }) : parsed ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "mt-3 flex flex-wrap gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "chip", style: { background: "var(--bg-3)", color: "var(--text)" }, children: parsed.title || "\u0411\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F" }),
            parsed.due && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p3) 14%, transparent)", color: "var(--p3)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.CalendarClock, { size: 10 }),
              humanDue(parsed.due, parsed.hasTime).text
            ] }),
            parsed.priority < 4 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: `color-mix(in srgb, ${PRIORITY_META[parsed.priority].color} 14%, transparent)`, color: PRIORITY_META[parsed.priority].color }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Flag, { size: 10 }),
              "P",
              parsed.priority
            ] }),
            parsed.project && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--ok) 14%, transparent)", color: "var(--ok)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.FolderOpen, { size: 10 }),
              parsed.project
            ] }),
            parsed.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Hash, { size: 10 }),
              t
            ] }, t)),
            parsed.recurrence && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent-text)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Repeat, { size: 10 }),
              RECURRENCE_LABEL(parsed.recurrence)
            ] }),
            parsed.estimateMin && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Hourglass, { size: 10 }),
              fmtMin(parsed.estimateMin)
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { className: "btn btn-accent mt-3 w-full !h-9", onClick: () => void execute(), disabled: busy, children: busy ? "\u041E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u044E\u2026" : "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443" })
        ] }) : null),
        phase === "done" && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "mt-3 flex items-center gap-2 text-[14px] font-semibold", style: { color: "var(--ok)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react9.Check, { size: 14 }),
          result
        ] })
      ] }),
      phase !== "preview" && phase !== "processing" && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "mb-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "label mb-1.5", children: "\u0438\u043B\u0438 \u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u0444\u0440\u0430\u0437\u0443" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "input",
            {
              className: "input flex-1",
              placeholder: "\xAB\u041A\u0443\u043F\u0438\u0442\u044C \u0431\u0438\u043B\u0435\u0442\u044B \u0437\u0430\u0432\u0442\u0440\u0430 p2 #\u043E\u0442\u0434\u044B\u0445\xBB \u0438\u043B\u0438 \xAB\u0441\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E\xBB",
              value: input,
              onChange: (e) => setInput(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") process2(input);
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { className: "btn btn-outline", onClick: () => process2(input), disabled: !input.trim(), children: "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0442\u044C" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "label mb-1.5", children: "\u041A\u043E\u043C\u0430\u043D\u0434\u044B" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "max-h-[240px] space-y-1 overflow-y-auto pr-1", children: COMMAND_HINTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
            "button",
            {
              className: "block w-full rounded-md px-2 py-1 text-left transition-colors hover:bg-[var(--bg-3)]",
              title: c.desc,
              onClick: () => process2(c.phrase),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "truncate font-mono text-[12px]", style: { color: "var(--muted)" }, children: [
                  "\xAB",
                  c.phrase,
                  "\xBB"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "truncate text-[11px]", style: { color: "var(--faint)" }, children: c.desc })
              ]
            },
            c.phrase
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "label mb-1.5", children: "\u0424\u0440\u0430\u0437\u044B \u0437\u0430\u0434\u0430\u0447" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "max-h-[240px] space-y-1 overflow-y-auto pr-1", children: TASK_EXAMPLES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
            "button",
            {
              className: "block w-full truncate rounded-md px-2 py-1 text-left text-[12px] transition-colors hover:bg-[var(--bg-3)]",
              style: { color: "var(--muted)" },
              onClick: () => process2(c),
              children: [
                "\xAB",
                c,
                "\xBB"
              ]
            },
            c
          )) })
        ] })
      ] })
    ] })
  ] });
}
var import_react10, import_lucide_react9, import_jsx_runtime10, TASK_EXAMPLES;
var init_VoiceModal = __esm({
  "src/components/VoiceModal.tsx"() {
    "use strict";
    import_react10 = require("react");
    import_lucide_react9 = require("lucide-react");
    init_store();
    init_parser();
    init_nlu();
    init_desktop();
    init_ui();
    init_date();
    init_types();
    import_jsx_runtime10 = require("react/jsx-runtime");
    TASK_EXAMPLES = [
      "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C \u0432 \u0431\u0430\u043D\u043A \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 15:00 p1 #\u0434\u0435\u043B\u0430",
      "\u041F\u043E\u043B\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u044B \u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C \u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0414\u043E\u043C",
      "\u041E\u0442\u0447\u0451\u0442 \u043F\u043E \u0441\u043F\u0440\u0438\u043D\u0442\u0443 \u0432 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0441\u0440\u043E\u0447\u043D\u043E \u043D\u0430 2 \u0447\u0430\u0441\u0430",
      "\u0419\u043E\u0433\u0430 \u043F\u043E \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430\u043C \u0438 \u0441\u0440\u0435\u0434\u0430\u043C \u0432 08:00",
      "\u041A\u0443\u043F\u0438\u0442\u044C \u043F\u043E\u0434\u0430\u0440\u043E\u043A \u043C\u0430\u043C\u0435 25 \u0434\u0435\u043A\u0430\u0431\u0440\u044F p2 #\u0441\u0435\u043C\u044C\u044F",
      "\u0412\u0441\u0442\u0440\u0435\u0447\u0430 \u0441 \u043A\u043E\u043C\u0430\u043D\u0434\u043E\u0439 \u0437\u0430\u0432\u0442\u0440\u0430 \u0432 11:00 \u043D\u0430 30 \u043C\u0438\u043D\u0443\u0442"
    ];
  }
});

// src/components/FocusOverlay.tsx
function FocusOverlay() {
  const { state, dispatch } = useStore();
  const open = state.focusMode;
  const p = state.pomo;
  const s = state.settings;
  (0, import_react11.useEffect)(() => {
    if (!open) return;
    const h = (e) => {
      if (e.key === "Escape") dispatch({ type: "ui", patch: { focusMode: false } });
      const tag = e.target?.tagName;
      if (e.key === " " && tag !== "SELECT" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "BUTTON") {
        e.preventDefault();
        dispatch({ type: "pomo", op: p.running ? "pause" : "start" });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, p.running, dispatch]);
  const total = (p.phase === "focus" ? s.focusMin : p.phase === "break" ? s.breakMin : s.longBreakMin) * 60;
  const frac = total > 0 ? p.remaining / total : 0;
  const R = 130;
  const C = 2 * Math.PI * R;
  const task = state.tasks.find((t) => t.id === p.taskId);
  const activeTasks = (0, import_react11.useMemo)(() => state.tasks.filter((t) => !t.deletedAt && !t.archived && t.status !== "done").slice(0, 40), [state.tasks]);
  const todaySessions = state.sessions.filter((x) => x.kind === "focus" && new Date(x.start).toDateString() === (/* @__PURE__ */ new Date()).toDateString()).length;
  const phaseColor = p.phase === "focus" ? "var(--accent)" : "var(--ok)";
  if (!open) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
    "div",
    {
      className: "anim-fade fixed inset-0 z-[65] flex flex-col items-center justify-center overflow-hidden px-6",
      style: { background: "color-mix(in srgb, var(--bg) 78%, transparent)", WebkitBackdropFilter: "blur(30px) saturate(150%)", backdropFilter: "blur(30px) saturate(150%)" },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "pointer-events-none absolute inset-0", style: { background: `radial-gradient(700px 500px at 50% 42%, color-mix(in srgb, ${phaseColor} 10%, transparent), transparent 70%)` } }),
        [12, 28, 47, 63, 81, 90].map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "pointer-events-none absolute h-1 w-1 rounded-full", style: { left: `${x}%`, top: `${18 + i * 37 % 60}%`, background: phaseColor, opacity: 0.35, animation: `floaty ${5 + i}s ease-in-out infinite`, animationDelay: `${i * 0.7}s` } }, i)),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "absolute right-5 top-5 flex items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { className: "icon-btn", onClick: () => dispatch({ type: "settings", patch: { sound: !s.sound } }), title: "\u0417\u0432\u0443\u043A", children: s.sound ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.Volume2, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.VolumeX, { size: 16 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { className: "btn btn-outline", onClick: () => dispatch({ type: "ui", patch: { focusMode: false } }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.Minimize2, { size: 14 }),
            "\u0412\u044B\u0439\u0442\u0438",
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "kbd", children: "esc" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "mb-5 flex items-center gap-2", children: [
          p.phase === "focus" ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.Flame, { size: 16, style: { color: phaseColor } }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.Coffee, { size: 16, style: { color: phaseColor } }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "label", style: { color: phaseColor }, children: p.phase === "focus" ? "\u0433\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u0444\u043E\u043A\u0443\u0441" : p.phase === "break" ? "\u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0435\u0440\u0435\u0440\u044B\u0432" : "\u0434\u043B\u0438\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0440\u044B\u0432" }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
            "\u0446\u0438\u043A\u043B ",
            p.cycle + 1,
            " \xB7 \u0441\u0435\u0433\u043E\u0434\u043D\u044F ",
            todaySessions,
            " \u0441\u0435\u0441\u0441\u0438\u0439"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "relative", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("svg", { width: "300", height: "300", viewBox: "0 0 300 300", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("circle", { cx: "150", cy: "150", r: R, fill: "none", stroke: "color-mix(in srgb, var(--text) 8%, transparent)", strokeWidth: "6" }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
              "circle",
              {
                cx: "150",
                cy: "150",
                r: R,
                fill: "none",
                stroke: phaseColor,
                strokeWidth: "6",
                strokeLinecap: "round",
                strokeDasharray: C,
                strokeDashoffset: C * (1 - frac),
                transform: "rotate(-90 150 150)",
                style: { transition: "stroke-dashoffset 0.5s linear", filter: `drop-shadow(0 0 10px color-mix(in srgb, ${phaseColor} 60%, transparent))` }
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "absolute inset-0 flex flex-col items-center justify-center", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "font-mono text-[64px] font-bold tabular-nums leading-none tracking-tight", children: fmtClock(p.remaining) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "mt-2 text-[12.5px]", style: { color: "var(--muted)" }, children: p.running ? "\u0438\u0434\u0451\u0442 \u043E\u0442\u0441\u0447\u0451\u0442" : "\u043F\u0430\u0443\u0437\u0430 \xB7 \u043F\u0440\u043E\u0431\u0435\u043B \u2014 \u0441\u0442\u0430\u0440\u0442" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "mt-6 w-full max-w-[380px]", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
            "select",
            {
              className: "input text-center",
              value: p.taskId ?? "",
              onChange: (e) => dispatch({ type: "pomo/task", taskId: e.target.value || null }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("option", { value: "", children: "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u0444\u043E\u043A\u0443\u0441 \u2014 \u0431\u0435\u0437 \u0437\u0430\u0434\u0430\u0447\u0438" }),
                activeTasks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("option", { value: t.id, children: t.title }, t.id))
              ]
            }
          ),
          task && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "mt-2 text-center text-[12.5px]", style: { color: "var(--faint)" }, children: "\u0441\u0435\u0441\u0441\u0438\u044F \u0437\u0430\u043F\u0438\u0448\u0435\u0442\u0441\u044F \u0432 time tracking \u0437\u0430\u0434\u0430\u0447\u0438" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "mt-6 flex items-center gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { className: "icon-btn !h-11 !w-11", title: "\u0421\u0431\u0440\u043E\u0441", onClick: () => dispatch({ type: "pomo", op: "reset" }), children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.RotateCcw, { size: 17 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
            "button",
            {
              className: "btn btn-accent !h-13 !rounded-full !px-8 !text-[14px]",
              style: { height: 52 },
              onClick: () => dispatch({ type: "pomo", op: p.running ? "pause" : "start" }),
              children: [
                p.running ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.Pause, { size: 17 }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.Play, { size: 17 }),
                p.running ? "\u041F\u0430\u0443\u0437\u0430" : "\u0421\u0442\u0430\u0440\u0442"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { className: "icon-btn !h-11 !w-11", title: "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0444\u0430\u0437\u0443", onClick: () => dispatch({ type: "pomo", op: "skip" }), children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react10.SkipForward, { size: 17 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "mt-7 flex items-center gap-2", children: [
          Array.from({ length: s.cyclesBeforeLong }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "h-2 w-2 rounded-full transition-colors", style: { background: i < p.cycle % s.cyclesBeforeLong ? phaseColor : "color-mix(in srgb, var(--text) 14%, transparent)" } }, i)),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { className: "ml-2 font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
            s.focusMin,
            "/",
            s.breakMin,
            " \xB7 \u0434\u043B\u0438\u043D\u043D\u044B\u0439 ",
            s.longBreakMin,
            " \u043F\u043E\u0441\u043B\u0435 ",
            s.cyclesBeforeLong
          ] })
        ] })
      ]
    }
  );
}
var import_react11, import_lucide_react10, import_jsx_runtime11;
var init_FocusOverlay = __esm({
  "src/components/FocusOverlay.tsx"() {
    "use strict";
    import_react11 = require("react");
    import_lucide_react10 = require("lucide-react");
    init_store();
    init_date();
    import_jsx_runtime11 = require("react/jsx-runtime");
  }
});

// src/components/Toasts.tsx
function ToastItem({ toast }) {
  const { state, dispatch } = useStore();
  (0, import_react12.useEffect)(() => {
    const h = setTimeout(() => dispatch({ type: "toast/dismiss", id: toast.id }), toast.undo ? 6500 : 4200);
    return () => clearTimeout(h);
  }, [toast.id, toast.undo, dispatch]);
  const tone2 = TONE[toast.tone];
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "anim-toast card pointer-events-auto flex items-center gap-2.5 py-2.5 pl-3.5 pr-2", style: { borderColor: `color-mix(in srgb, ${tone2.color} 28%, var(--glass-border))` }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { style: { color: tone2.color }, children: tone2.icon }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "max-w-[300px] text-[14px] font-medium leading-snug", children: toast.text }),
    toast.undo && state.lastDeleted.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
      "button",
      {
        className: "btn btn-outline !h-7 !px-2.5 !text-[12.5px]",
        onClick: () => {
          dispatch({ type: "task/restore", ids: state.lastDeleted });
          dispatch({ type: "toast/dismiss", id: toast.id });
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_lucide_react11.Undo2, { size: 11 }),
          "\u0412\u0435\u0440\u043D\u0443\u0442\u044C"
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { className: "icon-btn !h-6 !w-6", onClick: () => dispatch({ type: "toast/dismiss", id: toast.id }), children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_lucide_react11.X, { size: 11 }) })
  ] });
}
function Toasts() {
  const { state } = useStore();
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-2", children: state.toasts.map((t) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(ToastItem, { toast: t }, t.id)) });
}
var import_react12, import_lucide_react11, import_jsx_runtime12, TONE;
var init_Toasts = __esm({
  "src/components/Toasts.tsx"() {
    "use strict";
    import_react12 = require("react");
    import_lucide_react11 = require("lucide-react");
    init_store();
    import_jsx_runtime12 = require("react/jsx-runtime");
    TONE = {
      ok: { color: "var(--ok)", icon: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_lucide_react11.CheckCircle2, { size: 15 }) },
      info: { color: "var(--info)", icon: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_lucide_react11.Info, { size: 15 }) },
      warn: { color: "var(--warn)", icon: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_lucide_react11.AlertTriangle, { size: 15 }) },
      danger: { color: "var(--danger)", icon: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_lucide_react11.Trash2, { size: 15 }) }
    };
  }
});

// src/components/TaskItem.tsx
function mapSub(subs, id, fn) {
  return subs.map((s) => s.id === id ? fn(s) : { ...s, children: mapSub(s.children, id, fn) });
}
function planInfo(plan, today) {
  const p = startOfDay(plan);
  if (p < today) return { text: "\u043F\u043B\u0430\u043D \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D", tone: "overdue" };
  if (p === today) return { text: "\u0432 \u043F\u043B\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F", tone: "today" };
  if (p === today + DAY) return { text: "\u0432 \u043F\u043B\u0430\u043D\u0435 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430", tone: "soon" };
  return { text: "\u043F\u043B\u0430\u043D: " + fmtDate(p), tone: "normal" };
}
function SubRow({ sub, depth, taskId }) {
  const { state, dispatch } = useStore();
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-center gap-2 py-[3px]", style: { paddingLeft: depth * 18 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
        "button",
        {
          type: "button",
          className: "grid h-[15px] w-[15px] flex-none place-items-center rounded-[5px] border transition-colors",
          style: { borderColor: sub.done ? "var(--ok)" : "var(--line-2)", background: sub.done ? "var(--ok)" : "transparent" },
          "aria-label": sub.done ? `\u0421\u043D\u044F\u0442\u044C \u043E\u0442\u043C\u0435\u0442\u043A\u0443: ${sub.title}` : `\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0443: ${sub.title}`,
          "aria-pressed": sub.done,
          onClick: (e) => {
            e.stopPropagation();
            dispatch({ type: "task/update", id: taskId, patch: { subtasks: mapSub(task.subtasks, sub.id, (s) => ({ ...s, done: !s.done })) } });
          },
          children: sub.done && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("svg", { width: "9", height: "9", viewBox: "0 0 12 12", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("path", { d: "M2 6.5L4.5 9L10 3", stroke: "var(--bg)", strokeWidth: "2", fill: "none", strokeLinecap: "round" }) })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "text-[13.5px]", style: { color: sub.done ? "var(--faint)" : "var(--muted)", textDecoration: sub.done ? "line-through" : "none" }, children: sub.title })
    ] }),
    sub.children.map((c) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(SubRow, { sub: c, depth: depth + 1, taskId }, c.id))
  ] });
}
function TaskItem({ task, index = 0, compact = false }) {
  const { state, dispatch, api } = useStore();
  const [confetti, setConfetti] = (0, import_react13.useState)([]);
  const [expanded, setExpanded] = (0, import_react13.useState)(false);
  const [over, setOver] = (0, import_react13.useState)(false);
  const [now, setNow] = (0, import_react13.useState)(Date.now());
  const tracking = isTracking(task);
  const [moving, setMoving] = (0, import_react13.useState)(false);
  const selected = state.selection.includes(task.id);
  (0, import_react13.useEffect)(() => {
    if (!tracking) return;
    const h = setInterval(() => setNow(Date.now()), 1e3);
    return () => clearInterval(h);
  }, [tracking]);
  const done = task.status === "done";
  const project = state.projects.find((p) => p.id === task.projectId);
  const prog = subtaskProgress(task.subtasks);
  const today = startOfDay(Date.now());
  const due = task.due ? humanDue(task.due, task.hasTime) : null;
  const plan = task.planDate != null && !done ? planInfo(task.planDate, today) : null;
  const plannedToday = task.planDate != null && startOfDay(task.planDate) === today;
  const openEntry = task.entries.find((e) => !e.end);
  const liveSec = task.trackedSec + (openEntry ? Math.round((now - openEntry.start) / 1e3) : 0);
  const pColor = PRIORITY_META[task.priority].color;
  const toggle = (e) => {
    e.stopPropagation();
    if (!done) {
      setConfetti(Array.from({ length: 10 }, (_, i) => i));
      setTimeout(() => setConfetti([]), 700);
    }
    api.toggleTask(task.id);
  };
  const togglePlanToday = () => {
    setMoving(false);
    dispatch({ type: "task/plan", ids: [task.id], planDate: plannedToday ? null : today });
  };
  const snooze = () => {
    setMoving(false);
    dispatch({ type: "task/snooze", id: task.id, minutes: 15 });
  };
  const hasMore = task.tags.length > 0 || !!task.recurrence || !!task.estimateMin || !!task.notes || prog.total > 0 || liveSec > 0 || !!task.reminderAt || task.status !== "todo" && task.status !== "waiting" && task.status !== "blocked";
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
    "div",
    {
      className: `card task-card group relative mb-2 cursor-pointer transition-all hover:-translate-y-[1px] anim-rise ${over ? "drop-hint" : ""}`,
      style: {
        animationDelay: `${Math.min(index * 30, 300)}ms`,
        borderColor: over || selected ? "var(--accent)" : void 0,
        background: selected ? "color-mix(in srgb, var(--accent) 8%, var(--glass-bg, var(--bg-2)))" : void 0,
        zIndex: moving ? 20 : void 0
      },
      onMouseLeave: () => setMoving(false),
      draggable: true,
      onDragStart: (e) => {
        e.dataTransfer.setData("text/task", task.id);
        e.dataTransfer.effectAllowed = "move";
        e.currentTarget.classList.add("dragging");
      },
      onDragEnd: (e) => e.currentTarget.classList.remove("dragging"),
      onDragOver: (e) => {
        if (e.dataTransfer.types.includes("text/task")) {
          e.preventDefault();
          setOver(true);
        }
      },
      onDragLeave: () => setOver(false),
      onDrop: (e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData("text/task");
        if (id && id !== task.id) dispatch({ type: "task/reorder", dragId: id, overId: task.id });
      },
      onClick: (e) => {
        if (e.ctrlKey || e.metaKey || state.selection.length) dispatch({ type: "select", id: task.id });
        else dispatch({ type: "ui", patch: { selectedTaskId: task.id } });
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-start gap-3 px-3.5 py-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "mt-1.5 hidden cursor-grab opacity-0 transition-opacity group-hover:opacity-40 group-focus-within:opacity-40 sm:block", title: "\u041F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u044C", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.GripVertical, { size: 13 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
            "button",
            {
              type: "button",
              className: `task-check mt-[2px] grid h-[19px] w-[19px] flex-none place-items-center rounded-full border-2 transition-all ${done ? "checked" : ""}`,
              style: { borderColor: done ? "var(--ok)" : pColor, background: done ? "var(--ok)" : "transparent" },
              onClick: toggle,
              "aria-label": done ? `\u0412\u0435\u0440\u043D\u0443\u0442\u044C \u0432 \u0440\u0430\u0431\u043E\u0442\u0443: ${task.title}` : `\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C: ${task.title}`,
              "aria-pressed": done,
              children: [
                done && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 12 12", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("path", { d: "M2 6.5L4.5 9L10 3", stroke: "var(--bg)", strokeWidth: "2.2", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }) }),
                confetti.map((i) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "confetti-bit", style: {
                  background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  ["--dx"]: `${Math.cos(i / 10 * Math.PI * 2) * (26 + i % 3 * 9)}px`,
                  ["--dy"]: `${Math.sin(i / 10 * Math.PI * 2) * (26 + i % 4 * 7)}px`,
                  ["--rot"]: `${i * 53}deg`
                } }, i))
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "truncate text-[15px] font-medium leading-snug", style: { color: done ? "var(--faint)" : "var(--text)", textDecoration: done ? "line-through" : "none" }, children: task.title }),
              !done && task.priority <= 2 && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                "span",
                {
                  className: "chip flex-none gap-1",
                  style: { background: `color-mix(in srgb, ${pColor} 14%, transparent)`, color: pColor },
                  title: PRIORITY_META[task.priority].label,
                  role: "img",
                  "aria-label": `\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442: ${PRIORITY_META[task.priority].label}`,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Flag, { size: 10, style: { fill: pColor, fillOpacity: 0.35 } }),
                    "P",
                    task.priority
                  ]
                }
              ),
              !done && (task.status === "waiting" || task.status === "blocked") && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                "span",
                {
                  className: "chip flex-none",
                  style: { background: `color-mix(in srgb, ${STATUS_META[task.status].color} 14%, transparent)`, color: STATUS_META[task.status].color },
                  children: STATUS_META[task.status].label.toLowerCase()
                }
              )
            ] }),
            !compact && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1", children: [
              due && !done && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                "span",
                {
                  className: "inline-flex items-center gap-1 font-mono text-[12px] font-medium",
                  style: { color: toneColor(due.tone) },
                  title: "\u0414\u0435\u0434\u043B\u0430\u0439\u043D \u2014 \u043A\u0440\u0430\u0439\u043D\u0438\u0439 \u0441\u0440\u043E\u043A",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.CalendarClock, { size: 11 }),
                    due.text
                  ]
                }
              ),
              plan && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                "span",
                {
                  className: "inline-flex items-center gap-1 font-mono text-[12px] font-medium",
                  style: { color: toneColor(plan.tone) },
                  title: "\u041F\u043B\u0430\u043D \u2014 \u0434\u0435\u043D\u044C, \u043A\u043E\u0433\u0434\u0430 \u0432\u044B \u0441\u043E\u0431\u0438\u0440\u0430\u0435\u0442\u0435\u0441\u044C \u0434\u0435\u043B\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 (\u043D\u0435 \u0434\u0435\u0434\u043B\u0430\u0439\u043D)",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.CalendarCheck, { size: 11 }),
                    plan.text
                  ]
                }
              ),
              project && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(ProjectChip, { project }),
              !done && !due && !plan && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "\u043A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C" })
            ] }),
            !compact && hasMore && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: `task-more ${expanded ? "open" : ""}`, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1", children: [
              task.status !== "todo" && task.status !== "waiting" && task.status !== "blocked" && task.status !== "done" && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                "span",
                {
                  className: "chip",
                  style: { background: `color-mix(in srgb, ${STATUS_META[task.status].color} 14%, transparent)`, color: STATUS_META[task.status].color },
                  children: STATUS_META[task.status].label
                }
              ),
              task.tags.slice(0, 3).map((t) => /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
                "#",
                t
              ] }, t)),
              task.tags.length > 3 && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
                "+",
                task.tags.length - 3
              ] }),
              task.recurrence && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "inline-flex items-center gap-1 text-[12px]", style: { color: "var(--accent-text)" }, title: RECURRENCE_LABEL(task.recurrence), role: "img", "aria-label": `\u041F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435: ${RECURRENCE_LABEL(task.recurrence)}`, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Repeat, { size: 11 }) }),
              task.estimateMin ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "inline-flex items-center gap-1 font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Hourglass, { size: 10 }),
                fmtMin(task.estimateMin)
              ] }) : null,
              task.notes && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.StickyNote, { size: 11, style: { color: "var(--faint)" }, role: "img", "aria-label": "\u0415\u0441\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0438" }),
              task.reminderAt && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "inline-flex items-center gap-1 font-mono text-[12px]", style: { color: "var(--accent-text)" }, title: "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.BellRing, { size: 10 }) }),
              prog.total > 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                "button",
                {
                  type: "button",
                  className: "inline-flex items-center gap-1.5",
                  "aria-expanded": expanded,
                  "aria-label": `\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438: \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E ${prog.done} \u0438\u0437 ${prog.total}`,
                  onClick: (e) => {
                    e.stopPropagation();
                    setExpanded((v) => !v);
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Bar, { value: prog.done / prog.total, className: "!h-[4px] w-10" }),
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--muted)" }, children: [
                      prog.done,
                      "/",
                      prog.total
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.ChevronDown, { size: 11, style: { color: "var(--faint)", transform: expanded ? "rotate(180deg)" : "none", transition: "transform .2s" } })
                  ]
                }
              ),
              liveSec > 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "inline-flex items-center gap-1 font-mono text-[12px]", style: { color: tracking ? "var(--p1)" : "var(--faint)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Timer, { size: 10, style: tracking ? { animation: "pulseDot 1.4s infinite" } : void 0 }),
                fmtDur(liveSec)
              ] })
            ] }) }) }),
            expanded && prog.total > 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "anim-fade mt-2 border-t pt-2", style: { borderColor: "var(--line)" }, onClick: (e) => e.stopPropagation(), children: task.subtasks.map((s) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(SubRow, { sub: s, depth: 0, taskId: task.id }, s.id)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
            "div",
            {
              className: `task-actions flex flex-none items-center gap-0.5 ${moving ? "open" : ""}`,
              onClick: (e) => e.stopPropagation(),
              role: "group",
              "aria-label": `\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0441 \u0437\u0430\u0434\u0430\u0447\u0435\u0439 \xAB${task.title}\xBB`,
              children: [
                !done && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "relative", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "icon-btn !h-7 !w-7",
                        title: "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438",
                        "aria-label": "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0438\u043B\u0438 \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
                        "aria-haspopup": "menu",
                        "aria-expanded": moving,
                        onClick: () => setMoving((v) => !v),
                        children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.CalendarArrowUp, { size: 14 })
                      }
                    ),
                    moving && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "card anim-pop absolute right-0 top-8 z-30 w-56 p-1", style: { boxShadow: "var(--shadow)" }, role: "menu", "aria-label": "\u041F\u0435\u0440\u0435\u043D\u043E\u0441 \u0438 \u043F\u043B\u0430\u043D", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("button", { type: "button", role: "menuitem", className: "btn btn-ghost w-full !justify-start !text-[13px]", onClick: togglePlanToday, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.CalendarCheck, { size: 13 }),
                        plannedToday ? "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u043F\u043B\u0430\u043D\u0430 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F" : "\u0412 \u043F\u043B\u0430\u043D \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "my-1 h-px", style: { background: "var(--line)" } }),
                      MOVES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                        "button",
                        {
                          type: "button",
                          role: "menuitem",
                          className: "btn btn-ghost w-full !justify-start !text-[13px]",
                          onClick: () => {
                            setMoving(false);
                            dispatch({ type: "tasks/move", ids: [task.id], days: m.days });
                          },
                          children: m.label
                        },
                        String(m.days)
                      )),
                      task.recurrence && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "my-1 h-px", style: { background: "var(--line)" } }),
                        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                          "button",
                          {
                            type: "button",
                            role: "menuitem",
                            className: "btn btn-ghost w-full !justify-start !text-[13px]",
                            onClick: () => {
                              setMoving(false);
                              dispatch({ type: "task/skip", id: task.id });
                            },
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.SkipForward, { size: 13 }),
                              "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435"
                            ]
                          }
                        )
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "icon-btn !h-7 !w-7", title: "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442", "aria-label": "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442", onClick: snooze, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.BellRing, { size: 13 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "icon-btn !h-7 !w-7",
                      title: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C",
                      "aria-label": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
                      "aria-pressed": selected,
                      onClick: () => dispatch({ type: "select", id: task.id }),
                      children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.CheckSquare, { size: 13 })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "icon-btn !h-7 !w-7",
                      title: tracking ? "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0442\u0440\u0435\u043A\u0438\u043D\u0433" : "\u0421\u0442\u0430\u0440\u0442 \u0442\u0440\u0435\u043A\u0438\u043D\u0433\u0430",
                      "aria-label": tracking ? "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0442\u0440\u0435\u043A\u0438\u043D\u0433" : "\u0421\u0442\u0430\u0440\u0442 \u0442\u0440\u0435\u043A\u0438\u043D\u0433\u0430",
                      "aria-pressed": tracking,
                      style: tracking ? { color: "var(--p1)" } : void 0,
                      onClick: () => dispatch({ type: "track/toggle", id: task.id }),
                      children: tracking ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Square, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Play, { size: 12 })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "icon-btn !h-7 !w-7",
                      title: "\u0424\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 (\u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E)",
                      "aria-label": "\u0424\u043E\u043A\u0443\u0441 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 (\u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E)",
                      onClick: () => {
                        dispatch({ type: "pomo/task", taskId: task.id });
                        dispatch({ type: "pomo", op: "start" });
                        api.toast("\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E: " + task.title, "ok");
                      },
                      children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Timer, { size: 13 })
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "icon-btn !h-7 !w-7",
                    title: task.archived ? "\u0418\u0437 \u0430\u0440\u0445\u0438\u0432\u0430" : "\u0412 \u0430\u0440\u0445\u0438\u0432",
                    "aria-label": task.archived ? "\u0412\u0435\u0440\u043D\u0443\u0442\u044C \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430" : "\u0412 \u0430\u0440\u0445\u0438\u0432",
                    onClick: () => dispatch({ type: "task/archive", id: task.id, archived: !task.archived }),
                    children: task.archived ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.ArchiveRestore, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Archive, { size: 13 })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "icon-btn !h-7 !w-7 hover:!text-[var(--danger)]",
                    title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
                    "aria-label": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
                    onClick: () => api.deleteTasks([task.id]),
                    children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_lucide_react12.Trash2, { size: 13 })
                  }
                )
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "absolute inset-y-3 left-0 w-[3px] rounded-r", style: { background: pColor, opacity: done ? 0.15 : task.priority === 1 ? 0.9 : 0.45 } })
      ]
    }
  );
}
var import_react13, import_lucide_react12, import_jsx_runtime13, CONFETTI_COLORS, toneColor;
var init_TaskItem = __esm({
  "src/components/TaskItem.tsx"() {
    "use strict";
    import_react13 = require("react");
    import_lucide_react12 = require("lucide-react");
    init_types();
    init_store();
    init_date();
    init_ui();
    init_Extras();
    import_jsx_runtime13 = require("react/jsx-runtime");
    CONFETTI_COLORS = ["var(--accent)", "var(--p2)", "var(--p3)", "var(--ok)", "var(--p1)"];
    toneColor = (tone2) => tone2 === "overdue" ? "var(--danger)" : tone2 === "today" ? "var(--accent-text)" : tone2 === "soon" ? "var(--p3)" : "var(--muted)";
  }
});

// src/views/ListView.tsx
function ListView() {
  const { state, dispatch } = useStore();
  const tasks = (0, import_react14.useMemo)(() => selectTasks(state), [state]);
  const groups = (0, import_react14.useMemo)(() => {
    if (["manual", "created", "priority"].includes(state.sort) || state.section.kind === "someday") {
      return [{ label: state.section.kind === "someday" ? "\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C" : "", items: tasks }];
    }
    const today = startOfDay(Date.now());
    const now = Date.now();
    const g2 = { over: [], today: [], tomorrow: [], week: [], later: [], someday: [], done: [] };
    for (const t of tasks) {
      if (t.status === "done") {
        g2.done.push(t);
        continue;
      }
      const dueDay = t.due !== null ? startOfDay(t.due) : null;
      const planDay = t.planDate != null ? startOfDay(t.planDate) : null;
      if (dueDay !== null && dueDay <= today && t.due < now) {
        g2.over.push(t);
        continue;
      }
      const days = [dueDay, planDay].filter((d) => d !== null);
      if (!days.length) {
        g2.someday.push(t);
        continue;
      }
      const first = Math.min(...days);
      if (first <= today) g2.today.push(t);
      else if (first <= today + DAY) g2.tomorrow.push(t);
      else if (first < today + 7 * DAY) g2.week.push(t);
      else g2.later.push(t);
    }
    return [
      { label: "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E", items: g2.over, color: "var(--danger)" },
      { label: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F", items: g2.today, color: "var(--accent-text)" },
      { label: "\u0417\u0430\u0432\u0442\u0440\u0430", items: g2.tomorrow },
      { label: "\u041D\u0430 \u044D\u0442\u043E\u0439 \u043D\u0435\u0434\u0435\u043B\u0435", items: g2.week },
      { label: "\u041F\u043E\u0437\u0436\u0435", items: g2.later },
      { label: "\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C", items: g2.someday },
      { label: "\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E", items: g2.done, color: "var(--ok)" }
    ].filter((x) => x.items.length > 0);
  }, [tasks, state.sort, state.section.kind]);
  const chips = [];
  if (state.statusFilter) {
    const m = STATUS_META[state.statusFilter];
    chips.push({
      key: "status",
      text: "\u0421\u0442\u0430\u0442\u0443\u0441: " + m.label,
      color: m.color,
      title: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u0441\u0442\u0430\u0442\u0443\u0441\u0430",
      clear: { statusFilter: null }
    });
  }
  if (state.priorityFilter) {
    const m = PRIORITY_META[state.priorityFilter];
    chips.push({ key: "prio", text: "\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442: " + m.label, color: m.color, title: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0430", clear: { priorityFilter: null } });
  }
  if (state.projectFilter) {
    const name = state.projectFilter === "none" ? "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" : state.projects.find((p) => p.id === state.projectFilter)?.name ?? "\u041F\u0440\u043E\u0435\u043A\u0442";
    chips.push({ key: "project", text: "\u041F\u0440\u043E\u0435\u043A\u0442: " + name, title: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u043F\u0440\u043E\u0435\u043A\u0442\u0430", clear: { projectFilter: null } });
  }
  if (state.tagFilter) chips.push({ key: "tag", text: "\u0422\u0435\u0433: #" + state.tagFilter, title: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u0442\u0435\u0433\u0430", clear: { tagFilter: null } });
  if (state.overdueOnly) chips.push({ key: "overdue", text: "\u0422\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043D\u044B\u0435", color: "var(--danger)", title: "\u0421\u043D\u044F\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043D\u044B\u0445", clear: { overdueOnly: false } });
  if (state.noDateOnly) chips.push({ key: "nodate", text: "\u0411\u0435\u0437 \u0434\u0430\u0442\u044B \u0438 \u043F\u043B\u0430\u043D\u0430", title: "\u0421\u043D\u044F\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \xAB\u0431\u0435\u0437 \u0434\u0430\u0442\u044B\xBB", clear: { noDateOnly: false } });
  const filterCount = activeFilterCount(state);
  if (tasks.length === 0) {
    const hasQuery = !!state.search.trim();
    return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
      Empty,
      {
        icon: hasQuery ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react13.Inbox, { size: 26 }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react13.CheckCircle2, { size: 26 }),
        title: hasQuery ? "\u041D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E" : filterCount > 0 ? "\u041F\u043E\u0434 \u0444\u0438\u043B\u044C\u0442\u0440\u044B \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442" : state.section.kind === "someday" ? "\u0411\u044D\u043A\u043B\u043E\u0433 \u043F\u0443\u0441\u0442" : "\u0417\u0430\u0434\u0430\u0447 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442",
        sub: hasQuery ? `\u041F\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0443 \xAB${state.search.trim()}\xBB \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435\u0442. \u041F\u043E\u0438\u0441\u043A \u0438\u0434\u0451\u0442 \u043F\u043E \u0432\u0441\u0435\u043C \u0440\u0430\u0437\u0434\u0435\u043B\u0430\u043C: \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044E, \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u043C, \u0442\u0435\u0433\u0430\u043C \u0438 \u043F\u0440\u043E\u0435\u043A\u0442\u0443.` : filterCount > 0 ? "\u0421\u0431\u0440\u043E\u0441\u044C\u0442\u0435 \u0447\u0430\u0441\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432 \u0432\u0432\u0435\u0440\u0445\u0443 \u2014 \u0438\u043B\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 \u044D\u0442\u043E\u0442 \u043D\u0430\u0431\u043E\u0440 \u043A\u0430\u043A \u0443\u043C\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A." : "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0443 \u0447\u0435\u0440\u0435\u0437 \u0441\u0442\u0440\u043E\u043A\u0443 \u0432\u044B\u0448\u0435 \u2014 \u043C\u043E\u0436\u043D\u043E \u043F\u0438\u0441\u0430\u0442\u044C \u0442\u0430\u043A: \xAB\u0437\u0430\u0432\u0442\u0440\u0430 \u0432 15:00 p1 #\u0434\u043E\u043C\xBB."
      }
    );
  }
  let idx = 0;
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "pb-8", children: [
    chips.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "mb-2 flex flex-wrap items-center gap-1.5", "aria-label": "\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0444\u0438\u043B\u044C\u0442\u0440\u044B", children: [
      chips.map((c) => /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
        "span",
        {
          className: "chip",
          style: { background: c.color ? `color-mix(in srgb, ${c.color} 14%, transparent)` : "var(--bg-3)", color: c.color ?? "var(--text)" },
          children: [
            c.text,
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: "ml-1 grid h-4 w-4 place-items-center rounded-full opacity-70 hover:opacity-100",
                title: c.title,
                "aria-label": c.title,
                onClick: () => dispatch({ type: "ui", patch: c.clear }),
                children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react13.X, { size: 10 })
              }
            )
          ]
        },
        c.key
      )),
      filterCount > 1 && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
        "button",
        {
          type: "button",
          className: "btn btn-ghost !h-7 !px-2 !text-[12px]",
          onClick: () => dispatch({ type: "ui", patch: { statusFilter: null, priorityFilter: null, projectFilter: null, tagFilter: null, overdueOnly: false, noDateOnly: false } }),
          children: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0432\u0441\u0435"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: "ml-auto font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
        "\u041D\u0430\u0439\u0434\u0435\u043D\u043E: ",
        tasks.length
      ] })
    ] }),
    groups.map((g2) => /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "mb-1", children: [
      g2.label && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "mb-2 mt-4 flex items-center gap-2.5 first:mt-0", children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: "label", style: { color: g2.color ?? "var(--faint)" }, children: g2.label }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: g2.items.length }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "h-px flex-1", style: { background: "var(--line)" } })
      ] }),
      g2.items.map((t) => /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(TaskItem, { task: t, index: idx++ }, t.id))
    ] }, g2.label || "flat")),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "mt-4 flex flex-wrap items-center justify-center gap-1.5 text-center text-[12px]", style: { color: "var(--faint)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react13.MoveVertical, { size: 11 }),
      "Ctrl+\u0449\u0435\u043B\u0447\u043E\u043A \u2014 \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \xB7 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0435 \u043C\u0435\u043D\u044F\u0435\u0442 \u043F\u043E\u0440\u044F\u0434\u043E\u043A \xB7 \u043D\u0430\u0432\u0435\u0434\u0438\u0442\u0435 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0443, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438 \u0438 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F"
    ] })
  ] });
}
var import_react14, import_lucide_react13, import_jsx_runtime14;
var init_ListView = __esm({
  "src/views/ListView.tsx"() {
    "use strict";
    import_react14 = require("react");
    import_lucide_react13 = require("lucide-react");
    init_types();
    init_store();
    init_TaskItem();
    init_ui();
    init_date();
    import_jsx_runtime14 = require("react/jsx-runtime");
  }
});

// src/views/KanbanView.tsx
function KCard({ task, index }) {
  const { state, dispatch } = useStore();
  const project = state.projects.find((p) => p.id === task.projectId);
  const prog = subtaskProgress(task.subtasks);
  const due = task.due ? humanDue(task.due, task.hasTime) : null;
  const done = task.status === "done";
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
    "div",
    {
      className: "card task-card group mb-2 cursor-grab p-3 transition-all hover:-translate-y-[2px] active:cursor-grabbing anim-rise",
      style: { animationDelay: `${Math.min(index * 40, 240)}ms` },
      draggable: true,
      onDragStart: (e) => {
        e.dataTransfer.setData("text/task", task.id);
        e.dataTransfer.effectAllowed = "move";
        e.currentTarget.classList.add("dragging");
      },
      onDragEnd: (e) => e.currentTarget.classList.remove("dragging"),
      onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: task.id } }),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "mt-[5px] h-2 w-2 flex-none rounded-full", style: { background: PRIORITY_META[task.priority].color }, title: PRIORITY_META[task.priority].label }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "min-w-0 flex-1 text-[14px] font-medium leading-snug", style: { color: done ? "var(--faint)" : "var(--text)", textDecoration: done ? "line-through" : "none" }, children: task.title }),
          isTracking(task) && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react14.Timer, { size: 12, className: "mt-0.5 flex-none", style: { color: "var(--p1)", animation: "pulseDot 1.4s infinite" } })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "mt-2 flex flex-wrap items-center gap-x-2 gap-y-1", children: [
          due && !done && /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("span", { className: "inline-flex items-center gap-1 font-mono text-[12px]", style: { color: due.tone === "overdue" ? "var(--danger)" : "var(--muted)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react14.CalendarClock, { size: 10 }),
            due.text
          ] }),
          task.recurrence && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react14.Repeat, { size: 10, style: { color: "var(--accent-text)" } }),
          project && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "chip project-chip", style: { "--pc": project.color }, children: project.name }),
          task.tags.slice(0, 1).map((t) => /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
            "#",
            t
          ] }, t))
        ] }),
        prog.total > 0 && /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "mt-2 flex items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Bar, { value: prog.done / prog.total, className: "flex-1 !h-[4px]" }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("span", { className: "font-mono text-[11px]", style: { color: "var(--faint)" }, children: [
            prog.done,
            "/",
            prog.total
          ] })
        ] })
      ]
    }
  );
}
function KanbanView() {
  const { state, dispatch, api } = useStore();
  const tasks = (0, import_react15.useMemo)(() => selectTasks(state), [state]);
  const [overCol, setOverCol] = (0, import_react15.useState)(null);
  const addIn = (status) => {
    const minOrder = Math.min(0, ...state.tasks.map((t2) => t2.order));
    const t = api.addTask({
      title: "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430",
      status,
      projectId: state.section.kind === "project" ? state.section.id : null,
      order: minOrder - 1,
      completedAt: status === "done" ? Date.now() : null
    });
    dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "flex h-full gap-3 overflow-x-auto pb-4", children: STATUS_ORDER.map((status) => {
    const items = tasks.filter((t) => t.status === status);
    const meta = STATUS_META[status];
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
      "div",
      {
        className: `kanban-col flex h-full w-[262px] flex-none flex-col rounded-2xl border p-2.5 transition-colors lg:flex-1 lg:w-auto ${overCol === status ? "drag-over" : ""}`,
        onDragOver: (e) => {
          if (e.dataTransfer.types.includes("text/task")) {
            e.preventDefault();
            setOverCol(status);
          }
        },
        onDragLeave: (e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOverCol(null);
        },
        onDrop: (e) => {
          e.preventDefault();
          setOverCol(null);
          const id = e.dataTransfer.getData("text/task");
          const t = state.tasks.find((x) => x.id === id);
          if (t && t.status !== status) {
            api.setStatus(id, status);
            playClick();
          }
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "mb-2.5 flex items-center gap-2 px-1.5 pt-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "h-2.5 w-2.5 rounded-[4px]", style: { background: meta.color, boxShadow: `0 0 10px color-mix(in srgb, ${meta.color} 60%, transparent)` } }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "text-[13.5px] font-bold", children: meta.label }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: items.length }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("button", { className: "icon-btn ml-auto !h-6 !w-6", onClick: () => addIn(status), title: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0432 \u043A\u043E\u043B\u043E\u043D\u043A\u0443", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react14.Plus, { size: 13 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "min-h-0 flex-1 overflow-y-auto px-0.5 pb-2", children: [
            items.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(KCard, { task: t, index: i }, t.id)),
            items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "grid h-24 place-items-center rounded-xl border border-dashed text-[12.5px]", style: { borderColor: "var(--line)", color: "var(--faint)" }, children: "\u041F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0441\u044E\u0434\u0430" })
          ] })
        ]
      },
      status
    );
  }) });
}
var import_react15, import_lucide_react14, import_jsx_runtime15;
var init_KanbanView = __esm({
  "src/views/KanbanView.tsx"() {
    "use strict";
    import_react15 = require("react");
    import_lucide_react14 = require("lucide-react");
    init_types();
    init_store();
    init_date();
    init_ui();
    init_sound();
    import_jsx_runtime15 = require("react/jsx-runtime");
  }
});

// src/views/CalendarView.tsx
function CalendarView() {
  const { state, dispatch, api } = useStore();
  const today = (0, import_react16.useMemo)(() => startOfDay(Date.now()), []);
  const [mode, setMode] = (0, import_react16.useState)("month");
  const [month, setMonth] = (0, import_react16.useState)(() => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  });
  const [selected, setSelected] = (0, import_react16.useState)(today);
  const [overDay, setOverDay] = (0, import_react16.useState)(null);
  const [now] = (0, import_react16.useState)(() => Date.now());
  const tasks = (0, import_react16.useMemo)(() => {
    let list = state.tasks.filter((t) => !t.deletedAt && !t.archived && t.due !== null);
    if (state.section.kind === "project") list = list.filter((t) => t.projectId === state.section.id);
    if (state.section.kind === "tag") list = list.filter((t) => t.tags.includes(state.section.name));
    return list;
  }, [state.tasks, state.section]);
  const byDay = (0, import_react16.useMemo)(() => {
    const m = /* @__PURE__ */ new Map();
    for (const t of tasks) {
      const k = dayKey(t.due);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(t);
    }
    return m;
  }, [tasks]);
  const dayTasks = (day) => {
    const list = (byDay.get(dayKey(day)) ?? []).slice();
    return list.sort((a, b) => Number(b.hasTime) - Number(a.hasTime) || (a.due ?? 0) - (b.due ?? 0) || a.priority - b.priority);
  };
  const cells = (0, import_react16.useMemo)(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7;
    const start = month - offset * DAY;
    return Array.from({ length: 42 }, (_, i) => start + i * DAY);
  }, [month]);
  const weekStart = (0, import_react16.useMemo)(() => selected - (new Date(selected).getDay() + 6) % 7 * DAY, [selected]);
  const md = new Date(month);
  const selTasks = dayTasks(selected);
  const addOn = (day, hour = 9) => {
    const t = api.addTask({ title: "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430", due: atTime(day, hour, 0), hasTime: mode === "day", projectId: state.section.kind === "project" ? state.section.id : null });
    dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
  };
  const shift = (dir) => {
    if (mode === "month") {
      const d = new Date(month);
      d.setMonth(d.getMonth() + dir);
      setMonth(d.getTime());
    } else if (mode === "week") {
      setSelected((s) => s + dir * 7 * DAY);
      setMonth((m) => {
        const d = new Date(m);
        d.setMonth(d.getMonth() + dir);
        return d.getTime();
      });
    } else {
      setSelected((s) => s + dir * DAY);
    }
  };
  const goToday = () => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    setMonth(d.getTime());
    setSelected(today);
  };
  const dropOnDay = (day, id) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    const old = t.due !== null && t.hasTime ? new Date(t.due) : { getHours: () => 18, getMinutes: () => 0 };
    const due = atTime(day, old.getHours(), old.getMinutes());
    if (t.due === null || dayKey(due) !== dayKey(t.due)) {
      dispatch({ type: "task/update", id, patch: { due } });
      api.toast(`\u0414\u0435\u0434\u043B\u0430\u0439\u043D \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0451\u043D: ${t.title}`, "ok");
    }
  };
  const rangeTitle = (() => {
    if (mode === "month") return `${MONTHS2[md.getMonth()]} ${md.getFullYear()}`;
    if (mode === "week") {
      const end = weekStart + 6 * DAY;
      const a = new Date(weekStart);
      const b = new Date(end);
      return `${a.getDate()} ${MONTHS2[a.getMonth()].slice(0, 3).toLowerCase()} \u2014 ${b.getDate()} ${MONTHS2[b.getMonth()].slice(0, 3).toLowerCase()} ${b.getFullYear()}`;
    }
    const d = new Date(selected);
    return `${d.getDate()} ${MONTHS_FULL_LOCAL[d.getMonth()]} ${d.getFullYear()}`;
  })();
  const stepLabel = mode === "month" ? "\u043C\u0435\u0441\u044F\u0446" : mode === "week" ? "\u043D\u0435\u0434\u0435\u043B\u044E" : "\u0434\u0435\u043D\u044C";
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex h-full min-h-0 flex-col pb-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "mb-3 flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "seg", role: "group", "aria-label": "\u0412\u0438\u0434 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F", children: ["month", "week", "day"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
        "button",
        {
          type: "button",
          className: "seg-btn !h-8 !px-2.5",
          "aria-pressed": mode === m,
          onClick: () => setMode(m),
          children: m === "month" ? "\u041C\u0435\u0441\u044F\u0446" : m === "week" ? "\u041D\u0435\u0434\u0435\u043B\u044F" : "\u0414\u0435\u043D\u044C"
        },
        m
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "font-display text-[15px] font-bold", children: rangeTitle }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "ml-auto flex items-center gap-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("button", { type: "button", className: "icon-btn", "aria-label": `\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 ${stepLabel}`, title: `\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 ${stepLabel}`, onClick: () => shift(-1), children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.ChevronLeft, { size: 16 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("button", { type: "button", className: "btn btn-outline !h-8 !text-[13px]", onClick: goToday, children: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F" }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("button", { type: "button", className: "icon-btn", "aria-label": `\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 ${stepLabel}`, title: `\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 ${stepLabel}`, onClick: () => shift(1), children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.ChevronRight, { size: 16 }) })
      ] })
    ] }),
    mode === "month" && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(import_jsx_runtime16.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "grid grid-cols-7 gap-1", children: [
        WD3.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "pb-1 text-center font-mono text-[12px] uppercase", style: { color: i >= 5 ? "var(--p2)" : "var(--faint)" }, children: d }, d)),
        cells.map((day) => {
          const d = new Date(day);
          const inMonth = d.getMonth() === md.getMonth();
          const isToday = day === today;
          const isSel = day === selected;
          const items = byDay.get(dayKey(day)) ?? [];
          const active = items.filter((t) => t.status !== "done");
          return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
            "div",
            {
              className: `cal-day group relative min-h-[64px] cursor-pointer rounded-lg border p-1 transition-all sm:min-h-[76px] ${overDay === day ? "drag-over" : ""}`,
              style: {
                borderColor: isSel ? "color-mix(in srgb, var(--accent) 60%, transparent)" : "var(--line)",
                background: isToday ? "color-mix(in srgb, var(--accent) 7%, var(--glass-bg-strong))" : inMonth ? "var(--glass-bg-strong)" : "transparent",
                opacity: inMonth ? 1 : 0.45
              },
              onClick: () => setSelected(day),
              onDragOver: (e) => {
                if (e.dataTransfer.types.includes("text/task")) {
                  e.preventDefault();
                  setOverDay(day);
                }
              },
              onDragLeave: () => setOverDay(null),
              onDrop: (e) => {
                e.preventDefault();
                setOverDay(null);
                dropOnDay(day, e.dataTransfer.getData("text/task"));
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex items-center justify-between px-0.5", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
                    "span",
                    {
                      className: "grid h-[19px] w-[19px] place-items-center rounded-full font-mono text-[12px] font-semibold",
                      style: isToday ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" },
                      children: d.getDate()
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "icon-btn !h-5 !w-5 opacity-0 focus-visible:opacity-100 group-hover:opacity-100",
                      title: "\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0430 \u044D\u0442\u043E\u0442 \u0434\u0435\u043D\u044C",
                      "aria-label": `\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u043D\u0430 ${d.getDate()} ${MONTHS2[d.getMonth()].toLowerCase()}`,
                      onClick: (e) => {
                        e.stopPropagation();
                        addOn(day);
                      },
                      children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.Plus, { size: 10 })
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "mt-0.5 space-y-[2px]", children: [
                  items.slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
                    "div",
                    {
                      className: "truncate rounded-[4px] px-1 py-[1px] text-[11px] font-medium leading-tight",
                      draggable: true,
                      onDragStart: (e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData("text/task", t.id);
                        e.dataTransfer.effectAllowed = "move";
                      },
                      style: {
                        background: `color-mix(in srgb, ${PRIORITY_META[t.priority].color} ${t.status === "done" ? 7 : 14}%, transparent)`,
                        color: t.status === "done" ? "var(--faint)" : PRIORITY_META[t.priority].color,
                        textDecoration: t.status === "done" ? "line-through" : "none"
                      },
                      title: `${t.title}${t.hasTime ? " \xB7 " + fmtTime(t.due) : ""} \xB7 \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u043D\u0430 \u0434\u0440\u0443\u0433\u043E\u0439 \u0434\u0435\u043D\u044C`,
                      onClick: (e) => {
                        e.stopPropagation();
                        dispatch({ type: "ui", patch: { selectedTaskId: t.id } });
                      },
                      children: t.title
                    },
                    t.id
                  )),
                  items.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "px-1 font-mono text-[11px]", style: { color: "var(--faint)" }, children: [
                    "+",
                    items.length - 2,
                    " \u0435\u0449\u0451"
                  ] })
                ] }),
                active.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "absolute bottom-1 right-1 h-1 w-1 rounded-full", style: { background: "var(--accent)" } })
              ]
            },
            day
          );
        })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "mt-4 min-h-0 flex-1 overflow-y-auto", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "mb-2 flex items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "label", style: { color: "var(--accent-text)" }, children: selected === today ? "\u0421\u0435\u0433\u043E\u0434\u043D\u044F" : new Date(selected).toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "short" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: selTasks.length }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "h-px flex-1", style: { background: "var(--line)" } }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("button", { type: "button", className: "btn btn-ghost !h-7 !text-[12.5px]", onClick: () => setMode("day"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.Clock, { size: 11 }),
            "\u0420\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0434\u043D\u044F"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("button", { type: "button", className: "btn btn-ghost !h-7 !text-[12.5px]", onClick: () => addOn(selected), children: [
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.Plus, { size: 11 }),
            "\u041D\u0430 \u044D\u0442\u043E\u0442 \u0434\u0435\u043D\u044C"
          ] })
        ] }),
        selTasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Empty, { icon: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.CalendarDays, { size: 24 }), title: "\u041D\u0430 \u044D\u0442\u043E\u0442 \u0434\u0435\u043D\u044C \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435\u0442", sub: "\u041A\u043B\u0438\u043A\u043D\u0438\u0442\u0435 \xAB+\xBB \u043D\u0430 \u044F\u0447\u0435\u0439\u043A\u0435 \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0443 \u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430 \u2014 \u0434\u0435\u0434\u043B\u0430\u0439\u043D \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0441\u044F." }) : selTasks.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(TaskItem, { task: t, index: i }, t.id))
      ] })
    ] }),
    mode === "week" && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "grid min-h-0 flex-1 grid-cols-7 gap-1.5 overflow-y-auto pb-2", children: Array.from({ length: 7 }, (_, i) => weekStart + i * DAY).map((day, i) => {
      const d = new Date(day);
      const isToday = day === today;
      const isSel = day === selected;
      const items = dayTasks(day);
      return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
        "div",
        {
          className: `cal-week-col flex min-h-[220px] flex-col rounded-xl border p-1.5 transition-all ${overDay === day ? "drag-over" : ""}`,
          style: {
            borderColor: isSel ? "color-mix(in srgb, var(--accent) 55%, transparent)" : isToday ? "color-mix(in srgb, var(--accent) 28%, transparent)" : "var(--line)",
            background: isToday ? "color-mix(in srgb, var(--accent) 7%, var(--glass-bg-strong))" : "var(--glass-bg-strong)"
          },
          onDragOver: (e) => {
            if (e.dataTransfer.types.includes("text/task")) {
              e.preventDefault();
              setOverDay(day);
            }
          },
          onDragLeave: () => setOverDay(null),
          onDrop: (e) => {
            e.preventDefault();
            setOverDay(null);
            dropOnDay(day, e.dataTransfer.getData("text/task"));
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
              "button",
              {
                type: "button",
                className: "mb-1 flex w-full items-center justify-between rounded-lg px-1 py-0.5 text-left",
                title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u043D\u044C",
                "aria-label": `\u041E\u0442\u043A\u0440\u044B\u0442\u044C ${d.getDate()} ${MONTHS2[d.getMonth()].toLowerCase()}`,
                onClick: () => {
                  setSelected(day);
                  setMode("day");
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "font-mono text-[11px] uppercase", style: { color: i >= 5 ? "var(--p2)" : "var(--faint)" }, children: WD3[i] }),
                  /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
                    "span",
                    {
                      className: "grid h-[21px] min-w-[21px] place-items-center rounded-full px-1 font-mono text-[12.5px] font-bold",
                      style: isToday ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: isSel ? "var(--accent-text)" : "var(--text)" },
                      children: d.getDate()
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "flex-1 space-y-1", children: items.map((t) => /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
              "button",
              {
                type: "button",
                draggable: true,
                onDragStart: (e) => {
                  e.dataTransfer.setData("text/task", t.id);
                  e.dataTransfer.effectAllowed = "move";
                },
                className: "block w-full rounded-lg px-1.5 py-1 text-left text-[11.5px] font-medium leading-tight transition-transform hover:scale-[1.02]",
                style: {
                  background: `color-mix(in srgb, ${PRIORITY_META[t.priority].color} ${t.status === "done" ? 7 : 15}%, transparent)`,
                  color: t.status === "done" ? "var(--faint)" : "var(--text)",
                  textDecoration: t.status === "done" ? "line-through" : "none",
                  borderLeft: `2px solid ${PRIORITY_META[t.priority].color}`
                },
                title: `${t.title} \xB7 \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443`,
                onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }),
                children: [
                  t.hasTime && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "mr-1 font-mono text-[10.5px]", style: { color: "var(--muted)" }, children: fmtTime(t.due) }),
                  t.title
                ]
              },
              t.id
            )) }),
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              "button",
              {
                type: "button",
                className: "icon-btn mt-1 !h-6 !w-full !justify-center !text-[12px]",
                "aria-label": `\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u043D\u0430 ${d.getDate()} ${MONTHS2[d.getMonth()].toLowerCase()}`,
                title: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
                onClick: () => addOn(day),
                children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react15.Plus, { size: 11 })
              }
            )
          ]
        },
        day
      );
    }) }),
    mode === "day" && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
      DayTimeline,
      {
        day: selected,
        today,
        now,
        tasks: dayTasks(selected),
        onAdd: (h) => addOn(selected, h),
        onOpen: (id) => dispatch({ type: "ui", patch: { selectedTaskId: id } })
      }
    )
  ] });
}
function DayTimeline({
  day,
  today,
  now,
  tasks,
  onAdd,
  onOpen
}) {
  const gridStart = atTime(day, GRID_START_H, 0);
  const gridHeight = GRID_HOURS * HOUR_PX;
  const timed = tasks.filter((t) => t.hasTime && t.due !== null);
  const allDay = tasks.filter((t) => !t.hasTime || t.due === null);
  const nowOffset = (now - gridStart) / 6e4 * PX_PER_MIN;
  const showNow = day === today && nowOffset >= 0 && nowOffset <= gridHeight;
  const toTop = (due) => Math.max(0, Math.min(gridHeight - 22, (due - gridStart) / 6e4 * PX_PER_MIN));
  const toHeight = (t) => Math.max(24, Math.min(gridHeight, (t.estimateMin ?? 30) * PX_PER_MIN));
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex min-h-0 flex-1 flex-col gap-2 overflow-hidden", children: [
    /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "glass-soft flex flex-none flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "label mr-1", children: "\u0412\u0435\u0441\u044C \u0434\u0435\u043D\u044C" }),
      allDay.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "\u0437\u0430\u0434\u0430\u0447 \u0431\u0435\u0437 \u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u043D\u0435\u0442" }),
      allDay.map((t) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
        "button",
        {
          type: "button",
          className: "chip",
          style: {
            background: `color-mix(in srgb, ${PRIORITY_META[t.priority].color} 14%, transparent)`,
            color: t.status === "done" ? "var(--faint)" : "var(--text)",
            textDecoration: t.status === "done" ? "line-through" : "none"
          },
          title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
          onClick: () => onOpen(t.id),
          children: t.title
        },
        t.id
      ))
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "min-h-0 flex-1 overflow-y-auto pr-1", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "relative", style: { height: gridHeight, marginLeft: 46 }, children: [
      Array.from({ length: GRID_HOURS + 1 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "cal-hour-line absolute left-0 right-0", style: { top: i * HOUR_PX }, children: /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("span", { className: "absolute -left-[44px] -top-2 w-[38px] text-right font-mono text-[11px]", style: { color: "var(--faint)" }, children: [
        String(GRID_START_H + i).padStart(2, "0"),
        ":00"
      ] }) }, i)),
      Array.from({ length: GRID_HOURS }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
        "button",
        {
          type: "button",
          className: "absolute left-0 right-0 cursor-copy",
          style: { top: i * HOUR_PX, height: HOUR_PX },
          title: `\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u043D\u0430 ${String(GRID_START_H + i).padStart(2, "0")}:00`,
          "aria-label": `\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u043D\u0430 ${String(GRID_START_H + i).padStart(2, "0")}:00`,
          onClick: () => onAdd(GRID_START_H + i)
        },
        "slot" + i
      )),
      showNow && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "pointer-events-none absolute left-0 right-0 z-10", style: { top: nowOffset }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "h-[2px]", style: { background: "var(--danger)" } }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "absolute -left-[42px] -top-[7px] rounded px-1 font-mono text-[10px] font-bold", style: { background: "var(--danger)", color: "var(--bg)" }, children: fmtTime(now) })
      ] }),
      timed.map((t) => {
        const top = toTop(t.due);
        const height = toHeight(t);
        const color = PRIORITY_META[t.priority].color;
        const end = new Date(t.due + (t.estimateMin ?? 30) * 6e4);
        return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
          "button",
          {
            type: "button",
            className: "plan-block text-left",
            style: {
              top,
              height,
              borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
              background: `color-mix(in srgb, ${color} ${t.status === "done" ? 9 : 18}%, var(--glass-bg-strong))`,
              color: t.status === "done" ? "var(--faint)" : "var(--text)",
              textDecoration: t.status === "done" ? "line-through" : "none"
            },
            title: `${fmtTime(t.due)}\u2013${fmtTime(end.getTime())} \xB7 ${t.title}${t.estimateMin ? " \xB7 \u043E\u0446\u0435\u043D\u043A\u0430 " + t.estimateMin + " \u043C\u0438\u043D" : ""}`,
            "aria-label": `${fmtTime(t.due)} ${t.title}`,
            onClick: () => onOpen(t.id),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("span", { className: "mr-1.5 font-mono text-[10.5px] opacity-80", children: [
                fmtTime(t.due),
                "\u2013",
                fmtTime(end.getTime())
              ] }),
              t.title,
              t.estimateMin ? /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("span", { className: "ml-1.5 font-mono text-[10.5px] opacity-70", children: [
                "\xB7 ",
                t.estimateMin,
                " \u043C\u0438\u043D"
              ] }) : null
            ]
          },
          t.id
        );
      })
    ] }) })
  ] });
}
var import_react16, import_lucide_react15, import_jsx_runtime16, WD3, MONTHS2, GRID_START_H, GRID_HOURS, HOUR_PX, PX_PER_MIN, MONTHS_FULL_LOCAL;
var init_CalendarView = __esm({
  "src/views/CalendarView.tsx"() {
    "use strict";
    import_react16 = require("react");
    import_lucide_react15 = require("lucide-react");
    init_store();
    init_date();
    init_types();
    init_TaskItem();
    init_ui();
    import_jsx_runtime16 = require("react/jsx-runtime");
    WD3 = ["\u043F\u043D", "\u0432\u0442", "\u0441\u0440", "\u0447\u0442", "\u043F\u0442", "\u0441\u0431", "\u0432\u0441"];
    MONTHS2 = ["\u042F\u043D\u0432\u0430\u0440\u044C", "\u0424\u0435\u0432\u0440\u0430\u043B\u044C", "\u041C\u0430\u0440\u0442", "\u0410\u043F\u0440\u0435\u043B\u044C", "\u041C\u0430\u0439", "\u0418\u044E\u043D\u044C", "\u0418\u044E\u043B\u044C", "\u0410\u0432\u0433\u0443\u0441\u0442", "\u0421\u0435\u043D\u0442\u044F\u0431\u0440\u044C", "\u041E\u043A\u0442\u044F\u0431\u0440\u044C", "\u041D\u043E\u044F\u0431\u0440\u044C", "\u0414\u0435\u043A\u0430\u0431\u0440\u044C"];
    GRID_START_H = 8;
    GRID_HOURS = 14;
    HOUR_PX = 52;
    PX_PER_MIN = HOUR_PX / 60;
    MONTHS_FULL_LOCAL = ["\u044F\u043D\u0432\u0430\u0440\u044F", "\u0444\u0435\u0432\u0440\u0430\u043B\u044F", "\u043C\u0430\u0440\u0442\u0430", "\u0430\u043F\u0440\u0435\u043B\u044F", "\u043C\u0430\u044F", "\u0438\u044E\u043D\u044F", "\u0438\u044E\u043B\u044F", "\u0430\u0432\u0433\u0443\u0441\u0442\u0430", "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044F", "\u043E\u043A\u0442\u044F\u0431\u0440\u044F", "\u043D\u043E\u044F\u0431\u0440\u044F", "\u0434\u0435\u043A\u0430\u0431\u0440\u044F"];
  }
});

// src/views/TimelineView.tsx
function TimelineView() {
  const { state, dispatch, api } = useStore();
  const [overDay, setOverDay] = (0, import_react17.useState)(null);
  const today = startOfDay(Date.now());
  const start = today - 2 * DAY;
  const end = start + DAYS * DAY;
  const moveTo = (id, day) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t || t.due === null) return;
    const old = new Date(t.due);
    const due = atTime(day, t.hasTime ? old.getHours() : 9, t.hasTime ? old.getMinutes() : 0);
    if (due === t.due) return;
    dispatch({ type: "task/update", id, patch: { due } });
    api.toast(`\u0414\u0435\u0434\u043B\u0430\u0439\u043D \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0451\u043D: ${t.title}`, "ok");
  };
  const dragProps = (day) => ({
    onDragOver: (e) => {
      if (e.dataTransfer.types.includes("text/task")) {
        e.preventDefault();
        setOverDay(day);
      }
    },
    onDragLeave: () => setOverDay((d) => d === day ? null : d),
    onDrop: (e) => {
      e.preventDefault();
      setOverDay(null);
      const id = e.dataTransfer.getData("text/task");
      if (id) moveTo(id, day);
    }
  });
  const rows = (0, import_react17.useMemo)(() => {
    let list = state.tasks.filter((t) => !t.deletedAt && !t.archived && t.due !== null && t.status !== "done");
    if (state.section.kind === "project") list = list.filter((t) => t.projectId === state.section.id);
    if (state.section.kind === "tag") list = list.filter((t) => t.tags.includes(state.section.name));
    list = list.filter((t) => t.due >= start - DAY && t.due < end + DAY);
    const groups = [
      ...state.projects.map((p) => ({ project: p, items: list.filter((t) => t.projectId === p.id) })),
      { project: null, items: list.filter((t) => !t.projectId) }
    ];
    return groups.filter((g2) => g2.items.length > 0).map((g2) => ({
      ...g2,
      items: g2.items.slice().sort((a, b) => a.due - b.due)
    }));
  }, [state.tasks, state.projects, state.section, start, end]);
  const days = Array.from({ length: DAYS }, (_, i) => start + i * DAY);
  const todayX = (today - start) / DAY * COL + COL / 2;
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex h-full flex-col pb-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "mb-2 flex items-center gap-2 text-[12.5px]", style: { color: "var(--muted)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "h-2 w-2 rounded-full", style: { background: "var(--accent)" } }),
      "\u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 14 \u0434\u043D\u0435\u0439 \xB7 \u043F\u043E\u043B\u043E\u0441\u0430 \u2014 \u043E\u0442 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u0434\u043E \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430 \xB7 \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u043F\u043E\u043B\u043E\u0441\u0443 \u043D\u0430 \u0434\u0440\u0443\u0433\u043E\u0439 \u0434\u0435\u043D\u044C"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "card min-h-0 flex-1 overflow-auto", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { style: { minWidth: 150 + DAYS * COL, position: "relative" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "sticky top-0 z-20 flex border-b", style: { background: "var(--glass-bg-strong)", borderColor: "var(--glass-border)", WebkitBackdropFilter: "blur(14px) saturate(150%)", backdropFilter: "blur(14px) saturate(150%)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "sticky left-0 z-10 w-[150px] flex-none border-r px-3 py-2 label", style: { background: "var(--glass-bg-strong)", borderColor: "var(--glass-border)", WebkitBackdropFilter: "blur(14px) saturate(150%)", backdropFilter: "blur(14px) saturate(150%)" }, children: "\u041F\u0440\u043E\u0435\u043A\u0442" }),
        days.map((d) => {
          const wd = new Date(d).getDay();
          const isToday = d === today;
          return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
            "div",
            {
              ...dragProps(d),
              className: "flex-none border-r py-1.5 text-center transition-colors",
              style: { width: COL, borderColor: "var(--line)", background: overDay === d ? "color-mix(in srgb, var(--accent) 22%, transparent)" : isToday ? "color-mix(in srgb, var(--accent) 10%, transparent)" : [0, 6].includes(wd) ? "color-mix(in srgb, var(--text) 3%, transparent)" : "transparent" },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "font-mono text-[11px] uppercase", style: { color: isToday ? "var(--accent-text)" : "var(--faint)" }, children: fmtWeekday(d) }),
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "text-[13.5px] font-bold", style: { color: isToday ? "var(--accent-text)" : "var(--text)" }, children: new Date(d).getDate() })
              ]
            },
            d
          );
        })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "pointer-events-none absolute bottom-0 top-[46px] z-10 w-[2px]", style: { left: 150 + todayX, background: "color-mix(in srgb, var(--accent) 70%, transparent)", boxShadow: "0 0 10px color-mix(in srgb, var(--accent) 60%, transparent)" } }),
      rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "px-6 py-14 text-center text-[14px]", style: { color: "var(--muted)" }, children: "\u041D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447 \u0441 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u043E\u043C \u0432 \u044D\u0442\u043E\u043C \u043E\u043A\u043D\u0435. \u041F\u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0434\u0430\u0442\u0443 \u2014 \u043F\u043E\u043B\u043E\u0441\u0430 \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u0437\u0434\u0435\u0441\u044C." }),
      rows.map((g2) => /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "border-b", style: { borderColor: "var(--line)" }, children: g2.items.map((t, ti) => {
        const from = Math.max(start, startOfDay(Math.min(t.createdAt, t.due)));
        const to = startOfDay(t.due);
        const x = (from - start) / DAY * COL;
        const w = Math.max(COL * 0.7, ((to - from) / DAY + 1) * COL - 8);
        const color = g2.project?.color ?? PRIORITY_META[t.priority].color;
        const overdue = t.due < Date.now();
        return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-stretch", style: { height: 40 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "sticky left-0 z-10 flex w-[150px] flex-none items-center gap-2 border-r px-3", style: { background: "var(--glass-bg-strong)", borderColor: "var(--glass-border)", WebkitBackdropFilter: "blur(14px) saturate(150%)", backdropFilter: "blur(14px) saturate(150%)" }, children: ti === 0 ? /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(import_jsx_runtime17.Fragment, { children: [
            g2.project ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(ProjectIcon, { project: g2.project, size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "h-2 w-2 rounded-full", style: { background: "var(--faint)" } }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "truncate text-[13px] font-semibold", children: g2.project?.name ?? "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "w-[13px]" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "relative flex-1", children: [
            days.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              "span",
              {
                ...dragProps(d),
                className: "absolute inset-y-0 border-r transition-colors",
                style: { left: i * COL, width: COL, borderColor: "var(--line)", background: overDay === d ? "color-mix(in srgb, var(--accent) 14%, transparent)" : "transparent", opacity: overDay === d ? 1 : 0.5 }
              },
              d
            )),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
              "button",
              {
                className: "group absolute top-1/2 flex h-[24px] -translate-y-1/2 cursor-grab items-center gap-1.5 overflow-hidden rounded-md px-2 text-left transition-all hover:h-[28px] hover:brightness-110 active:cursor-grabbing anim-rise",
                draggable: true,
                onDragStart: (e) => {
                  e.dataTransfer.setData("text/task", t.id);
                  e.dataTransfer.effectAllowed = "move";
                },
                style: {
                  left: x + 4,
                  width: w,
                  background: `color-mix(in srgb, ${color} ${overdue ? 30 : 20}%, var(--bg-3))`,
                  border: `1px solid color-mix(in srgb, ${color} 55%, transparent)`,
                  animationDelay: `${ti * 50}ms`
                },
                onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }),
                title: `${t.title} \xB7 \u0434\u043E ${new Date(t.due).toLocaleDateString("ru-RU")} \xB7 \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u043D\u0430 \u0434\u0440\u0443\u0433\u043E\u0439 \u0434\u0435\u043D\u044C`,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "h-1.5 w-1.5 flex-none rounded-full", style: { background: overdue ? "var(--danger)" : color } }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "truncate text-[12px] font-semibold", style: { color: "var(--text)" }, children: t.title })
                ]
              }
            )
          ] })
        ] }, t.id);
      }) }, g2.project?.id ?? "none"))
    ] }) })
  ] });
}
var import_react17, import_jsx_runtime17, DAYS, COL;
var init_TimelineView = __esm({
  "src/views/TimelineView.tsx"() {
    "use strict";
    import_react17 = require("react");
    init_store();
    init_date();
    init_types();
    init_ui();
    import_jsx_runtime17 = require("react/jsx-runtime");
    DAYS = 14;
    COL = 68;
  }
});

// src/views/AnalyticsView.tsx
function heatColor(v, max) {
  if (v === 0) return "color-mix(in srgb, var(--text) 6%, transparent)";
  const a = 0.25 + 0.75 * Math.min(1, v / Math.max(3, max));
  return `color-mix(in srgb, var(--accent) ${Math.round(a * 100)}%, transparent)`;
}
function AnalyticsView() {
  const { state, dispatch } = useStore();
  const daily = (0, import_react18.useMemo)(() => buildDaily(state.tasks, state.sessions, 112), [state.tasks, state.sessions]);
  const stats = (0, import_react18.useMemo)(() => achStats(state.tasks, state.sessions, daily), [state.tasks, state.sessions, daily]);
  const streak = (0, import_react18.useMemo)(() => computeStreak(state.tasks), [state.tasks]);
  const [period, setPeriod] = (0, import_react18.useState)("today");
  const report = (0, import_react18.useMemo)(
    () => buildPeriodReport(state.tasks, state.sessions, state.projects, period),
    [state.tasks, state.sessions, state.projects, period]
  );
  const reportMax = Math.max(1, ...report.byProject.map((p) => p.minutes));
  const today = startOfDay(Date.now());
  const week = daily.slice(-7);
  const weekDone = week.reduce((a, d) => a + d.done, 0);
  const weekFocus = week.reduce((a, d) => a + d.focusMin, 0);
  const todayStat = daily[daily.length - 1];
  const maxDone = Math.max(1, ...daily.map((d) => d.done));
  const bars = daily.slice(-14);
  const maxBar = Math.max(1, ...bars.map((b) => b.done));
  const byProject = (0, import_react18.useMemo)(() => {
    const m = /* @__PURE__ */ new Map();
    for (const t of state.tasks) {
      if (t.deletedAt || t.trackedSec === 0) continue;
      const key = t.projectId ?? "none";
      m.set(key, (m.get(key) ?? 0) + t.trackedSec);
    }
    return [...m.entries()].map(([id, sec]) => ({ id, sec, name: state.projects.find((p) => p.id === id)?.name ?? "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430", color: state.projects.find((p) => p.id === id)?.color ?? "#8b93a7" })).sort((a, b) => b.sec - a.sec);
  }, [state.tasks, state.projects]);
  const totalTracked = byProject.reduce((a, x) => a + x.sec, 0);
  const weeks = (0, import_react18.useMemo)(() => {
    const cols = [];
    const first = daily[0];
    const pad = (new Date(first.date).getDay() + 6) % 7;
    const padded = [...Array(pad).fill(null), ...daily];
    for (let i = 0; i < padded.length; i += 7) cols.push(padded.slice(i, i + 7));
    return cols;
  }, [daily]);
  const recentSessions = state.sessions.filter((s) => s.kind === "focus").slice(-5).reverse();
  const StatCard = ({ icon, label, value, sub, color }) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-4 anim-rise", children: [
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "grid h-8 w-8 place-items-center rounded-lg", style: { background: `color-mix(in srgb, ${color} 13%, transparent)`, color }, children: icon }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "label", children: label })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-2.5 font-display text-[26px] font-bold leading-none", style: { color }, children: value }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1.5 text-[12.5px]", style: { color: "var(--muted)" }, children: sub })
  ] });
  let donutAcc = 0;
  const R = 52, CIRC = 2 * Math.PI * R;
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "space-y-4 pb-10", children: [
    !state.settings.gamification && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("button", { className: "btn btn-outline", onClick: () => dispatch({ type: "settings", patch: { gamification: true } }), children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Trophy, { size: 15 }),
      "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0441\u0435\u0440\u0438\u044E \u0434\u043D\u0435\u0439, \u043A\u0430\u0440\u0442\u0443 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u0438 \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "grid grid-cols-2 gap-3 xl:grid-cols-4", children: [
      state.settings.gamification && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StatCard, { icon: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Flame, { size: 15 }), label: "Streak", value: `${streak} \u0434\u043D`, sub: "\u0434\u043D\u0435\u0439 \u043F\u043E\u0434\u0440\u044F\u0434 \u0441 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u0439 \u0437\u0430\u0434\u0430\u0447\u0435\u0439", color: "var(--p2)" }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StatCard, { icon: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.CheckCircle2, { size: 15 }), label: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F", value: `${todayStat?.done ?? 0}`, sub: `${weekDone} \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E \xB7 ${stats.doneTotal} \u0432\u0441\u0435\u0433\u043E`, color: "var(--ok)" }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StatCard, { icon: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Timer, { size: 15 }), label: "\u0424\u043E\u043A\u0443\u0441", value: `${Math.round(weekFocus / 60 * 10) / 10} \u0447`, sub: `${stats.focusSessions} pomodoro-\u0441\u0435\u0441\u0441\u0438\u0439 \u0432\u0441\u0435\u0433\u043E`, color: "var(--p3)" }),
      state.settings.gamification && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StatCard, { icon: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Trophy, { size: 15 }), label: "\u0414\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F", value: `${Object.keys(state.unlocked).length}/${ACHIEVEMENTS.length}`, sub: "\u043E\u0442\u043A\u0440\u044B\u0442\u043E \u043D\u0430\u0433\u0440\u0430\u0434", color: "var(--accent-text)" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-5 anim-rise", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mb-4 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "font-display text-[14.5px] font-bold", children: [
            "\u041E\u0442\u0447\u0451\u0442 \xB7 ",
            period === "today" ? "\u0441\u0435\u0433\u043E\u0434\u043D\u044F" : "7 \u0434\u043D\u0435\u0439"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: [
            fmtDate(report.from),
            " \u2014 ",
            fmtDate(report.to)
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "ml-auto flex rounded-lg border p-[3px]", style: { borderColor: "var(--line)" }, children: ["today", "week"].map((p) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "button",
          {
            className: "rounded-md px-3 py-1 text-[12.5px] font-semibold transition-all",
            style: period === p ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" },
            onClick: () => setPeriod(p),
            children: p === "today" ? "\u0414\u0435\u043D\u044C" : "\u041D\u0435\u0434\u0435\u043B\u044F"
          },
          p
        )) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "rounded-xl p-3.5", style: { background: "color-mix(in srgb, var(--ok) 8%, var(--bg-3))" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-1.5 label", style: { color: "var(--ok)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.CheckCircle2, { size: 12 }),
            "\u0421\u0434\u0435\u043B\u0430\u043D\u043E"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: "var(--ok)" }, children: report.done }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0437\u0430\u0434\u0430\u0447 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u043E" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "rounded-xl p-3.5", style: { background: report.overdue ? "color-mix(in srgb, var(--danger) 9%, var(--bg-3))" : "var(--bg-3)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-1.5 label", style: { color: report.overdue ? "var(--danger)" : "var(--faint)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.AlertTriangle, { size: 12 }),
            "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: report.overdue ? "var(--danger)" : "var(--text)" }, children: report.overdue }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0441 \u0438\u0441\u0442\u0451\u043A\u0448\u0438\u043C \u0441\u0440\u043E\u043A\u043E\u043C" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "rounded-xl p-3.5", style: { background: "var(--bg-3)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-1.5 label", style: { color: "var(--p3)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Timer, { size: 12 }),
            "\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: "var(--p3)" }, children: fmtMin(report.focusMin) }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0444\u043E\u043A\u0443\u0441-\u0441\u0435\u0441\u0441\u0438\u0438 \u0437\u0430 \u043F\u0435\u0440\u0438\u043E\u0434" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "rounded-xl p-3.5", style: { background: "var(--bg-3)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-1.5 label", style: { color: "var(--p1)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.History, { size: 12 }),
            "\u0422\u0440\u0435\u043A\u0438\u043D\u0433"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: "var(--p1)" }, children: fmtMin(report.trackedMin) }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0443\u0447\u0442\u0435\u043D\u043E \u0442\u0430\u0439\u043C\u0435\u0440\u043E\u043C \u0437\u0430\u0434\u0430\u0447" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mt-4 grid gap-5 lg:grid-cols-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "label mb-2", children: "\u041A\u0443\u0434\u0430 \u0443\u0448\u043B\u043E \u0432\u0440\u0435\u043C\u044F" }),
          report.byProject.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "rounded-lg border border-dashed px-3 py-4 text-center text-[12.5px]", style: { borderColor: "var(--line)", color: "var(--faint)" }, children: "\u0417\u0430 \u044D\u0442\u043E\u0442 \u043F\u0435\u0440\u0438\u043E\u0434 \u0432\u0440\u0435\u043C\u044F \u0435\u0449\u0451 \u043D\u0435 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u043B\u043E\u0441\u044C" }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "space-y-2", children: report.byProject.slice(0, 6).map((p) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-2.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "h-2.5 w-2.5 flex-none rounded-[4px]", style: { background: p.color } }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "w-[110px] flex-none truncate text-[13px]", title: p.name, children: p.name }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "h-2 flex-1 overflow-hidden rounded-full", style: { background: "var(--bg-3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "h-full rounded-full", style: { width: `${Math.max(3, p.minutes / reportMax * 100)}%`, background: p.color } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "w-[58px] flex-none text-right font-mono text-[12px]", style: { color: "var(--muted)" }, children: fmtMin(p.minutes) })
          ] }, p.id ?? "none")) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "label mb-2", children: "\u0427\u0430\u0449\u0435 \u0432\u0441\u0435\u0433\u043E \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043B\u0438\u0441\u044C" }),
          report.topRescheduled.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "rounded-lg border border-dashed px-3 py-4 text-center text-[12.5px]", style: { borderColor: "var(--line)", color: "var(--faint)" }, children: "\u041F\u0435\u0440\u0435\u043D\u043E\u0441\u043E\u0432 \u0441\u0440\u043E\u043A\u0430 \u043F\u043E\u043A\u0430 \u043D\u0435 \u0431\u044B\u043B\u043E \u2014 \u0442\u0430\u043A \u0434\u0435\u0440\u0436\u0430\u0442\u044C" }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "space-y-1.5", children: report.topRescheduled.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
            "button",
            {
              className: "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[var(--bg-3)]",
              onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                  "span",
                  {
                    className: "grid h-5 w-5 flex-none place-items-center rounded-md font-mono text-[11px] font-bold",
                    style: { background: i === 0 ? "color-mix(in srgb, var(--p2) 18%, transparent)" : "var(--bg-3)", color: i === 0 ? "var(--p2)" : "var(--faint)" },
                    children: i + 1
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "min-w-0 flex-1 truncate text-[13px]", children: t.title }),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "chip flex-none", style: { background: "color-mix(in srgb, var(--p2) 13%, transparent)", color: "var(--p2)" }, children: [
                  "\xD7 ",
                  t.count
                ] })
              ]
            },
            t.id
          )) })
        ] })
      ] })
    ] }),
    state.settings.gamification && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-5 anim-rise", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mb-3 flex items-center justify-between", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "font-display text-[14.5px] font-bold", children: "\u0422\u0435\u043F\u043B\u043E\u0432\u0430\u044F \u043A\u0430\u0440\u0442\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438" }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: "\u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 16 \u043D\u0435\u0434\u0435\u043B\u044C" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-1 text-[12px]", style: { color: "var(--faint)" }, children: [
          "\u043C\u0435\u043D\u044C\u0448\u0435",
          [0, 1, 2, 3, 4].map((v) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "h-[10px] w-[10px] rounded-[3px]", style: { background: heatColor(v, 4) } }, v)),
          "\u0431\u043E\u043B\u044C\u0448\u0435"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "overflow-x-auto pb-1", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "flex gap-[3px]", style: { minWidth: weeks.length * 15 }, children: weeks.map((w, wi) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "flex flex-col gap-[3px]", children: Array.from({ length: 7 }).map((_, di) => {
        const d = w[di];
        if (!d) return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "h-[12px] w-[12px]" }, di);
        return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "span",
          {
            className: "heat-cell relative h-[12px] w-[12px] rounded-[3px]",
            style: { background: heatColor(d.done, maxDone) },
            title: `${fmtDate(d.date)} \u2014 ${d.done} \u0437\u0430\u0434\u0430\u0447 \xB7 ${d.focusMin} \u043C\u0438\u043D \u0444\u043E\u043A\u0443\u0441\u0430`
          },
          di
        );
      }) }, wi)) }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "grid gap-4 lg:grid-cols-5", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-5 lg:col-span-3 anim-rise", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mb-4 flex items-baseline justify-between", children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "font-display text-[14.5px] font-bold", children: "\u0417\u0430\u0434\u0430\u0447\u0438 \u0437\u0430 14 \u0434\u043D\u0435\u0439" }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
            "\u043C\u0430\u043A\u0441 ",
            maxBar,
            "/\u0434\u0435\u043D\u044C"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "flex h-[150px] items-end gap-[6px]", children: bars.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "group relative flex-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
            "div",
            {
              className: "w-full rounded-t-[5px] transition-all group-hover:brightness-125",
              style: {
                height: Math.max(4, b.done / maxBar * 140),
                background: b.date === today ? "var(--accent)" : `color-mix(in srgb, var(--accent) ${30 + b.done / maxBar * 45}%, var(--bg-3))`,
                transformOrigin: "bottom",
                animation: `barGrow .5s ${i * 40}ms cubic-bezier(.22,1,.36,1) both`
              },
              title: `${fmtDate(b.date)} \u2014 ${b.done}`
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded px-1.5 py-0.5 font-mono text-[11px] opacity-0 transition-opacity group-hover:opacity-100", style: { background: "var(--bg-3)", color: "var(--text)" }, children: b.done })
        ] }, b.key)) }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "mt-1.5 flex gap-[6px]", children: bars.map((b) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "flex-1 text-center font-mono text-[8.5px]", style: { color: b.date === today ? "var(--accent-text)" : "var(--faint)" }, children: new Date(b.date).getDate() }, b.key)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-5 lg:col-span-2 anim-rise", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "font-display mb-3 text-[14.5px] font-bold", children: "\u0412\u0440\u0435\u043C\u044F \u043F\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u043C" }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-5", children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("svg", { width: "130", height: "130", viewBox: "0 0 130 130", className: "flex-none", children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("circle", { cx: "65", cy: "65", r: R, fill: "none", stroke: "color-mix(in srgb, var(--text) 7%, transparent)", strokeWidth: "14" }),
            byProject.map((p) => {
              const frac = totalTracked ? p.sec / totalTracked : 0;
              const el = /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                "circle",
                {
                  cx: "65",
                  cy: "65",
                  r: R,
                  fill: "none",
                  stroke: p.color,
                  strokeWidth: "14",
                  strokeDasharray: `${Math.max(0, frac * CIRC - 2)} ${CIRC}`,
                  strokeDashoffset: -donutAcc * CIRC,
                  transform: "rotate(-90 65 65)",
                  strokeLinecap: "butt",
                  children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("title", { children: [
                    p.name,
                    ": ",
                    Math.round(p.sec / 60),
                    " \u043C\u0438\u043D"
                  ] })
                },
                p.id
              );
              donutAcc += frac;
              return el;
            }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("text", { x: "65", y: "61", textAnchor: "middle", fill: "var(--text)", fontSize: "17", fontWeight: "700", fontFamily: "JetBrains Mono", children: [
              Math.round(totalTracked / 3600),
              "\u0447"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("text", { x: "65", y: "78", textAnchor: "middle", fill: "var(--faint)", fontSize: "9", children: "\u0432\u0441\u0435\u0433\u043E" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "min-w-0 flex-1 space-y-2", children: byProject.slice(0, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-2 text-[13px]", children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "h-2.5 w-2.5 flex-none rounded-[4px]", style: { background: p.color } }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "min-w-0 flex-1 truncate", children: p.name }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "font-mono text-[12px]", style: { color: "var(--muted)" }, children: [
              Math.round(p.sec / 60),
              "\u043C"
            ] })
          ] }, p.id)) })
        ] })
      ] })
    ] }),
    state.settings.gamification && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-5 anim-rise", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mb-4 flex items-baseline justify-between", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "font-display text-[14.5px] font-bold", children: "\u0414\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F" }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: "\u043E\u0442\u043A\u0440\u044B\u0432\u0430\u044E\u0442\u0441\u044F \u043F\u043E \u043C\u0435\u0440\u0435 \u0440\u0430\u0431\u043E\u0442\u044B" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4", children: ACHIEVEMENTS.map((a, i) => {
        const unlockedAt = state.unlocked[a.id];
        const val = Math.min(a.goal, a.value(stats));
        return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
          "div",
          {
            className: "rounded-xl border p-3.5 transition-transform hover:-translate-y-[2px] anim-rise",
            style: {
              animationDelay: `${i * 35}ms`,
              borderColor: unlockedAt ? `color-mix(in srgb, ${a.color} 40%, transparent)` : "var(--line)",
              background: unlockedAt ? `color-mix(in srgb, ${a.color} 8%, var(--glass-bg-soft))` : "var(--glass-bg-soft)",
              opacity: unlockedAt ? 1 : 0.75
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-2.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                  "span",
                  {
                    className: "grid h-9 w-9 flex-none place-items-center rounded-lg",
                    style: {
                      background: unlockedAt ? `color-mix(in srgb, ${a.color} 18%, transparent)` : "var(--bg-3)",
                      color: unlockedAt ? a.color : "var(--faint)",
                      boxShadow: unlockedAt ? `0 0 16px -4px color-mix(in srgb, ${a.color} 60%, transparent)` : "none"
                    },
                    children: unlockedAt ? ACH_ICONS[a.icon] : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Lock, { size: 15 })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "truncate text-[13.5px] font-bold", children: a.title }),
                  /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "truncate text-[12px]", style: { color: "var(--muted)" }, children: a.desc })
                ] })
              ] }),
              unlockedAt ? /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mt-2.5 font-mono text-[11px]", style: { color: a.color }, children: [
                "\u043E\u0442\u043A\u0440\u044B\u0442\u043E \xB7 ",
                relTime(unlockedAt)
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "mt-2.5 flex items-center gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Bar, { value: val / a.goal, className: "flex-1 !h-[4px]" }),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "font-mono text-[11px]", style: { color: "var(--faint)" }, children: [
                  val,
                  "/",
                  a.goal
                ] })
              ] })
            ]
          },
          a.id
        );
      }) })
    ] }),
    recentSessions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "card p-5 anim-rise", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "font-display mb-3 text-[14.5px] font-bold", children: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u0444\u043E\u043A\u0443\u0441\u0430" }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "space-y-2", children: recentSessions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-3 text-[13.5px]", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Timer, { size: 13, style: { color: "var(--p1)" } }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "min-w-0 flex-1 truncate", children: s.taskTitle }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p1) 12%, transparent)", color: "var(--p1)" }, children: fmtMin(s.minutes) }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "font-mono text-[12px]", style: { color: "var(--faint)" }, children: relTime(s.start) })
      ] }, s.id)) })
    ] })
  ] });
}
var import_react18, import_lucide_react16, import_jsx_runtime18, ACH_ICONS;
var init_AnalyticsView = __esm({
  "src/views/AnalyticsView.tsx"() {
    "use strict";
    import_react18 = require("react");
    import_lucide_react16 = require("lucide-react");
    init_store();
    init_analytics();
    init_date();
    init_ui();
    import_jsx_runtime18 = require("react/jsx-runtime");
    ACH_ICONS = {
      flag: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Flag, { size: 18 }),
      zap: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Zap, { size: 18 }),
      medal: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Medal, { size: 18 }),
      trophy: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Trophy, { size: 18 }),
      flame: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Flame, { size: 18 }),
      crown: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Crown, { size: 18 }),
      timer: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Timer, { size: 18 }),
      brain: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Brain, { size: 18 }),
      sunrise: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Sunrise, { size: 18 }),
      moon: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Moon, { size: 18 }),
      rocket: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react16.Rocket, { size: 18 })
    };
  }
});

// src/components/DesktopCard.tsx
function DesktopCard() {
  const { api } = useStore();
  const [status, setStatus] = (0, import_react19.useState)(null);
  const refresh = () => void invoke("desktop_status").then(setStatus).catch(() => {
  });
  (0, import_react19.useEffect)(refresh, []);
  if (!status) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "card space-y-3 p-5 xl:col-span-2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("h3", { className: "text-[15px] font-extrabold", children: "\u041F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 Windows" }),
    /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "flex-1 text-[14px]", children: "\u0417\u0430\u043F\u0443\u0441\u043A\u0430\u0442\u044C \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 Windows (\u0441\u0440\u0430\u0437\u0443 \u0432 \u0442\u0440\u0435\u0435)" }),
      /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Toggle, { checked: status.autostart, onChange: (enabled2) => void invoke("set_autostart", { enabled: enabled2 }).then(refresh).catch(() => api.toast("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0430\u0432\u0442\u043E\u0437\u0430\u043F\u0443\u0441\u043A", "danger")), label: "\u0417\u0430\u043F\u0443\u0441\u043A\u0430\u0442\u044C \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 Windows" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "text-[14px]", children: [
      "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u0438\u0437 \u043B\u044E\u0431\u043E\u0439 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u044B: ",
      /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Kbd, { children: "Ctrl + Alt + N" }),
      !status.hotkey_ok && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("b", { style: { color: "var(--danger)" }, children: " \u2014 \u0437\u0430\u043D\u044F\u0442\u043E \u0434\u0440\u0443\u0433\u043E\u0439 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u043E\u0439" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "text-[14px]", children: [
      "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0440\u0435\u0447\u0438: ",
      status.voice_ready ? "Whisper, \u0431\u0435\u0437 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430" : "\u0444\u0430\u0439\u043B\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B, \u043F\u0435\u0440\u0435\u0443\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "text-[14px]", style: { color: "var(--muted)" }, children: "\u041A\u0440\u0435\u0441\u0442\u0438\u043A \u0441\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0435\u0442 \u043E\u043A\u043D\u043E \u0432 \u0442\u0440\u0435\u0439. \u041A\u043E\u043F\u0438\u0438 \u0437\u0430\u0434\u0430\u0447 \u043B\u0435\u0436\u0430\u0442 \u0432 \xAB\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B\\Fokus\xBB." })
  ] });
}
var import_react19, import_jsx_runtime19;
var init_DesktopCard = __esm({
  "src/components/DesktopCard.tsx"() {
    "use strict";
    import_react19 = require("react");
    init_desktop();
    init_store();
    init_ui();
    import_jsx_runtime19 = require("react/jsx-runtime");
  }
});

// src/components/MicTest.tsx
function MicTest() {
  const [devices, setDevices] = (0, import_react20.useState)([]);
  const [deviceId, setDeviceId] = (0, import_react20.useState)("");
  const [level, setLevel] = (0, import_react20.useState)(0);
  const [monitoring, setMonitoring] = (0, import_react20.useState)(false);
  const [recording, setRecording] = (0, import_react20.useState)(false);
  const [audioUrl, setAudioUrl] = (0, import_react20.useState)(null);
  const ctxRef = (0, import_react20.useRef)(null);
  const streamRef = (0, import_react20.useRef)(null);
  const rafRef = (0, import_react20.useRef)(0);
  const recRef = (0, import_react20.useRef)(null);
  const chunksRef = (0, import_react20.useRef)([]);
  const stopMonitor = (0, import_react20.useCallback)(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {
    });
    ctxRef.current = null;
    setLevel(0);
    setMonitoring(false);
  }, []);
  (0, import_react20.useEffect)(() => {
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach((t) => t.stop());
        const list = await navigator.mediaDevices.enumerateDevices();
        const mics = list.filter((d) => d.kind === "audioinput");
        setDevices(mics);
        if (mics[0]) setDeviceId(mics[0].deviceId);
      } catch (e) {
        console.error("mic access:", e);
      }
    })();
  }, []);
  const startMonitor = (0, import_react20.useCallback)(async (id) => {
    try {
      stopMonitor();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: id ? { deviceId: { exact: id } } : true
      });
      streamRef.current = stream;
      const ctx2 = new AudioContext();
      if (ctx2.state === "suspended") await ctx2.resume().catch(() => {
      });
      ctxRef.current = ctx2;
      const source = ctx2.createMediaStreamSource(stream);
      const analyser = ctx2.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setLevel(avg / 255);
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
      setMonitoring(true);
    } catch (e) {
      console.error("startMonitor:", e);
      setLevel(0);
      setMonitoring(false);
    }
  }, [stopMonitor]);
  const startRecording = (0, import_react20.useCallback)(() => {
    if (!streamRef.current || recRef.current) return;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    chunksRef.current = [];
    const rec = new MediaRecorder(streamRef.current);
    recRef.current = rec;
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: rec.mimeType });
      setAudioUrl(URL.createObjectURL(blob));
      setRecording(false);
      recRef.current = null;
    };
    rec.start();
    setRecording(true);
    window.setTimeout(() => {
      if (rec.state === "recording") rec.stop();
    }, 5e3);
  }, [audioUrl]);
  (0, import_react20.useEffect)(() => {
    return () => stopMonitor();
  }, [stopMonitor]);
  (0, import_react20.useEffect)(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "space-y-3", children: [
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)(
      "select",
      {
        className: "input",
        value: deviceId,
        onChange: (e) => {
          setDeviceId(e.target.value);
          void startMonitor(e.target.value);
        },
        children: [
          devices.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("option", { value: "", children: "\u041C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B" }),
          devices.map((d) => /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("option", { value: d.deviceId, children: d.label || `\u041C\u0438\u043A\u0440\u043E\u0444\u043E\u043D ${d.deviceId.slice(0, 4)}` }, d.deviceId))
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("div", { className: "h-2 w-full overflow-hidden rounded-full", style: { background: "var(--bg-3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
      "div",
      {
        className: "h-full transition-[width] duration-75",
        style: {
          width: `${Math.min(100, level * 100)}%`,
          background: level > 0.05 ? "var(--ok)" : "var(--accent)"
        }
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("button", { className: "btn btn-outline", onClick: () => void startMonitor(deviceId), children: monitoring ? "\u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043C\u043E\u043D\u0438\u0442\u043E\u0440\u0438\u043D\u0433" }),
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
        "button",
        {
          className: "btn btn-accent",
          onClick: startRecording,
          disabled: recording || !monitoring,
          children: recording ? "\u0417\u0430\u043F\u0438\u0441\u044C\u2026" : "\u0417\u0430\u043F\u0438\u0441\u0430\u0442\u044C 5 \u0441\u0435\u043A"
        }
      )
    ] }),
    audioUrl && /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("audio", { controls: true, src: audioUrl, className: "w-full", children: "\u0412\u0430\u0448 \u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 \u0430\u0443\u0434\u0438\u043E." })
  ] });
}
var import_react20, import_jsx_runtime20;
var init_MicTest = __esm({
  "src/components/MicTest.tsx"() {
    "use strict";
    import_react20 = require("react");
    import_jsx_runtime20 = require("react/jsx-runtime");
  }
});

// src/views/SettingsView.tsx
function SettingsView() {
  const { state, dispatch, api } = useStore();
  const s = state.settings;
  const fileRef = (0, import_react21.useRef)(null);
  const importMode = (0, import_react21.useRef)("native");
  const [confirmReset, setConfirmReset] = (0, import_react21.useState)(false);
  const [checkingUpd, setCheckingUpd] = (0, import_react21.useState)(false);
  const [tab, setTab] = (0, import_react21.useState)("appearance");
  const tabs = (0, import_react21.useMemo)(() => {
    const list = [
      { id: "appearance", label: "\u0412\u0438\u0434 \u0438 \u043F\u043B\u0430\u043D", icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Palette, { size: 15 }) },
      { id: "pomodoro", label: "\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E", icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Timer, { size: 15 }) },
      { id: "voice", label: "\u0413\u043E\u043B\u043E\u0441", icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Mic, { size: 15 }) },
      { id: "notify", label: "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F", icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Bell, { size: 15 }) },
      { id: "data", label: "\u0414\u0430\u043D\u043D\u044B\u0435", icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Database, { size: 15 }) }
    ];
    if (isDesktop) list.push({ id: "system", label: "\u0421\u0438\u0441\u0442\u0435\u043C\u0430", icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.RefreshCw, { size: 15 }) });
    return list;
  }, []);
  const onTabKey = (e, idx) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else nextIdx = tabs.length - 1;
    const next = tabs[nextIdx];
    setTab(next.id);
    document.getElementById(`settings-tab-${next.id}`)?.focus();
  };
  const set = (patch) => dispatch({ type: "settings", patch });
  const pickImport = (mode) => {
    importMode.current = mode;
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.accept = IMPORT_ACCEPT[mode];
      fileRef.current.click();
    }
  };
  const onFile = async (f) => {
    if (!f) return;
    try {
      const text = await f.text();
      const fn = IMPORT_FN[importMode.current];
      const { tasks, projects } = fn(text);
      if (!tasks.length) throw new Error("\u0412 \u0444\u0430\u0439\u043B\u0435 \u043D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447");
      dispatch({ type: "import", tasks, projects });
    } catch (e) {
      api.toast("\u0418\u043C\u043F\u043E\u0440\u0442 \u043D\u0435 \u0443\u0434\u0430\u043B\u0441\u044F: " + (e instanceof Error ? e.message : "\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430"), "danger");
    }
  };
  const restoreFrom = (text) => {
    try {
      const data = importNative(text);
      if (!data.tasks.length) throw new Error("\u043F\u0443\u0441\u0442\u043E");
      if (!window.confirm("\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u043A\u043E\u043F\u0438\u044E? \u0422\u0435\u043A\u0443\u0449\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0437\u0430\u043C\u0435\u043D\u044F\u0442\u0441\u044F \u2014 Ctrl+Z \u0432\u0435\u0440\u043D\u0451\u0442 \u043A\u0430\u043A \u0431\u044B\u043B\u043E.")) return;
      api.createBackup(false);
      dispatch({ type: "data/restore", ...data });
    } catch {
      api.toast("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u043A\u043E\u043F\u0438\u044E", "danger");
    }
  };
  const restoreBackup = (id) => {
    const list = JSON.parse(storage.getItem("fokus-backups") || "[]");
    const b = list.find((x) => x.id === id);
    if (b) restoreFrom(b.data);
    else api.toast("\u042D\u0442\u0430 \u043A\u043E\u043F\u0438\u044F \u0443\u0436\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0430 \u0438\u0437 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0430", "warn");
  };
  const deletedCount = state.tasks.filter((t) => t.deletedAt).length;
  const capH = Math.floor(s.dayCapacityMin / 60);
  const capM = s.dayCapacityMin % 60;
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "pb-10", children: [
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("input", { ref: fileRef, type: "file", className: "hidden", "aria-hidden": "true", tabIndex: -1, onChange: (e) => onFile(e.target.files?.[0] ?? null) }),
    isDesktop && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mb-4", children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(DesktopCard, {}) }),
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "seg mb-4 w-full flex-wrap sm:w-auto", role: "tablist", "aria-label": "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A", children: tabs.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
      "button",
      {
        id: `settings-tab-${t.id}`,
        type: "button",
        role: "tab",
        "aria-selected": tab === t.id,
        "aria-controls": tab === t.id ? `settings-panel-${t.id}` : void 0,
        tabIndex: tab === t.id ? 0 : -1,
        className: "tab-btn",
        onClick: () => setTab(t.id),
        onKeyDown: (e) => onTabKey(e, i),
        children: [
          t.icon,
          t.label
        ]
      },
      t.id
    )) }),
    /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
      "div",
      {
        id: `settings-panel-${tab}`,
        role: "tabpanel",
        "aria-labelledby": `settings-tab-${tab}`,
        className: "grid items-start gap-4 xl:grid-cols-2",
        children: [
          tab === "appearance" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Sparkles, { size: 16 }), title: "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434", sub: "\u0442\u0435\u043C\u0430, \u0430\u043A\u0446\u0435\u043D\u0442 \u0438 \u044D\u0444\u0444\u0435\u043A\u0442\u044B \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u043C\u0433\u043D\u043E\u0432\u0435\u043D\u043D\u043E", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u0422\u0435\u043C\u0430",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "seg", children: ["dark", "light"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "seg-btn !h-8",
                      "aria-pressed": s.theme === t,
                      onClick: () => set({ theme: t }),
                      children: t === "dark" ? "\u0422\u0451\u043C\u043D\u0430\u044F" : "\u0421\u0432\u0435\u0442\u043B\u0430\u044F"
                    },
                    t
                  )) })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "mt-1", children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mb-2 text-[14px] font-medium", children: "\u0410\u043A\u0446\u0435\u043D\u0442" }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "flex flex-wrap gap-2", children: ACCENTS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                  "button",
                  {
                    type: "button",
                    title: a.name,
                    "aria-label": `\u0410\u043A\u0446\u0435\u043D\u0442: ${a.name}`,
                    "aria-pressed": s.accent === a.id,
                    className: "grid h-9 w-9 place-items-center rounded-full transition-transform hover:scale-110",
                    style: { background: a.hex, boxShadow: s.accent === a.id ? `0 0 0 2px var(--bg), 0 0 0 4px ${a.hex}` : "none" },
                    onClick: () => set({ accent: a.id }),
                    children: s.accent === a.id && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Check, { size: 14, style: { color: a.ink } })
                  },
                  a.id
                )) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "mt-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                  Row,
                  {
                    label: "Liquid Glass",
                    sub: "\u0441\u0442\u0435\u043A\u043B\u044F\u043D\u043D\u044B\u0435 \u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u0438 \u0441 \u0440\u0430\u0437\u043C\u044B\u0442\u0438\u0435\u043C, \u0431\u043B\u0438\u043A\u0430\u043C\u0438 \u0438 \u043B\u0451\u0433\u043A\u043E\u0439 \u043F\u043E\u043B\u0443\u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C\u044E; \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u0434\u043B\u044F \u043F\u043B\u043E\u0442\u043D\u044B\u0445",
                    control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.glass, onChange: (v) => set({ glass: v }), label: "Liquid Glass" })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Row, { label: "\u0414\u043E\u0441\u043A\u0430 \u0438 \u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D", sub: "\u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0432\u0438\u0434\u044B \u0437\u0430\u0434\u0430\u0447 (\u0432\u043A\u043B\u044E\u0447\u0435\u043D\u044B \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E)", control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.extraViews, onChange: (v) => set({ extraViews: v }), label: "\u0414\u043E\u0441\u043A\u0430 \u0438 \u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Row, { label: "\u0414\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F \u0438 \u0441\u0435\u0440\u0438\u0438", sub: "\u0441\u0447\u0451\u0442\u0447\u0438\u043A \u0434\u043D\u0435\u0439, \u043A\u0430\u0440\u0442\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438, \u043D\u0430\u0433\u0440\u0430\u0434\u044B", control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.gamification, onChange: (v) => set({ gamification: v }), label: "\u0414\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F \u0438 \u0441\u0435\u0440\u0438\u0438" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                  Row,
                  {
                    label: "\u0417\u0432\u0443\u043A\u043E\u0432\u044B\u0435 \u044D\u0444\u0444\u0435\u043A\u0442\u044B",
                    sub: "\u043C\u044F\u0433\u043A\u0438\u0435 \u0441\u0442\u0435\u043A\u043B\u044F\u043D\u043D\u044B\u0435 \u043E\u0442\u043A\u043B\u0438\u043A\u0438: \u0437\u0430\u0434\u0430\u0447\u0438, \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E, \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F",
                    control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "btn btn-outline !h-8 !px-2.5 !text-[12px]",
                          disabled: !s.sound,
                          onClick: () => playChime(),
                          title: "\u041F\u0440\u043E\u0441\u043B\u0443\u0448\u0430\u0442\u044C \u0437\u0432\u0443\u043A",
                          children: "\u041F\u0440\u043E\u0441\u043B\u0443\u0448\u0430\u0442\u044C"
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.sound, onChange: (v) => set({ sound: v }), label: "\u0417\u0432\u0443\u043A\u043E\u0432\u044B\u0435 \u044D\u0444\u0444\u0435\u043A\u0442\u044B" })
                    ] })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.SlidersHorizontal, { size: 16 }), title: "\u041F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435", sub: "\u043E\u0440\u0438\u0435\u043D\u0442\u0438\u0440 \u0434\u043B\u044F \u043E\u0431\u0437\u043E\u0440\u0430 \u0438 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0434\u043D\u044F", children: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "space-y-4", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Slider, { label: "\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F \u043D\u0430 \u0434\u0435\u043D\u044C", value: s.dayCapacityMin, min: 60, max: 720, step: 30, unit: "\u043C\u0438\u043D", onChange: (v) => set({ dayCapacityMin: v }) }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "rounded-xl p-3 text-[13px] leading-relaxed", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: [
                "\u0421\u0435\u0439\u0447\u0430\u0441 \u044D\u0442\u043E ",
                capH,
                " \u0447 ",
                capM,
                " \u043C\u0438\u043D. \u0412 \xAB\u041E\u0431\u0437\u043E\u0440\u0435\xBB \u0441\u0443\u043C\u043C\u0430 \u043E\u0446\u0435\u043D\u043E\u043A \u0437\u0430\u0434\u0430\u0447, \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F, \u0441\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0441 \u044D\u0442\u0438\u043C \u0432\u0440\u0435\u043C\u0435\u043D\u0435\u043C: \u0435\u0441\u043B\u0438 \u043E\u0446\u0435\u043D\u043E\u043A \u0431\u043E\u043B\u044C\u0448\u0435 \u2014 \u0434\u0435\u043D\u044C \u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0436\u0435\u043D, \u0438 \u0447\u0430\u0441\u0442\u044C \u0437\u0430\u0434\u0430\u0447 \u043B\u0443\u0447\u0448\u0435 \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438."
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "\u041E\u0446\u0435\u043D\u043A\u0430 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0443 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0435 (\u043F\u043E\u043B\u0435 \xAB\u041E\u0446\u0435\u043D\u043A\u0430, \u043C\u0438\u043D\xBB). \u0417\u0430\u0434\u0430\u0447\u0438 \u0431\u0435\u0437 \u043E\u0446\u0435\u043D\u043A\u0438 \u0432 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0443 \u043D\u0435 \u0432\u0445\u043E\u0434\u044F\u0442, \u043D\u043E \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u044E\u0442\u0441\u044F \u0432 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u0435." })
            ] }) })
          ] }),
          tab === "pomodoro" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Timer, { size: 16 }), title: "\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E", sub: "\u043E\u0442\u0440\u0435\u0437\u043A\u0438 \u0440\u0430\u0431\u043E\u0442\u044B \u0438 \u043F\u0435\u0440\u0435\u0440\u044B\u0432\u044B", className: "xl:col-span-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "grid gap-4 sm:grid-cols-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Slider, { label: "\u0424\u043E\u043A\u0443\u0441", value: s.focusMin, min: 5, max: 60, unit: "\u043C\u0438\u043D", onChange: (v) => set({ focusMin: v }) }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Slider, { label: "\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0435\u0440\u0435\u0440\u044B\u0432", value: s.breakMin, min: 1, max: 15, step: 1, unit: "\u043C\u0438\u043D", onChange: (v) => set({ breakMin: v }) }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Slider, { label: "\u0414\u043B\u0438\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0440\u044B\u0432", value: s.longBreakMin, min: 5, max: 30, unit: "\u043C\u0438\u043D", onChange: (v) => set({ longBreakMin: v }) }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u0426\u0438\u043A\u043B\u043E\u0432 \u0434\u043E \u0434\u043B\u0438\u043D\u043D\u043E\u0433\u043E \u043F\u0435\u0440\u0435\u0440\u044B\u0432\u0430",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "icon-btn !h-8 !w-8 border", style: { borderColor: "var(--line)" }, "aria-label": "\u041C\u0435\u043D\u044C\u0448\u0435 \u0446\u0438\u043A\u043B\u043E\u0432", onClick: () => set({ cyclesBeforeLong: Math.max(2, s.cyclesBeforeLong - 1) }), children: "\u2212" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("span", { className: "w-6 text-center font-mono text-[14px] font-bold", children: s.cyclesBeforeLong }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "icon-btn !h-8 !w-8 border", style: { borderColor: "var(--line)" }, "aria-label": "\u0411\u043E\u043B\u044C\u0448\u0435 \u0446\u0438\u043A\u043B\u043E\u0432", onClick: () => set({ cyclesBeforeLong: Math.min(8, s.cyclesBeforeLong + 1) }), children: "+" })
                  ] })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mt-3 text-[12px]", style: { color: "var(--faint)" }, children: "\u0422\u0430\u0439\u043C\u0435\u0440 \u0436\u0438\u0432\u0451\u0442 \u0432\u043D\u0438\u0437\u0443 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438: \xAB\u0421\u0442\u0430\u0440\u0442\xBB, \u043F\u0430\u0443\u0437\u0430 \u0438 \u0440\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430. \u0421\u0435\u0441\u0441\u0438\u0438 \u0444\u043E\u043A\u0443\u0441\u0430 \u043F\u043E\u043F\u0430\u0434\u0430\u044E\u0442 \u0432 \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443 \u0438 \u0432\u0440\u0435\u043C\u044F \u043F\u0440\u043E\u0435\u043A\u0442\u0430." })
          ] }),
          tab === "voice" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Mic, { size: 16 }), title: "\u0413\u043E\u043B\u043E\u0441", sub: "\u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0440\u0435\u0447\u0438", className: "xl:col-span-2", children: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "grid gap-x-6 md:grid-cols-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u042F\u0437\u044B\u043A \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u044F",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("select", { className: "input !w-[130px]", "aria-label": "\u042F\u0437\u044B\u043A \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u044F", value: s.whisperLang, onChange: (e) => set({ whisperLang: e.target.value }), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: "ru", children: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: "en", children: "English" })
                  ] })
                }
              ),
              isDesktop && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                  Row,
                  {
                    label: "\u041C\u043E\u0434\u0435\u043B\u044C Whisper",
                    sub: "\u0442\u043E\u0447\u043D\u0435\u0435 \u2014 \u043C\u0435\u0434\u043B\u0435\u043D\u043D\u0435\u0435 \u0438 \u0431\u043E\u043B\u044C\u0448\u0435 \u043F\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0443; \u0441\u043A\u0430\u0447\u0430\u0435\u0442\u0441\u044F \u043F\u0440\u0438 \u0432\u044B\u0431\u043E\u0440\u0435",
                    control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("select", { className: "input !w-[170px]", "aria-label": "\u041C\u043E\u0434\u0435\u043B\u044C Whisper", value: s.whisperModel, onChange: (e) => set({ whisperModel: e.target.value }), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: "tiny", children: "Tiny \xB7 ~75 \u041C\u0411" }),
                      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: "base", children: "Base \xB7 ~145 \u041C\u0411" }),
                      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: "small", children: "Small \xB7 ~470 \u041C\u0411" })
                    ] })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Row, { label: "\u0412\u0435\u0431-\u0444\u043E\u043B\u0431\u044D\u043A", sub: "\u0435\u0441\u043B\u0438 Whisper \u043D\u0435 \u0441\u043F\u0440\u0430\u0432\u0438\u043B\u0441\u044F \u2014 \u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430 (\u043D\u0443\u0436\u0435\u043D \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442)", control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.voiceFallback, onChange: (v) => set({ voiceFallback: v }), label: "\u0412\u0435\u0431-\u0444\u043E\u043B\u0431\u044D\u043A" }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0435 \u0440\u0443\u043A\u0438",
                  sub: "\u0421\u043A\u0430\u0437\u0430\u0442\u044C \xAB\u0424\u043E\u043A\u0443\u0441\xBB, \u0437\u0430\u043C\u043E\u043B\u0447\u0430\u0442\u044C \u043D\u0430 5 \u0441\u0435\u043A\u0443\u043D\u0434 \u2014 \u043A\u043E\u043C\u0430\u043D\u0434\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u0441\u044F",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                    Toggle,
                    {
                      checked: s.handsFree,
                      label: "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0435 \u0440\u0443\u043A\u0438",
                      onChange: (v) => {
                        set({ handsFree: v });
                        if (v) api.toast("\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0435 \u0440\u0443\u043A\u0438 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u044B. \u0421\u043A\u0430\u0436\u0438 \xAB\u0424\u043E\u043A\u0443\u0441\xBB\u2026", "ok");
                      }
                    }
                  )
                }
              ),
              s.handsFree && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u041F\u0430\u0443\u0437\u0430 \u043F\u043E\u0441\u043B\u0435 \u0444\u0440\u0430\u0437\u044B",
                  sub: "\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0436\u0434\u0430\u0442\u044C \u0442\u0438\u0448\u0438\u043D\u044B \u043F\u0435\u0440\u0435\u0434 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435\u043C",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("select", { className: "input !w-[110px]", "aria-label": "\u041F\u0430\u0443\u0437\u0430 \u043F\u043E\u0441\u043B\u0435 \u0444\u0440\u0430\u0437\u044B", value: s.wakeSilenceSec, onChange: (e) => set({ wakeSilenceSec: Number(e.target.value) }), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 3, children: "3 \u0441\u0435\u043A" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 5, children: "5 \u0441\u0435\u043A" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 8, children: "8 \u0441\u0435\u043A" })
                  ] })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "label mb-1.5", children: "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0430" }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(MicTest, {}),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mt-3 rounded-xl px-3 py-2.5 text-[13px] leading-relaxed", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: isDesktop ? "\u0413\u043E\u043B\u043E\u0441 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0451\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435, \u0431\u0435\u0437 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430." : "\u0413\u043E\u043B\u043E\u0441 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0451\u0442 \u0441\u0430\u043C \u0431\u0440\u0430\u0443\u0437\u0435\u0440. \u0414\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u043D\u0443\u0436\u0435\u043D \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442, \u0430 \u0437\u0430\u043F\u0438\u0441\u044C \u043C\u043E\u0436\u0435\u0442 \u043F\u0435\u0440\u0435\u0434\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u044B Microsoft \u0438\u043B\u0438 Google. \u0412\u0432\u043E\u0434 \u0442\u0435\u043A\u0441\u0442\u043E\u043C \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0431\u0435\u0437 \u0441\u0435\u0442\u0438." })
            ] })
          ] }) }),
          tab === "notify" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Bell, { size: 16 }), title: "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F", sub: "\u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F Windows \u0438 \u043F\u043E\u0432\u0442\u043E\u0440 \u043E \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0435", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Row, { label: "\u041D\u0430\u0442\u0438\u0432\u043D\u044B\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F", sub: "\u043F\u043E \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430\u043C, \u0442\u043E\u0447\u043D\u043E\u043C\u0443 \u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0443 \u043E \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0435", control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.notifications, onChange: (v) => set({ notifications: v }), label: "\u041D\u0430\u0442\u0438\u0432\u043D\u044B\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430",
                  sub: "\u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0442\u0435\u0441\u0442\u043E\u0432\u043E\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435 \u0441 \u043A\u043D\u043E\u043F\u043A\u0430\u043C\u0438 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-outline !h-8 !text-[13px]", onClick: () => {
                    if (isDesktop) void invoke("test_notification");
                    else api.toast("\u0422\u0435\u0441\u0442\u043E\u0432\u043E\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435: \u0432\u0441\u0451 \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442", "info");
                  }, children: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435" })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mt-2 rounded-xl p-3 text-[13px] leading-relaxed", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: "\u0412 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0438 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \xAB\u0413\u043E\u0442\u043E\u0432\u043E\xBB, \xAB+15 \u043C\u0438\u043D\u0443\u0442\xBB, \xAB\u0417\u0430\u0432\u0442\u0440\u0430\xBB \u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438. \u0422\u043E\u0447\u043D\u043E\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440 \u043E \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u043A\u0435 \u0437\u0430\u0434\u0430\u044E\u0442\u0441\u044F \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0435 \u0437\u0430\u0434\u0430\u0447\u0438, \u0432 \u0431\u043B\u043E\u043A\u0435 \xAB\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F\xBB." })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.DatabaseBackup, { size: 16 }), title: "\u0420\u0435\u0437\u0435\u0440\u0432\u043D\u044B\u0435 \u043A\u043E\u043F\u0438\u0438", sub: "\u0432 \u043F\u0430\u043C\u044F\u0442\u0438 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u0438 \u0432 \u0432\u0430\u0448\u0435\u0439 \u043F\u0430\u043F\u043A\u0435", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Row, { label: "\u0410\u0432\u0442\u043E\u0431\u044D\u043A\u0430\u043F", sub: `\u043A\u0430\u0436\u0434\u044B\u0435 ${s.backupEveryH} \u0447 \u0432 \u043F\u0430\u043C\u044F\u0442\u0438 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F`, control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Toggle, { checked: s.autoBackup, onChange: (v) => set({ autoBackup: v }), label: "\u0410\u0432\u0442\u043E\u0431\u044D\u043A\u0430\u043F" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u0418\u043D\u0442\u0435\u0440\u0432\u0430\u043B",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("select", { className: "input !w-[120px]", "aria-label": "\u0418\u043D\u0442\u0435\u0440\u0432\u0430\u043B \u0430\u0432\u0442\u043E\u0431\u044D\u043A\u0430\u043F\u0430", value: s.backupEveryH, onChange: (e) => set({ backupEveryH: Number(e.target.value) }), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 6, children: "6 \u0447\u0430\u0441\u043E\u0432" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 12, children: "12 \u0447\u0430\u0441\u043E\u0432" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 24, children: "24 \u0447\u0430\u0441\u0430" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("option", { value: 72, children: "3 \u0434\u043D\u044F" })
                  ] })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u0425\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u043E\u043F\u0438\u0439",
                  sub: `\u0441\u0435\u0439\u0447\u0430\u0441 \u0432 \u043F\u0430\u043C\u044F\u0442\u0438: ${state.backups.length} \u0438\u0437 ${s.backupKeep}; \u0441\u0442\u0430\u0440\u044B\u0435 \u0443\u0434\u0430\u043B\u044F\u044E\u0442\u0441\u044F \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438`,
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("select", { className: "input !w-[110px]", "aria-label": "\u0425\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u043E\u043F\u0438\u0439", value: s.backupKeep, onChange: (e) => set({ backupKeep: Number(e.target.value) }), children: [5, 10, 20, 50, 100, 200].map((n) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("option", { value: n, children: [
                    n,
                    " \u0448\u0442."
                  ] }, n)) })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-accent mt-1 w-full", onClick: () => api.createBackup(false, true), children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.DatabaseBackup, { size: 14 }),
                "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0431\u044D\u043A\u0430\u043F \u0441\u0435\u0439\u0447\u0430\u0441"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "mt-4 rounded-xl p-3", style: { background: "var(--bg-3)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "text-[14px] font-extrabold", children: "\u041A\u043E\u043F\u0438\u0438 \u0432 \u0432\u0430\u0448\u0443 \u043F\u0430\u043F\u043A\u0443" }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mb-2 text-[13px]", style: { color: "var(--muted)" }, children: state.folder.status === "unsupported" ? "\u042D\u0442\u043E\u0442 \u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043D\u0435 \u0443\u043C\u0435\u0435\u0442 \u043F\u0438\u0441\u0430\u0442\u044C \u0432 \u043F\u0430\u043F\u043A\u0443. \u0421\u043A\u0430\u0447\u0438\u0432\u0430\u0439\u0442\u0435 \u043A\u043E\u043F\u0438\u044E \u043A\u043D\u043E\u043F\u043A\u043E\u0439 \u0432\u044B\u0448\u0435." : state.folder.status === "none" ? "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u0430\u043F\u043A\u0443, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 \u0432 \xAB\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0445\xBB: \u043A\u043E\u043F\u0438\u044F \u0431\u0443\u0434\u0435\u0442 \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0442\u044C\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F." : `\u041F\u0430\u043F\u043A\u0430 \xAB${state.folder.name}\xBB` + (state.folder.savedAt ? ` \xB7 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u043E ${relTime(state.folder.savedAt)}` : state.folder.status === "ready" ? " \xB7 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0430" : " \xB7 \u043D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430") }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
                  !isDesktop && state.folder.status !== "unsupported" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-outline", onClick: () => void api.folderAction("pick"), children: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u043F\u0430\u043F\u043A\u0443" }),
                  state.folder.status === "locked" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-accent", onClick: () => void api.folderAction("unlock"), children: "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("label", { className: "btn btn-outline", children: [
                    "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438\u0437 \u0444\u0430\u0439\u043B\u0430",
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("input", { type: "file", accept: ".json", className: "hidden", onChange: async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) restoreFrom(await f.text());
                    } })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mt-2 text-[12px]", style: { color: "var(--faint)" }, children: "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0437\u0430\u043C\u0435\u043D\u044F\u0435\u0442 \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u0441\u043F\u0438\u0441\u043E\u043A. Ctrl+Z \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u0442 \u0435\u0433\u043E." })
              ] }),
              state.backups.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "mt-3 space-y-1.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex items-center justify-between", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("span", { className: "label", children: [
                    "\u041A\u043E\u043F\u0438\u0438 \u0432 \u043F\u0430\u043C\u044F\u0442\u0438 \xB7 ",
                    state.backups.length,
                    " \u0438\u0437 ",
                    s.backupKeep
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("span", { className: "text-[11.5px]", style: { color: "var(--faint)" }, children: [
                    "\u0445\u0440\u0430\u043D\u044F\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 ",
                    s.backupKeep
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "max-h-[260px] space-y-1.5 overflow-y-auto pr-1", children: state.backups.map((b) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12.5px]", style: { borderColor: "var(--line)" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.HardDrive, { size: 11, style: { color: "var(--faint)" } }),
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("span", { className: "font-mono", children: relTime(b.at) }),
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("span", { className: "chip", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: b.auto ? "auto" : "manual" }),
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("span", { className: "ml-auto font-mono text-[12px]", style: { color: "var(--faint)" }, children: [
                    Math.round(b.size / 1024),
                    " \u041A\u0411"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-ghost !h-6 !px-2 !text-[12px]", onClick: () => restoreBackup(b.id), children: "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C" })
                ] }, b.id)) })
              ] })
            ] })
          ] }),
          tab === "data" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Database, { size: 16 }), title: "\u0414\u0430\u043D\u043D\u044B\u0435", sub: "\u0438\u043C\u043F\u043E\u0440\u0442 \u0438 \u044D\u043A\u0441\u043F\u043E\u0440\u0442 \u2014 \u0442\u043E\u043B\u044C\u043A\u043E \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0444\u0430\u0439\u043B\u044B", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "label mb-2", children: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442" }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => {
                  download("fokus-export.json", toJSON(state), "application/json");
                  api.toast("JSON \u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D", "ok");
                }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Download, { size: 13 }),
                  "JSON"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => {
                  download("fokus-tasks.csv", toCSV(state.tasks, state.projects), "text/csv");
                  api.toast("CSV \u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D", "ok");
                }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Download, { size: 13 }),
                  "CSV"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => {
                  download("fokus-tasks.md", toMarkdown(state.tasks, state.projects), "text/markdown");
                  api.toast("Markdown \u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D", "ok");
                }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Download, { size: 13 }),
                  "Markdown"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "label mb-2 mt-4", children: "\u0418\u043C\u043F\u043E\u0440\u0442" }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => pickImport("native"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Upload, { size: 13 }),
                  "\u0424\u043E\u043A\u0443\u0441 JSON"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => pickImport("csv"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Upload, { size: 13 }),
                  "\u0422\u0430\u0431\u043B\u0438\u0446\u0430 CSV"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => pickImport("todoist"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Upload, { size: 13 }),
                  "Todoist"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => pickImport("trello"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Upload, { size: 13 }),
                  "Trello"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => pickImport("notion"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Upload, { size: 13 }),
                  "Notion CSV"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("button", { type: "button", className: "btn btn-outline", onClick: () => pickImport("things"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Upload, { size: 13 }),
                  "Things"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mt-2 text-[12px] leading-relaxed", style: { color: "var(--faint)" }, children: "CSV \u043E\u0431\u0449\u0435\u0433\u043E \u0432\u0438\u0434\u0430 \u043F\u043E\u043D\u0438\u043C\u0430\u0435\u0442 \u043A\u043E\u043B\u043E\u043D\u043A\u0438 Title, Status, Priority (P1\u2013P4 \u0438\u043B\u0438 1\u20134), Due, Project, Tags, Notes, Estimate, Completed, Reschedule_count. \u0418\u043C\u043F\u043E\u0440\u0442 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u0437\u0430\u0434\u0430\u0447\u0438 \u043A \u0442\u0435\u043A\u0443\u0449\u0438\u043C \u0438 \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u0435\u0442 \u0443\u0436\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 \u043F\u043E id." })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Trash2, { size: 16 }), title: "\u041E\u043F\u0430\u0441\u043D\u0430\u044F \u0437\u043E\u043D\u0430", sub: "\u043C\u044F\u0433\u043A\u043E\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435 \u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E, \u043E\u0447\u0438\u0441\u0442\u043A\u0430 \u2014 \u043D\u0435\u0442", children: [
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: `\u041A\u043E\u0440\u0437\u0438\u043D\u0430 \xB7 ${deletedCount} \u0437\u0430\u0434\u0430\u0447`,
                  sub: "\u0443\u0434\u0430\u043B\u0451\u043D\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438",
                  control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
                    "button",
                    {
                      type: "button",
                      className: "btn btn-danger !h-8 !text-[13px]",
                      disabled: !deletedCount,
                      style: !deletedCount ? { opacity: 0.4 } : void 0,
                      onClick: () => dispatch({ type: "task/purge" }),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.Trash2, { size: 12 }),
                        "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C"
                      ]
                    }
                  )
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u041F\u0440\u0438\u043C\u0435\u0440\u044B \u0437\u0430\u0434\u0430\u0447",
                  sub: "\u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435",
                  control: state.tasks.some((t) => t.demo) ? /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-outline", onClick: () => dispatch({ type: "demo/remove" }), children: "\u0423\u0431\u0440\u0430\u0442\u044C" }) : /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-outline", onClick: () => dispatch({ type: "demo/load" }), children: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C" })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
                Row,
                {
                  label: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438",
                  sub: "\u0432\u043C\u0435\u0441\u0442\u0435 \u0441 \u0438\u0441\u0442\u043E\u0440\u0438\u0435\u0439 \u0442\u0430\u0439\u043C\u0435\u0440\u0430",
                  control: confirmReset ? /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex gap-1.5", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-danger", onClick: () => {
                      dispatch({ type: "clear" });
                      setConfirmReset(false);
                    }, children: "\u0422\u043E\u0447\u043D\u043E" }),
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-ghost", onClick: () => setConfirmReset(false), children: "\u041D\u0435\u0442" })
                  ] }) : /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-danger", onClick: () => setConfirmReset(true), children: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C" })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: "btn btn-ghost xl:col-span-2", onClick: () => api.navigate({ kind: "architecture" }), children: "\u0414\u043B\u044F \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u043A\u0430: \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430 \u0432\u0435\u0440\u0441\u0438\u0438 \u043D\u0430 Rust" })
          ] }),
          tab === "system" && isDesktop && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Card, { icon: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.RefreshCw, { size: 16 }), title: "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F", sub: "\u043D\u043E\u0432\u0430\u044F \u0432\u0435\u0440\u0441\u0438\u044F \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043F\u043E\u0432\u0435\u0440\u0445, \u0434\u0430\u043D\u043D\u044B\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442\u0441\u044F", className: "xl:col-span-2", children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
            Row,
            {
              label: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F",
              sub: "\u041F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0442\u0430\u043A\u0436\u0435 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u0442 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0438 \u0437\u0430\u043F\u0443\u0441\u043A\u0435 \u0438 \u043F\u043E \u0442\u0430\u0439\u043C\u0435\u0440\u0443",
              control: /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
                "button",
                {
                  type: "button",
                  className: "btn btn-outline !h-8 !text-[13px]",
                  disabled: checkingUpd,
                  onClick: () => {
                    if (checkingUpd) return;
                    setCheckingUpd(true);
                    void checkForUpdates().finally(() => setCheckingUpd(false));
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_lucide_react17.RefreshCw, { size: 13, className: checkingUpd ? "animate-spin" : void 0 }),
                    checkingUpd ? "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u044E\u2026" : "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C"
                  ]
                }
              )
            }
          ) })
        ]
      }
    )
  ] });
}
var import_react21, import_lucide_react17, import_jsx_runtime21, IMPORT_FN, IMPORT_ACCEPT, Slider, Card, Row;
var init_SettingsView = __esm({
  "src/views/SettingsView.tsx"() {
    "use strict";
    init_storage();
    import_react21 = require("react");
    import_lucide_react17 = require("lucide-react");
    init_store();
    init_types();
    init_DesktopCard();
    init_desktop();
    init_ui();
    init_io();
    init_date();
    init_MicTest();
    init_sound();
    import_jsx_runtime21 = require("react/jsx-runtime");
    IMPORT_FN = {
      native: importNative,
      csv: importGenericCSV,
      todoist: importTodoist,
      trello: importTrello,
      notion: importNotionCSV,
      things: importThings
    };
    IMPORT_ACCEPT = {
      native: ".json,application/json",
      csv: ".csv,text/csv",
      todoist: ".json,application/json",
      trello: ".json,application/json",
      notion: ".csv,text/csv",
      things: ".csv,.json,text/csv,application/json"
    };
    Slider = ({ label, value, min, max, step = 5, unit, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "mb-1.5 flex justify-between text-[13px]", children: [
        /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("span", { style: { color: "var(--muted)" }, children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("span", { className: "font-mono font-semibold", style: { color: "var(--accent-text)" }, children: [
          value,
          " ",
          unit
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
        "input",
        {
          type: "range",
          min,
          max,
          step,
          value,
          "aria-label": label,
          onChange: (e) => onChange(Number(e.target.value)),
          className: "w-full",
          style: { accentColor: "var(--accent)" }
        }
      )
    ] });
    Card = ({ icon, title, sub, children, className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("section", { className: `card anim-rise p-5 ${className}`, "aria-label": title, children: [
      /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "mb-4 flex items-center gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("span", { className: "grid h-9 w-9 flex-none place-items-center rounded-xl", style: { background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }, children: icon }),
        /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "min-w-0", children: [
          /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("h2", { className: "font-display text-[14.5px] font-bold", children: title }),
          /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "text-[12px]", style: { color: "var(--muted)" }, children: sub })
        ] })
      ] }),
      children
    ] });
    Row = ({ label, sub, control }) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex items-center gap-3 py-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "text-[14px] font-medium", children: label }),
        sub && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "mt-0.5 text-[12px] leading-snug", style: { color: "var(--muted)" }, children: sub })
      ] }),
      control
    ] });
  }
});

// src/architecture/content.ts
function architectureMarkdown() {
  let md = "# \u0424\u043E\u043A\u0443\u0441 \u2014 \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0433\u043E Todo (Rust + Tauri 2 + SQLite)\n";
  for (const tab of ARCH_TABS) {
    md += "\n## " + tab.label + "\n\n" + tab.intro + "\n";
    for (const b of tab.blocks) {
      md += "\n### " + b.title + "\n\n```" + b.lang + "\n" + b.code + "\n```\n";
    }
  }
  return md;
}
var ARCH_TABS;
var init_content = __esm({
  "src/architecture/content.ts"() {
    "use strict";
    ARCH_TABS = [
      {
        id: "workspace",
        label: "Workspace",
        intro: "\u0421\u0435\u043C\u044C \u043A\u0440\u0435\u0439\u0442\u043E\u0432 \u0441 \u043E\u0434\u043D\u043E\u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u044B\u043C\u0438 \u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u044F\u043C\u0438: \u0434\u043E\u043C\u0435\u043D \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u0437\u043D\u0430\u0435\u0442 \u043E\u0431 \u0438\u043D\u0444\u0440\u0430\u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0435. app \u2014 \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0435\u043D\u043D\u0430\u044F \u0442\u043E\u0447\u043A\u0430, \u0433\u0434\u0435 \u0441\u0445\u043E\u0434\u044F\u0442\u0441\u044F Tauri, UI \u0438 \u0430\u0434\u0430\u043F\u0442\u0435\u0440\u044B. \u041D\u0438\u043A\u0430\u043A\u0438\u0445 \u0441\u0435\u0442\u0435\u0432\u044B\u0445 \u043A\u0440\u0435\u0439\u0442\u043E\u0432: \u043D\u0438 reqwest, \u043D\u0438 hyper, \u043D\u0438 axum.",
        blocks: [
          {
            title: "\u0414\u0435\u0440\u0435\u0432\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430",
            lang: "text",
            code: String.raw`todo-app/
├── Cargo.toml                  # workspace
├── migrations/                 # sqlx::migrate! — единственный источник схемы
│   ├── 0001_init.sql
│   ├── 0002_fts5.sql
│   └── 0003_productivity.sql
├── crates/
│   ├── core/                   # домен: Task, Project, Tag, Recurrence, Priority
│   ├── storage/                # SQLite (sqlx), миграции, репозитории, импорт
│   ├── parser/                 # pest-грамматика ru/en, parse_task / parse_command
│   ├── voice/                  # cpal → WAV → whisper-rs, актор записи
│   ├── productivity/           # pomodoro-актор, time tracking
│   ├── analytics/              # streak, агрегаты, achievements
│   └── app/                    # Dioxus UI (WASM) + Tauri-команды
├── islands/                    # TS-острова: только dnd-kit и Web Speech
│   ├── kanban/                 # React + dnd-kit, сборка в islands.js
│   └── speech/                 # Web Speech API fallback
└── src-tauri/
    ├── tauri.conf.json
    ├── capabilities/default.json
    └── resources/models/       # ggml-tiny|base|small-{ru,en}.bin

Зависимости (стрелка = «зависит от»):
app → {core, storage, parser, voice, productivity, analytics}
storage → core          parser → core
voice → parser          productivity → core
analytics → core
core → (chrono, serde, thiserror, uuid) — и ничего больше`
          },
          {
            title: "Cargo.toml (workspace)",
            lang: "toml",
            code: String.raw`[workspace]
resolver = "2"
members = ["crates/core", "crates/storage", "crates/parser",
           "crates/voice", "crates/productivity", "crates/analytics",
           "crates/app", "src-tauri"]

[workspace.package]
edition = "2021"
license = "MIT"

[workspace.dependencies]
tokio   = { version = "1", features = ["rt-multi-thread", "macros", "time", "sync", "fs"] }
chrono  = { version = "0.4", features = ["serde"] }
serde   = { version = "1", features = ["derive"] }
serde_json = "1"
thiserror = "2"
anyhow    = "1"                        # только на границах (app, src-tauri)
uuid      = { version = "1", features = ["v4", "serde"] }
sqlx      = { version = "0.8", features = ["runtime-tokio", "sqlite", "chrono", "uuid", "migrate"] }
pest      = "2"
pest_derive = "2"
cpal    = "0.15"
hound   = "3"                          # WAV в память
whisper-rs = "0.13"
fuzzy-matcher = "0.3"
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }
tracing-appender = "0.2"
dioxus  = { version = "0.6", features = ["desktop"] }
tauri   = { version = "2", features = ["tray-icon"] }
tauri-plugin-notification = "2"
tauri-plugin-fs = "2"
proptest = "1"
insta    = { version = "1", features = ["yaml"] }

[profile.release]
lto = "thin"
codegen-units = 1
strip = true`
          }
        ]
      },
      {
        id: "sqlite",
        label: "SQLite \xB7 \u0441\u0445\u0435\u043C\u0430",
        intro: "\u0421\u0445\u0435\u043C\u0430 \u0436\u0438\u0432\u0451\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u0432 migrations/ \u0438 \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F \u0447\u0435\u0440\u0435\u0437 sqlx::migrate!. \u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438 \u2014 adjacency list + recursive CTE (\u043D\u0435\u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u043D\u0430\u044F \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C). \u041F\u043E\u0438\u0441\u043A \u2014 FTS5 c \u0442\u0440\u0438\u0433\u0433\u0435\u0440\u0430\u043C\u0438 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u0438. \u041F\u0440\u043E\u0433\u0440\u0435\u0441\u0441 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432 \u2014 \u0447\u0438\u0441\u0442\u044B\u0439 SQL.",
        blocks: [
          {
            title: "migrations/0001_init.sql",
            lang: "sql",
            code: String.raw`PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE projects (
    id          TEXT PRIMARY KEY NOT NULL,
    name        TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
    color       TEXT NOT NULL DEFAULT '#4da3ff',
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE tasks (
    id            TEXT PRIMARY KEY NOT NULL,
    title         TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 300),
    notes         TEXT NOT NULL DEFAULT '',
    status        TEXT NOT NULL DEFAULT 'todo'
                  CHECK (status IN ('todo','progress','review','done')),
    priority      INTEGER NOT NULL DEFAULT 4 CHECK (priority BETWEEN 1 AND 4),
    project_id    TEXT REFERENCES projects(id) ON DELETE SET NULL,
    due_at        TEXT,                          -- RFC3339, NULL = без даты
    reminder_min  INTEGER,                       -- за N минут до due_at
    recurrence    TEXT,                          -- JSON: {"kind":"weekly","days":[0,2]}
    estimate_min  INTEGER CHECK (estimate_min > 0),
    sort_order    REAL NOT NULL DEFAULT 0,       -- дробный индекс для drag&drop
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    completed_at  TEXT,
    archived_at   TEXT,
    deleted_at    TEXT                           -- мягкое удаление
);

CREATE INDEX idx_tasks_due      ON tasks(due_at)     WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_project  ON tasks(project_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_status   ON tasks(status)     WHERE deleted_at IS NULL;

-- Подзадачи: adjacency list, глубина не ограничена
CREATE TABLE subtasks (
    id         TEXT PRIMARY KEY NOT NULL,
    task_id    TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    parent_id  TEXT REFERENCES subtasks(id) ON DELETE CASCADE,
    title      TEXT NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    sort_order REAL NOT NULL DEFAULT 0
);
CREATE INDEX idx_subtasks_task   ON subtasks(task_id);
CREATE INDEX idx_subtasks_parent ON subtasks(parent_id);

CREATE TABLE tags (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE COLLATE NOCASE
);
CREATE TABLE task_tags (
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id  INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);`
          },
          {
            title: "migrations/0002_fts5.sql + 0003_productivity.sql",
            lang: "sql",
            code: String.raw`-- FTS5: полнотекстовый поиск по названию и заметкам
CREATE VIRTUAL TABLE tasks_fts USING fts5(
    title, notes,
    content='tasks', content_rowid='rowid',
    tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER tasks_ai AFTER INSERT ON tasks BEGIN
    INSERT INTO tasks_fts(rowid, title, notes) VALUES (new.rowid, new.title, new.notes);
END;
CREATE TRIGGER tasks_ad AFTER DELETE ON tasks BEGIN
    INSERT INTO tasks_fts(tasks_fts, rowid, title, notes)
    VALUES ('delete', old.rowid, old.title, old.notes);
END;
CREATE TRIGGER tasks_au AFTER UPDATE OF title, notes ON tasks BEGIN
    INSERT INTO tasks_fts(tasks_fts, rowid, title, notes)
    VALUES ('delete', old.rowid, old.title, old.notes);
    INSERT INTO tasks_fts(rowid, title, notes) VALUES (new.rowid, new.title, new.notes);
END;

-- Pomodoro и time tracking
CREATE TABLE focus_sessions (
    id         TEXT PRIMARY KEY NOT NULL,
    task_id    TEXT REFERENCES tasks(id) ON DELETE SET NULL,
    started_at TEXT NOT NULL,
    minutes    INTEGER NOT NULL CHECK (minutes > 0),
    kind       TEXT NOT NULL CHECK (kind IN ('focus','break'))
);
CREATE TABLE time_entries (
    id         TEXT PRIMARY KEY NOT NULL,
    task_id    TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    started_at TEXT NOT NULL,
    ended_at   TEXT                              -- NULL = идёт сейчас
);
CREATE INDEX idx_entries_task ON time_entries(task_id);

CREATE TABLE achievements (
    id          TEXT PRIMARY KEY NOT NULL,
    unlocked_at TEXT NOT NULL
);
CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);`
          },
          {
            title: "Recursive CTE \u0438 \u0430\u0433\u0440\u0435\u0433\u0430\u0446\u0438\u0438 (\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442\u0441\u044F \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u044F\u043C\u0438)",
            lang: "sql",
            code: String.raw`-- Всё поддерево подзадач с глубиной (неограниченная вложенность)
WITH RECURSIVE tree(id, parent_id, title, done, depth) AS (
    SELECT id, parent_id, title, done, 0
    FROM subtasks WHERE task_id = ?1 AND parent_id IS NULL
    UNION ALL
    SELECT s.id, s.parent_id, s.title, s.done, t.depth + 1
    FROM subtasks s JOIN tree t ON s.parent_id = t.id
)
SELECT * FROM tree ORDER BY depth, id;

-- Прогресс проекта: доля выполненных + прогресс по листовым подзадачам
SELECT p.id, p.name,
       COUNT(t.id)                                        AS total,
       SUM(t.status = 'done')                             AS done,
       CAST(SUM(t.status = 'done') AS REAL) / MAX(COUNT(t.id), 1) AS progress
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
                 AND t.deleted_at IS NULL AND t.archived_at IS NULL
GROUP BY p.id;

-- FTS5-поиск с ранжированием
SELECT t.*, bm25(tasks_fts) AS rank
FROM tasks_fts f JOIN tasks t ON t.rowid = f.rowid
WHERE tasks_fts MATCH ?1 AND t.deleted_at IS NULL
ORDER BY rank LIMIT 50;

-- Тепловая карта: завершения по дням за 16 недель
SELECT date(completed_at) AS day, COUNT(*) AS done
FROM tasks
WHERE status = 'done' AND deleted_at IS NULL
  AND completed_at >= date('now', '-112 days')
GROUP BY day ORDER BY day;`
          }
        ]
      },
      {
        id: "core",
        label: "core \xB7 \u0434\u043E\u043C\u0435\u043D",
        intro: "\u0418\u043D\u0432\u0430\u0440\u0438\u0430\u043D\u0442\u044B \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u044E\u0442\u0441\u044F \u0432 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u043E\u0440\u0430\u0445, \u043F\u043E\u043B\u044F \u043F\u0440\u0438\u0432\u0430\u0442\u043D\u044B. \u041E\u0448\u0438\u0431\u043A\u0438 \u2014 thiserror. Recurrence \u0437\u043D\u0430\u0435\u0442, \u043A\u0430\u043A \u0432\u044B\u0447\u0438\u0441\u043B\u0438\u0442\u044C \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0432\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435 \u043D\u0430 chrono; \u0441\u0442\u0430\u0442\u0443\u0441\u044B \u0438\u043C\u0435\u044E\u0442 \u044F\u0432\u043D\u044B\u0439 \u0433\u0440\u0430\u0444 \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u043E\u0432.",
        blocks: [
          {
            title: "crates/core/src/lib.rs",
            lang: "rust",
            code: String.raw`//! Домен. Зависимости: chrono, serde, thiserror, uuid. Никакой инфраструктуры.
use chrono::{DateTime, Datelike, Duration, Utc, Weekday};
use serde::{Deserialize, Serialize};
use thiserror::Error;
use uuid::Uuid;

#[derive(Debug, Error, PartialEq)]
pub enum DomainError {
    #[error("название задачи пусто")]
    EmptyTitle,
    #[error("название длиннее 300 символов")]
    TitleTooLong,
    #[error("интервал повтора должен быть не меньше 2 дней")]
    InvalidInterval,
    #[error("недельный повтор без дней недели")]
    EmptyWeekdays,
    #[error("недопустимый переход статуса: {0:?} -> {1:?}")]
    InvalidTransition(Status, Status),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Priority { P1 = 1, P2 = 2, P3 = 3, P4 = 4 }

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Status { Todo, Progress, Review, Done }

impl Status {
    /// Явный граф переходов; переоткрытие done → todo разрешено.
    pub fn can_transition(self, to: Status) -> bool {
        use Status::*;
        matches!(
            (self, to),
            (Todo, Progress | Review | Done)
                | (Progress, Todo | Review | Done)
                | (Review, Progress | Done | Todo)
                | (Done, Todo)
        ) || self == to
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "lowercase")]
pub enum Recurrence {
    Daily,
    Weekdays,
    Weekly { days: Vec<u8> },          // 0 = Пн … 6 = Вс
    Custom { every_days: u16 },
}

impl Recurrence {
    pub fn validate(&self) -> Result<(), DomainError> {
        match self {
            Recurrence::Custom { every_days } if *every_days < 2 => Err(DomainError::InvalidInterval),
            Recurrence::Weekly { days } if days.is_empty() => Err(DomainError::EmptyWeekdays),
            _ => Ok(()),
        }
    }

    /// Следующее вхождение строго после from (сохраняет время суток).
    pub fn next_after(&self, from: DateTime<Utc>) -> DateTime<Utc> {
        let next_day = |mut d: DateTime<Utc>, pred: fn(Weekday) -> bool| {
            loop {
                d += Duration::days(1);
                if pred(d.weekday()) { return d; }
            }
        };
        match self {
            Recurrence::Daily => from + Duration::days(1),
            Recurrence::Weekdays => next_day(from, |w| {
                !matches!(w, Weekday::Sat | Weekday::Sun)
            }),
            Recurrence::Weekly { days } => next_day(from, |w| {
                days.contains(&(w.num_days_from_monday() as u8))
            }),
            Recurrence::Custom { every_days } => from + Duration::days(i64::from(*every_days)),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Task {
    pub id: Uuid,
    title: String,
    pub notes: String,
    pub status: Status,
    pub priority: Priority,
    pub project_id: Option<Uuid>,
    pub tags: Vec<String>,
    pub due_at: Option<DateTime<Utc>>,
    pub reminder_min: Option<u32>,
    pub recurrence: Option<Recurrence>,
    pub estimate_min: Option<u32>,
    pub created_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
    pub archived_at: Option<DateTime<Utc>>,
    pub deleted_at: Option<DateTime<Utc>>,
}

impl Task {
    pub fn new(title: impl Into<String>) -> Result<Self, DomainError> {
        let title = title.into().trim().to_string();
        if title.is_empty() { return Err(DomainError::EmptyTitle); }
        if title.chars().count() > 300 { return Err(DomainError::TitleTooLong); }
        Ok(Self {
            id: Uuid::new_v4(), title, notes: String::new(),
            status: Status::Todo, priority: Priority::P4,
            project_id: None, tags: Vec::new(), due_at: None,
            reminder_min: None, recurrence: None, estimate_min: None,
            created_at: Utc::now(), completed_at: None,
            archived_at: None, deleted_at: None,
        })
    }

    pub fn title(&self) -> &str { &self.title }

    pub fn set_status(&mut self, to: Status) -> Result<(), DomainError> {
        if !self.status.can_transition(to) {
            return Err(DomainError::InvalidTransition(self.status, to));
        }
        self.completed_at = (to == Status::Done).then(Utc::now);
        self.status = to;
        Ok(())
    }

    /// Завершение повторяющейся задачи порождает следующее вхождение.
    pub fn complete(&mut self) -> Result<Option<Task>, DomainError> {
        self.set_status(Status::Done)?;
        match (self.recurrence.clone(), self.due_at) {
            (Some(r), Some(due)) => {
                r.validate()?;
                let mut next = self.clone();
                next.id = Uuid::new_v4();
                next.status = Status::Todo;
                next.completed_at = None;
                next.created_at = Utc::now();
                next.due_at = Some(r.next_after(due.max(Utc::now())));
                Ok(Some(next))
            }
            _ => Ok(None),
        }
    }
}`
          }
        ]
      },
      {
        id: "storage",
        label: "storage \xB7 sqlx",
        intro: "\u0412\u0441\u0435 \u0437\u0430\u043F\u0440\u043E\u0441\u044B \u2014 compile-time checked (sqlx::query_as!, offline-\u0440\u0435\u0436\u0438\u043C \u0447\u0435\u0440\u0435\u0437 cargo sqlx prepare). \u041C\u0438\u0433\u0440\u0430\u0446\u0438\u0438 \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E sqlx::migrate!. \u0411\u043B\u043E\u043A\u0438\u0440\u0443\u044E\u0449\u0435\u0433\u043E I/O \u0432 async \u043D\u0435\u0442: \u043F\u0443\u043B sqlx \u0441\u0430\u043C \u0430\u0441\u0438\u043D\u0445\u0440\u043E\u043D\u043D\u044B\u0439.",
        blocks: [
          {
            title: "crates/storage/src/lib.rs \u2014 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u0438 \u043C\u0438\u0433\u0440\u0430\u0446\u0438\u0438",
            lang: "rust",
            code: String.raw`use std::path::Path;
use sqlx::sqlite::{SqlitePool, SqlitePoolOptions, SqliteConnectOptions};
use std::str::FromStr;
use thiserror::Error;

pub mod tasks;
pub mod sessions;
pub mod import;

#[derive(Debug, Error)]
pub enum StorageError {
    #[error("ошибка sqlite: {0}")]
    Db(#[from] sqlx::Error),
    #[error("ошибка миграции: {0}")]
    Migrate(#[from] sqlx::migrate::MigrateError),
    #[error("ошибка домена: {0}")]
    Domain(#[from] core::DomainError),
    #[error("io: {0}")]
    Io(#[from] std::io::Error),
}

/// db_path = app_data_dir/todo.db — единственный вход в хранилище.
pub async fn connect(db_path: &Path) -> Result<SqlitePool, StorageError> {
    if let Some(dir) = db_path.parent() {
        tokio::fs::create_dir_all(dir).await?;
    }
    let opts = SqliteConnectOptions::from_str(&format!("sqlite://{}", db_path.display()))?
        .create_if_missing(true)
        .journal_mode(sqlx::sqlite::SqliteJournalMode::Wal)
        .foreign_keys(true);
    let pool = SqlitePoolOptions::new().max_connections(4).connect_with(opts).await?;
    sqlx::migrate!("../../migrations").run(&pool).await?;
    Ok(pool)
}`
          },
          {
            title: "crates/storage/src/tasks.rs \u2014 \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439 \u0437\u0430\u0434\u0430\u0447",
            lang: "rust",
            code: String.raw`use crate::StorageError;
use chrono::{DateTime, Utc};
use sqlx::SqlitePool;
use uuid::Uuid;

pub struct TaskRepo { pool: SqlitePool }

#[derive(Debug, sqlx::FromRow)]
pub struct TaskRow {
    pub id: String, pub title: String, pub notes: String,
    pub status: String, pub priority: i64, pub project_id: Option<String>,
    pub due_at: Option<DateTime<Utc>>, pub reminder_min: Option<i64>,
    pub recurrence: Option<String>, pub estimate_min: Option<i64>,
    pub sort_order: f64, pub completed_at: Option<DateTime<Utc>>,
}

impl TaskRepo {
    pub fn new(pool: SqlitePool) -> Self { Self { pool } }

    pub async fn insert(&self, t: &core::Task) -> Result<(), StorageError> {
        let id = t.id.to_string();
        let rec = t.recurrence.as_ref().map(serde_json::to_string).transpose()
            .map_err(|e| sqlx::Error::Encode(Box::new(e)))?;
        sqlx::query!(
            "INSERT INTO tasks (id, title, notes, status, priority, project_id,
                                due_at, reminder_min, recurrence, estimate_min)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            id, t.title(), t.notes, t.status as _, t.priority as _,
            t.project_id.map(|p| p.to_string()), t.due_at, t.reminder_min,
            rec, t.estimate_min,
        ).execute(&self.pool).await?;
        for tag in &t.tags { self.link_tag(&id, tag).await?; }
        Ok(())
    }

    async fn link_tag(&self, task_id: &str, tag: &str) -> Result<(), StorageError> {
        sqlx::query!("INSERT INTO tags(name) VALUES (?1)
                      ON CONFLICT(name) DO NOTHING", tag)
            .execute(&self.pool).await?;
        sqlx::query!("INSERT INTO task_tags(task_id, tag_id)
                      SELECT ?1, id FROM tags WHERE name = ?2
                      ON CONFLICT DO NOTHING", task_id, tag)
            .execute(&self.pool).await?;
        Ok(())
    }

    /// Мягкое удаление — восстановление тривиально, undo в UI бесплатен.
    pub async fn soft_delete(&self, ids: &[Uuid]) -> Result<u64, StorageError> {
        let mut tx = self.pool.begin().await?;
        let mut n = 0;
        for id in ids {
            let id = id.to_string();
            n += sqlx::query!(
                "UPDATE tasks SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
                 WHERE id = ?1 AND deleted_at IS NULL", id)
                .execute(&mut *tx).await?.rows_affected();
        }
        tx.commit().await?;
        Ok(n)
    }

    pub async fn search_fts(&self, q: &str) -> Result<Vec<TaskRow>, StorageError> {
        let pattern = format!("\"{}\"*", q.replace('"', ""));
        Ok(sqlx::query_as!(TaskRow,
            "SELECT t.id, t.title, t.notes, t.status, t.priority, t.project_id,
                    t.due_at, t.reminder_min, t.recurrence, t.estimate_min,
                    t.sort_order, t.completed_at
             FROM tasks_fts f JOIN tasks t ON t.rowid = f.rowid
             WHERE tasks_fts MATCH ?1 AND t.deleted_at IS NULL
             ORDER BY rank LIMIT 50", pattern)
            .fetch_all(&self.pool).await?)
    }

    /// Поддерево подзадач любой глубины одним запросом.
    pub async fn subtree(&self, task_id: &str) -> Result<Vec<(String, Option<String>, String, bool, i64)>, StorageError> {
        Ok(sqlx::query_as!(
            (String, Option<String>, String, bool, i64),
            "WITH RECURSIVE tree(id, parent_id, title, done, depth) AS (
                 SELECT id, parent_id, title, done, 0 FROM subtasks
                 WHERE task_id = ?1 AND parent_id IS NULL
                 UNION ALL
                 SELECT s.id, s.parent_id, s.title, s.done, t.depth + 1
                 FROM subtasks s JOIN tree t ON s.parent_id = t.id)
             SELECT id, parent_id, title, done, depth FROM tree
             ORDER BY depth, sort_order", task_id)
            .fetch_all(&self.pool).await?
            .into_iter().map(|r| (r.0, r.1, r.2, r.3, r.4)).collect())
    }

    /// Консистентный бэкап без блокировок — планировщик вызывает по расписанию.
    pub async fn backup_to(&self, path: &Path) -> Result<(), StorageError> {
        let p = path.display().to_string();
        sqlx::query("VACUUM INTO ?1").bind(&p).execute(&self.pool).await?;
        Ok(())
    }
}`
          }
        ]
      },
      {
        id: "parser",
        label: "parser \xB7 pest",
        intro: "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430 \u0432\u044B\u0434\u0435\u043B\u044F\u0435\u0442 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438 \u0432 \u043B\u044E\u0431\u043E\u043C \u043F\u043E\u0440\u044F\u0434\u043A\u0435; \u0432\u0441\u0451, \u0447\u0442\u043E \u043D\u0435 \u0441\u043C\u0430\u0442\u0447\u0438\u043B\u043E\u0441\u044C, \u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0441\u044F \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435\u043C. \u0414\u0430\u0442\u044B \u0440\u0435\u0437\u043E\u043B\u0432\u0438\u0442 chrono \u043E\u0442 \xAB\u0441\u0435\u0439\u0447\u0430\u0441\xBB. \u041A\u043E\u043C\u0430\u043D\u0434\u044B \u2014 \u0437\u0430\u043A\u0440\u044B\u0442\u044B\u0439 enum, \u0440\u0430\u0437\u0431\u043E\u0440 \u0447\u0435\u0440\u0435\u0437 match. \u0422\u0435\u0441\u0442\u044B: 30 \u0442\u0430\u0431\u043B\u0438\u0447\u043D\u044B\u0445 \u043A\u0435\u0439\u0441\u043E\u0432 + proptest + insta.",
        blocks: [
          {
            title: "crates/parser/src/grammar.pest",
            lang: "pest",
            code: String.raw`WHITESPACE = _{ " " | "\t" }

priority_tag = { ^"p" ~ ("1"|"2"|"3"|"4") }
priority_word = { ^"срочно" | ^"критично" | ^"высокий приоритет"
                | ^"средний приоритет" | ^"низкий приоритет" | ^"не срочно" }
tag       = { "#" ~ ident }
project   = { ^"в проект" ~ ^"е"? ~ quoted_name | ^"в проект" ~ ^"е"? ~ name_words }
quoted_name = { ("\"" | "«") ~ name_words ~ ("\"" | "»") }
name_words  = { (LETTER | NUMBER | "-" | " ")+ }

rel_days  = { ^"сегодня" | ^"завтра" | ^"послезавтра" }
in_n      = { ^"через" ~ num ~ unit }
num       = { ASCII_DIGIT+ | ^"полтора" | ^"пару" | ^"два" | ^"две" }
unit      = { ^"минуты" | ^"минут" | ^"мин" | ^"часов" | ^"часа" | ^"час"
            | ^"дня" | ^"дней" | ^"день" | ^"недели" | ^"недель" | ^"неделю" }
weekday_at = { ^"в" ~ ( ^"понедельник" | ^"вторник" | ^"среду" | ^"четверг"
                      | ^"пятницу" | ^"субботу" | ^"воскресенье" ) }
clock     = { ^"в" ~ ASCII_DIGIT{1,2} ~ (":" | ".") ~ ASCII_DIGIT{2} }
date_dm   = { ASCII_DIGIT{1,2} ~ month_ru }
month_ru  = { ^"января" | ^"февраля" | ^"марта" | ^"апреля" | ^"мая" | ^"июня"
            | ^"июля" | ^"августа" | ^"сентября" | ^"октября" | ^"ноября" | ^"декабря" }

repeat_daily  = { ^"каждый день" | ^"ежедневно" }
repeat_wkdays = { ^"по будням" }
repeat_weekly = { ^"каждую неделю" | ^"еженедельно"
                | ^"по" ~ wd_pl ~ (^"," ~ wd_pl | ^"и" ~ wd_pl)* }
wd_pl = { ^"понедельникам" | ^"вторникам" | ^"средам" | ^"четвергам"
        | ^"пятницам" | ^"субботам" | ^"воскресеньям" }
repeat_custom = { ^"каждые" ~ ASCII_DIGIT+ ~ (^"дня" | ^"дней") }

estimate  = { ^"на" ~ num ~ (^"часа" | ^"часов" | ^"час" | ^"минут" | ^"мин" | ^"ч") }
ident     = { (LETTER | NUMBER | "-" | "_")+ }

entity = _{ priority_tag | priority_word | tag | project
          | repeat_daily | repeat_wkdays | repeat_weekly | repeat_custom
          | estimate | rel_days | in_n | weekday_at | clock | date_dm }
word   = { (!entity ~ ANY)+ }
input  = { SOI ~ (entity | word)* ~ EOI }`
          },
          {
            title: "crates/parser/src/lib.rs",
            lang: "rust",
            code: String.raw`use chrono::{DateTime, Datelike, Duration, Local, TimeZone, Utc, Weekday};
use pest::Parser;
use pest_derive::Parser;
use thiserror::Error;

#[derive(Parser)]
#[grammar = "grammar.pest"]
struct TaskParser;

#[derive(Debug, Error)]
pub enum ParseError {
    #[error("грамматика: {0}")]
    Grammar(#[from] Box<pest::error::Error<Rule>>),
    #[error("неизвестная команда")]
    UnknownCommand,
}

#[derive(Debug, Default, Clone, PartialEq)]
pub struct ParsedTask {
    pub title: String,
    pub due_at: Option<DateTime<Utc>>,
    pub priority: Option<core::Priority>,
    pub tags: Vec<String>,
    pub project: Option<String>,
    pub recurrence: Option<core::Recurrence>,
    pub estimate_min: Option<u32>,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Command {
    ShowToday, ShowAll, ShowUpcoming, ShowAnalytics,
    DeleteDone, FocusOn, PomodoroStart, NextTask, Stop, Repeat,
}

/// Разбор команды: нормализация + точный match по префиксам.
pub fn parse_command(raw: &str) -> Result<Command, ParseError> {
    let s = raw.trim().to_lowercase();
    let s = s.trim_end_matches(['.', '!', '?']);
    let cmd = match s {
        s if s.starts_with("покажи") || s.starts_with("показать") || s.starts_with("открой") => {
            if s.contains("сегодня") { Command::ShowToday }
            else if s.contains("аналитик") || s.contains("статистик") { Command::ShowAnalytics }
            else if s.contains("недел") || s.contains("план") { Command::ShowUpcoming }
            else { Command::ShowAll }
        }
        s if s.contains("удали") && s.contains("выполненн") => Command::DeleteDone,
        s if s.contains("фокус") && (s.contains("включи") || s.contains("режим")) => Command::FocusOn,
        s if (s.contains("старт") || s.contains("запусти")) && s.contains("помодоро") => Command::PomodoroStart,
        s if s.contains("следующ") && s.contains("задач") => Command::NextTask,
        "стоп" | "пауза" => Command::Stop,
        "повтори" | "ещё раз" | "еще раз" => Command::Repeat,
        _ => return Err(ParseError::UnknownCommand),
    };
    Ok(cmd)
}

/// Сущности вырезаются из строки; остаток — название задачи.
pub fn parse_task(raw: &str) -> Result<ParsedTask, ParseError> {
    parse_task_at(raw, Local::now())
}

pub fn parse_task_at(raw: &str, now: DateTime<Local>) -> Result<ParsedTask, ParseError> {
    let pairs = TaskParser::parse(Rule::input, raw).map_err(Box::new)?;
    let mut out = ParsedTask::default();
    let mut title = String::new();
    let (mut date, mut clock) = (None, None);

    for p in pairs.flatten() {
        let text = p.as_str();
        match p.as_rule() {
            Rule::priority_tag => out.priority = Some(match &text[1..] {
                "1" => core::Priority::P1, "2" => core::Priority::P2,
                "3" => core::Priority::P3, _ => core::Priority::P4,
            }),
            Rule::priority_word => out.priority = Some(match text.to_lowercase().as_str() {
                "срочно" | "критично" => core::Priority::P1,
                "высокий приоритет" => core::Priority::P2,
                "средний приоритет" => core::Priority::P3,
                _ => core::Priority::P4,
            }),
            Rule::tag => out.tags.push(text.trim_start_matches('#').to_lowercase()),
            Rule::project => out.project = Some(extract_project_name(text)),
            Rule::repeat_daily => out.recurrence = Some(core::Recurrence::Daily),
            Rule::repeat_wkdays => out.recurrence = Some(core::Recurrence::Weekdays),
            Rule::repeat_weekly => out.recurrence = Some(core::Recurrence::Weekly {
                days: weekdays_plural(text),
            }),
            Rule::repeat_custom => out.recurrence = Some(core::Recurrence::Custom {
                every_days: digits(text).unwrap_or(2).max(2) as u16,
            }),
            Rule::estimate => out.estimate_min = estimate_minutes(text),
            Rule::rel_days => date = Some(match text.to_lowercase().as_str() {
                "завтра" => now.date_naive() + Duration::days(1),
                "послезавтра" => now.date_naive() + Duration::days(2),
                _ => now.date_naive(),
            }),
            Rule::in_n => { let (d, exact) = shift_now(now, text); date = Some(d.date_naive()); if exact { clock = Some((d.hour(), d.minute())); } }
            Rule::weekday_at => date = Some(next_weekday(now, weekday_single(text))),
            Rule::clock => clock = parse_clock(text),
            Rule::date_dm => date = parse_dm(now, text),
            Rule::word => title.push_str(text),
            _ => {}
        }
    }
    out.title = title.split_whitespace().collect::<Vec<_>>().join(" ");
    if let Some(d) = date {
        let (h, m) = clock.unwrap_or((9, 0));
        out.due_at = d.and_hms_opt(h, m, 0)
            .and_then(|na| now.timezone().from_local_datetime(&na).single())
            .map(|dt| dt.with_timezone(&Utc));
    }
    Ok(out)
}
// extract_project_name / weekdays_plural / shift_now / next_weekday /
// parse_clock / parse_dm / estimate_minutes / digits — чистые функции,
// покрыты табличными тестами ниже.`
          },
          {
            title: "crates/parser/tests/cases.rs \u2014 30 \u043A\u0435\u0439\u0441\u043E\u0432 + proptest + insta",
            lang: "rust",
            code: String.raw`use parser::{parse_task_at, parse_command, Command};
use chrono::{Duration, Local, TimeZone, Timelike};
use proptest::prelude::*;

fn now() -> chrono::DateTime<Local> {
    Local.with_ymd_and_hms(2025, 3, 10, 8, 0, 0).single().unwrap() // тестовый путь: unwrap допустим
}

#[test]
fn thirty_table_cases() {
    let n = now();
    let cases: Vec<(&str, &str)> = vec![
        // (вход, ожидаемое название) — сущности проверяются отдельно ниже
        ("Купить молоко завтра", "Купить молоко"),                       // 1
        ("Позвонить маме сегодня в 18:00", "Позвонить маме"),            // 2
        ("Отчёт послезавтра p1", "Отчёт"),                               // 3
        ("Встреча в пятницу в 15:00", "Встреча"),                        // 4
        ("Задача через 2 часа срочно", "Задача"),                        // 5
        ("Бэкап через 30 минут", "Бэкап"),                               // 6
        ("Релиз через 3 дня p2 #работа", "Релиз"),                       // 7
        ("Спринт через 2 недели", "Спринт"),                             // 8
        ("Йога каждый день в 08:00", "Йога"),                            // 9
        ("Стендап по будням в 09:30", "Стендап"),                        // 10
        ("Ретро каждую неделю", "Ретро"),                                // 11
        ("Йога по понедельникам и средам", "Йога"),                      // 12
        ("Полив каждые 3 дня", "Полив"),                                 // 13
        ("Гитара на 45 минут #хобби", "Гитара"),                         // 14
        ("Диплом на 2 часа высокий приоритет", "Диплом"),                // 15
        ("Код в проект Работа p3", "Код"),                               // 16
        ("Налоги в проект «Финансы» 25 марта", "Налоги"),                // 17
        ("Обед в 12:30 #еда #дом", "Обед"),                              // 18
        ("Сон не срочно p4", "Сон"),                                     // 19
        ("Фикс срочно", "Фикс"),                                         // 20
        ("Ревью средний приоритет", "Ревью"),                            // 21
        ("Пылесос по субботам", "Пылесос"),                              // 22
        ("Почта ежедневно на 15 минут", "Почта"),                        // 23
        ("Звонок через полтора часа", "Звонок"),                         // 24
        ("Тест p1 завтра в 9:00 на 1 час #qa", "Тест"),                  // 25
        ("Пробежка по вторникам и четвергам в 7:00", "Пробежка"),        // 26
        ("Счёт 1 апреля", "Счёт"),                                       // 27
        ("Черновик низкий приоритет", "Черновик"),                       // 28
        ("Дедлайн послезавтра в 23:59 p1", "Дедлайн"),                   // 29
        ("Просто задача без всего", "Просто задача без всего"),          // 30
    ];
    for (input, expected_title) in cases {
        let p = parse_task_at(input, n).expect("grammar");
        assert_eq!(p.title, expected_title, "input: {input}");
        insta::assert_yaml_snapshot!(input, p);
    }
}

#[test]
fn entities_resolution() {
    let n = now();
    let p = parse_task_at("Релиз завтра в 15:00 p1 в проект Работа #деплой на 2 часа", n).unwrap();
    assert_eq!(p.due_at.unwrap().with_timezone(&Local).hour(), 15);
    assert_eq!(p.priority, Some(core::Priority::P1));
    assert_eq!(p.project.as_deref(), Some("Работа"));
    assert_eq!(p.tags, vec!["деплой"]);
    assert_eq!(p.estimate_min, Some(120));

    let p = parse_task_at("Йога по понедельникам и средам", n).unwrap();
    assert_eq!(p.recurrence, Some(core::Recurrence::Weekly { days: vec![0, 2] }));
}

#[test]
fn commands() {
    for (s, c) in [
        ("показать на сегодня", Command::ShowToday),
        ("покажи все", Command::ShowAll),
        ("удалить выполненные", Command::DeleteDone),
        ("включить фокус", Command::FocusOn),
        ("старт помодоро", Command::PomodoroStart),
        ("следующая задача", Command::NextTask),
        ("стоп", Command::Stop),
        ("повтори", Command::Repeat),
    ] {
        assert_eq!(parse_command(s).unwrap(), c, "{s}");
    }
    assert!(parse_command("абракадабра").is_err());
}

proptest! {
    /// «через N дней» всегда даёт дату ровно на N дней вперёд.
    #[test]
    fn through_n_days(days in 1u16..365) {
        let n = now();
        let input = format!("Задача через {days} дней");
        let p = parse_task_at(&input, n).unwrap();
        let due = p.due_at.unwrap().with_timezone(&Local).date_naive();
        prop_assert_eq!(due, n.date_naive() + Duration::days(i64::from(days)));
    }

    /// Название никогда не содержит служебных маркеров.
    #[test]
    fn title_is_clean(word in "[а-яА-Яa-zA-Z ]{1,40}") {
        let input = format!("{word} завтра p2 #тест");
        let p = parse_task_at(&input, now()).unwrap();
        prop_assert!(!p.title.contains('#'));
        prop_assert!(!p.title.contains("p2"));
    }
}`
          }
        ]
      },
      {
        id: "voice",
        label: "voice \xB7 cpal + whisper",
        intro: "cpal::Stream \u043D\u0435 Send, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0437\u0430\u043F\u0438\u0441\u044C \u0436\u0438\u0432\u0451\u0442 \u0432 \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u043D\u043E\u043C \u043F\u043E\u0442\u043E\u043A\u0435-\u0430\u043A\u0442\u043E\u0440\u0435 \u0441 mpsc-\u043A\u043E\u043C\u0430\u043D\u0434\u0430\u043C\u0438. WAV \u0441\u043E\u0431\u0438\u0440\u0430\u0435\u0442\u0441\u044F hound \u0432 \u043F\u0430\u043C\u044F\u0442\u044C, whisper-rs \u043A\u0440\u0443\u0442\u0438\u0442\u0441\u044F \u0432 spawn_blocking. \u0415\u0441\u043B\u0438 \u043C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u043B\u0430\u0441\u044C \u2014 \u0444\u0440\u043E\u043D\u0442\u0435\u043D\u0434 \u043F\u043E\u043B\u0443\u0447\u0430\u0435\u0442 \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u0438 \u0432\u043A\u043B\u044E\u0447\u0430\u0435\u0442 TS-\u043E\u0441\u0442\u0440\u043E\u0432 Web Speech.",
        blocks: [
          {
            title: "crates/voice/src/lib.rs",
            lang: "rust",
            code: String.raw`use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::thread;
use thiserror::Error;
use tokio::sync::{mpsc, oneshot};

#[derive(Debug, Error)]
pub enum VoiceError {
    #[error("аудиоустройство недоступно: {0}")]
    Device(String),
    #[error("модель whisper не загружена: {0}")]
    Model(String),
    #[error("пустая запись")]
    EmptyRecording,
    #[error("io: {0}")]
    Io(#[from] std::io::Error),
}

pub enum RecorderCmd {
    Start,
    Stop(oneshot::Sender<Result<Vec<i16>, VoiceError>>),
    Shutdown,
}

/// Актор записи: владеет !Send cpal::Stream в своём потоке.
pub fn spawn_recorder() -> Result<mpsc::Sender<RecorderCmd>, VoiceError> {
    let (tx, mut rx) = mpsc::channel::<RecorderCmd>(8);
    thread::Builder::new().name("voice-recorder".into()).spawn(move || {
        let buffer: Arc<Mutex<Vec<i16>>> = Arc::new(Mutex::new(Vec::new()));
        let mut stream: Option<cpal::Stream> = None;
        while let Some(cmd) = rx.blocking_recv() {
            match cmd {
                RecorderCmd::Start => match build_stream(buffer.clone()) {
                    Ok(s) => {
                        if let Ok(mut b) = buffer.lock() { b.clear(); }
                        stream = Some(s);
                    }
                    Err(e) => tracing::warn!(error = %e, "cpal недоступен"),
                },
                RecorderCmd::Stop(reply) => {
                    stream = None; // drop останавливает запись
                    let samples = buffer.lock().map(|b| b.clone()).unwrap_or_default();
                    let _ = reply.send(if samples.is_empty() {
                        Err(VoiceError::EmptyRecording)
                    } else { Ok(samples) });
                }
                RecorderCmd::Shutdown => break,
            }
        }
    }).map_err(|e| VoiceError::Device(e.to_string()))?;
    Ok(tx)
}

fn build_stream(buf: Arc<Mutex<Vec<i16>>>) -> Result<cpal::Stream, VoiceError> {
    use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
    let host = cpal::default_host();
    let device = host.default_input_device()
        .ok_or_else(|| VoiceError::Device("нет устройства ввода".into()))?;
    let config = cpal::StreamConfig { channels: 1, sample_rate: cpal::SampleRate(16_000),
                                      buffer_size: cpal::BufferSize::Default };
    let err_fn = |e| tracing::warn!(error = %e, "cpal stream");
    let stream = device.build_input_stream(&config, move |data: &[i16], _| {
        if let Ok(mut b) = buf.lock() { b.extend_from_slice(data); }
    }, err_fn, None).map_err(|e| VoiceError::Device(e.to_string()))?;
    stream.play().map_err(|e| VoiceError::Device(e.to_string()))?;
    Ok(stream)
}

/// PCM → WAV в памяти (hound), без временных файлов.
pub fn wav_in_memory(samples: &[i16]) -> Result<Vec<u8>, VoiceError> {
    let spec = hound::WavSpec { channels: 1, sample_rate: 16_000,
                                bits_per_sample: 16, sample_format: hound::SampleFormat::Int };
    let mut cursor = std::io::Cursor::new(Vec::new());
    {
        let mut w = hound::WavWriter::new(&mut cursor, spec)
            .map_err(|e| VoiceError::Device(e.to_string()))?;
        for &s in samples {
            w.write_sample(s).map_err(|e| VoiceError::Device(e.to_string()))?;
        }
        w.finalize().map_err(|e| VoiceError::Device(e.to_string()))?;
    }
    Ok(cursor.into_inner())
}

pub struct Whisper { model_path: PathBuf, lang: String }

impl Whisper {
    /// model_path = app_data_dir/models/ggml-{tiny|base|small}-{ru|en}.bin
    pub fn load(model_path: PathBuf, lang: &str) -> Result<Self, VoiceError> {
        if !model_path.exists() {
            return Err(VoiceError::Model(format!("нет файла {}", model_path.display())));
        }
        Ok(Self { model_path, lang: lang.to_string() })
    }

    /// Тяжёлый синхронный инференс — только в spawn_blocking.
    pub async fn transcribe(&self, samples: Vec<i16>) -> Result<String, VoiceError> {
        let path = self.model_path.clone();
        let lang = self.lang.clone();
        tokio::task::spawn_blocking(move || -> Result<String, VoiceError> {
            let ctx = whisper_rs::WhisperContext::new_with_params(
                path.to_str().ok_or_else(|| VoiceError::Model("путь не UTF-8".into()))?,
                whisper_rs::WhisperContextParameters::default(),
            ).map_err(|e| VoiceError::Model(e.to_string()))?;
            let mut state = ctx.create_state().map_err(|e| VoiceError::Model(e.to_string()))?;
            let mut params = whisper_rs::FullParams::new(whisper_rs::SamplingStrategy::Greedy { best_of: 1 });
            params.set_language(Some(&lang));
            params.set_print_progress(false);
            params.set_print_realtime(false);
            let floats: Vec<f32> = samples.iter().map(|&s| f32::from(s) / 32768.0).collect();
            state.full(params, &floats).map_err(|e| VoiceError::Model(e.to_string()))?;
            let mut text = String::new();
            let n = state.full_n_segments().map_err(|e| VoiceError::Model(e.to_string()))?;
            for i in 0..n {
                if let Ok(seg) = state.full_get_segment_text(i) { text.push_str(&seg); }
            }
            Ok(text.trim().to_string())
        }).await.map_err(|e| VoiceError::Device(e.to_string()))?
    }
}

/// Пайплайн целиком: запись → WAV → whisper → pest.
pub async fn listen_and_parse(
    rec: &mpsc::Sender<RecorderCmd>,
    whisper: Option<&Whisper>,
) -> Result<Result<parser::ParsedTask, parser::Command>, VoiceError> {
    let Some(w) = whisper else { return Err(VoiceError::Model("fallback: Web Speech".into())); };
    let (tx, rx) = oneshot::channel();
    rec.send(RecorderCmd::Stop(tx)).await.map_err(|e| VoiceError::Device(e.to_string()))?;
    let samples = rx.await.map_err(|e| VoiceError::Device(e.to_string()))??;
    let _wav = wav_in_memory(&samples)?; // для отладки/логов; whisper ест f32 напрямую
    let text = w.transcribe(samples).await?;
    if let Ok(cmd) = parser::parse_command(&text) { return Ok(Right(cmd)); }
    Ok(Left(parser::parse_task(&text).map_err(|e| VoiceError::Device(e.to_string()))?))
}
use either::Either::{Left, Right};`
          }
        ]
      },
      {
        id: "productivity",
        label: "productivity",
        intro: "Pomodoro \u2014 \u0430\u043A\u0442\u043E\u0440 \u043D\u0430 tokio: interval \u0442\u0438\u043A\u0430\u0435\u0442 \u0440\u0430\u0437 \u0432 \u0441\u0435\u043A\u0443\u043D\u0434\u0443, \u043A\u043E\u043C\u0430\u043D\u0434\u044B \u043F\u0440\u0438\u0445\u043E\u0434\u044F\u0442 \u043F\u043E mpsc, \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u0443\u0445\u043E\u0434\u044F\u0442 \u0432 broadcast (Tauri emit \u2192 UI). Time tracking \u043F\u0438\u0448\u0435\u0442 \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B\u044B \u0432 time_entries; \u0441\u0443\u043C\u043C\u0430 \u2014 SQL.",
        blocks: [
          {
            title: "crates/productivity/src/pomodoro.rs",
            lang: "rust",
            code: String.raw`use std::time::Duration as StdDuration;
use tokio::sync::{broadcast, mpsc};
use tokio::time::{self, Interval};
use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Phase { Focus, ShortBreak, LongBreak }

#[derive(Debug, Clone)]
pub enum PomoCmd { Start(Option<Uuid>), Pause, Resume, Skip, Reset, Configure(Config) }

#[derive(Debug, Clone)]
pub enum PomoEvent {
    Tick { phase: Phase, remaining_secs: u32 },
    PhaseDone { phase: Phase, task_id: Option<Uuid>, minutes: u32 },
    Paused { remaining_secs: u32 },
}

#[derive(Debug, Clone, Copy)]
pub struct Config { pub focus_min: u32, pub short_min: u32, pub long_min: u32, pub cycles: u32 }

impl Default for Config {
    fn default() -> Self { Self { focus_min: 25, short_min: 5, long_min: 15, cycles: 4 } }
}

pub struct Pomodoro {
    cfg: Config,
    phase: Phase,
    cycle: u32,
    task: Option<Uuid>,
    remaining: u32,
    running: bool,
}

impl Pomodoro {
    fn phase_secs(&self) -> u32 {
        match self.phase {
            Phase::Focus => self.cfg.focus_min * 60,
            Phase::ShortBreak => self.cfg.short_min * 60,
            Phase::LongBreak => self.cfg.long_min * 60,
        }
    }

    fn advance(&mut self) -> PomoEvent {
        let done = PomoEvent::PhaseDone { phase: self.phase, task_id: self.task,
                                           minutes: self.phase_secs() / 60 };
        self.phase = match self.phase {
            Phase::Focus => {
                self.cycle += 1;
                if self.cycle % self.cfg.cycles == 0 { Phase::LongBreak } else { Phase::ShortBreak }
            }
            _ => Phase::Focus,
        };
        self.remaining = self.phase_secs();
        done
    }
}

/// Один цикл актора: select! между тиком и командами. Никаких busy-loop.
pub async fn run(mut cmds: mpsc::Receiver<PomoCmd>, events: broadcast::Sender<PomoEvent>) {
    let mut p = Pomodoro { cfg: Config::default(), phase: Phase::Focus, cycle: 0,
                           task: None, remaining: Config::default().focus_min * 60, running: false };
    let mut tick: Interval = time::interval(StdDuration::from_secs(1));
    tick.set_missed_tick_behavior(time::MissedTickBehavior::Skip);

    loop {
        tokio::select! {
            _ = tick.tick(), if p.running => {
                p.remaining = p.remaining.saturating_sub(1);
                if p.remaining == 0 {
                    let ev = p.advance();
                    let _ = events.send(ev);          // подписчик пишет focus_sessions
                }
                let _ = events.send(PomoEvent::Tick { phase: p.phase, remaining_secs: p.remaining });
            }
            cmd = cmds.recv() => match cmd {
                Some(PomoCmd::Start(task)) => { p.task = task; p.running = true; }
                Some(PomoCmd::Pause) => { p.running = false; let _ = events.send(PomoEvent::Paused { remaining_secs: p.remaining }); }
                Some(PomoCmd::Resume) => p.running = true,
                Some(PomoCmd::Skip) => { let ev = p.advance(); let _ = events.send(ev); }
                Some(PomoCmd::Reset) => { p.phase = Phase::Focus; p.remaining = p.phase_secs(); p.running = false; }
                Some(PomoCmd::Configure(c)) => { p.cfg = c; if !p.running { p.remaining = p.phase_secs(); } }
                None => break,                        // все отправители ушли — завершаемся
            },
        }
    }
}`
          },
          {
            title: "crates/storage/src/sessions.rs \u2014 \u0441\u0435\u0441\u0441\u0438\u0438 \u0438 time tracking",
            lang: "rust",
            code: String.raw`use crate::StorageError;
use sqlx::SqlitePool;
use uuid::Uuid;

pub struct SessionRepo { pool: SqlitePool }

impl SessionRepo {
    pub fn new(pool: SqlitePool) -> Self { Self { pool } }

    pub async fn record_focus(&self, task: Option<Uuid>, minutes: u32) -> Result<(), StorageError> {
        let id = Uuid::new_v4().to_string();
        let task_id = task.map(|t| t.to_string());
        sqlx::query!(
            "INSERT INTO focus_sessions (id, task_id, started_at, minutes, kind)
             VALUES (?1, ?2, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?3, 'focus')",
            id, task_id, minutes)
            .execute(&self.pool).await?;
        Ok(())
    }

    pub async fn start_entry(&self, task: Uuid) -> Result<Uuid, StorageError> {
        let id = Uuid::new_v4();
        let (id_s, task_s) = (id.to_string(), task.to_string());
        sqlx::query!(
            "INSERT INTO time_entries (id, task_id, started_at)
             VALUES (?1, ?2, strftime('%Y-%m-%dT%H:%M:%fZ','now'))", id_s, task_s)
            .execute(&self.pool).await?;
        Ok(id)
    }

    pub async fn stop_entry(&self, id: Uuid) -> Result<i64, StorageError> {
        let id_s = id.to_string();
        let row = sqlx::query!(
            "UPDATE time_entries
             SET ended_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
             WHERE id = ?1 AND ended_at IS NULL
             RETURNING CAST((julianday(ended_at) - julianday(started_at)) * 86400 AS INTEGER) AS secs",
            id_s)
            .fetch_optional(&self.pool).await?;
        Ok(row.map(|r| r.secs.unwrap_or(0)).unwrap_or(0))
    }

    /// Суммарное время по проекту — для доната в аналитике.
    pub async fn seconds_by_project(&self) -> Result<Vec<(Option<String>, i64)>, StorageError> {
        let rows = sqlx::query!(
            "SELECT t.project_id,
                    CAST(SUM((julianday(COALESCE(e.ended_at, 'now')) - julianday(e.started_at)) * 86400) AS INTEGER) AS secs
             FROM time_entries e JOIN tasks t ON t.id = e.task_id
             WHERE t.deleted_at IS NULL
             GROUP BY t.project_id ORDER BY secs DESC")
            .fetch_all(&self.pool).await?;
        Ok(rows.into_iter().map(|r| (r.project_id, r.secs.unwrap_or(0))).collect())
    }
}`
          }
        ]
      },
      {
        id: "analytics",
        label: "analytics",
        intro: "Streak \u0438 heatmap \u2014 \u0430\u0433\u0440\u0435\u0433\u0430\u0442\u044B SQL, \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F \u2014 \u0434\u0432\u0438\u0436\u043E\u043A \u043F\u0440\u0430\u0432\u0438\u043B: \u0442\u0440\u0435\u0439\u0442 Rule + \u0440\u0435\u0435\u0441\u0442\u0440, \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0432 \u0442\u0430\u0431\u043B\u0438\u0446\u0435 achievements. \u041F\u0435\u0440\u0435\u0441\u0447\u0451\u0442 \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0435\u0442\u0441\u044F \u0441\u043E\u0431\u044B\u0442\u0438\u0435\u043C \xAB\u0437\u0430\u0434\u0430\u0447\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430\xBB, \u0430 \u043D\u0435 \u0442\u0430\u0439\u043C\u0435\u0440\u043E\u043C.",
        blocks: [
          {
            title: "crates/analytics/src/lib.rs",
            lang: "rust",
            code: String.raw`use chrono::{DateTime, Duration, NaiveDate, Utc};
use sqlx::SqlitePool;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AnalyticsError {
    #[error("sqlite: {0}")]
    Db(#[from] sqlx::Error),
}

/// Streak: сколько дней подряд (включая сегодня или начиная со вчера)
/// есть хотя бы одно завершение. Один проход по убывающим датам.
pub async fn streak(pool: &SqlitePool) -> Result<u32, AnalyticsError> {
    let rows = sqlx::query!(
        "SELECT DISTINCT date(completed_at) AS day FROM tasks
         WHERE status = 'done' AND deleted_at IS NULL AND completed_at IS NOT NULL
         ORDER BY day DESC LIMIT 400")
        .fetch_all(pool).await?;
    let days: Vec<NaiveDate> = rows.iter()
        .filter_map(|r| r.day.as_deref())
        .filter_map(|d| NaiveDate::parse_from_str(d, "%Y-%m-%d").ok())
        .collect();
    let today = Utc::now().date_naive();
    let mut cursor = match days.first() {
        Some(d) if *d == today => today,
        Some(d) if *d == today - Duration::days(1) => today - Duration::days(1),
        _ => return Ok(0),
    };
    let mut streak = 0;
    for d in days {
        if d == cursor { streak += 1; cursor -= Duration::days(1); }
        else if d < cursor { break; }
    }
    Ok(streak)
}

#[derive(Debug, serde::Serialize)]
pub struct DayStat { pub day: NaiveDate, pub done: i64, pub focus_min: i64 }

pub async fn heatmap(pool: &SqlitePool, days: i64) -> Result<Vec<DayStat>, AnalyticsError> {
    let rows = sqlx::query!(
        "SELECT date(t.completed_at) AS day, COUNT(*) AS done,
                COALESCE((SELECT SUM(minutes) FROM focus_sessions s
                          WHERE date(s.started_at) = date(t.completed_at)
                            AND s.kind = 'focus'), 0) AS focus_min
         FROM tasks t
         WHERE t.status = 'done' AND t.deleted_at IS NULL
           AND t.completed_at >= date('now', ?1)
         GROUP BY day ORDER BY day", format!("-{days} days"))
        .fetch_all(pool).await?;
    Ok(rows.iter().filter_map(|r| Some(DayStat {
        day: NaiveDate::parse_from_str(r.day.as_deref()?, "%Y-%m-%d").ok()?,
        done: r.done, focus_min: r.focus_min,
    })).collect())
}

/// Движок достижений: правила — данные, не if-ы в коде UI.
pub struct Stats {
    pub done_total: i64, pub streak: u32, pub focus_sessions: i64,
    pub early_bird: i64, pub max_day: i64,
}

pub struct Rule { pub id: &'static str, pub title: &'static str,
                  pub goal: i64, pub value: fn(&Stats) -> i64 }

pub const RULES: &[Rule] = &[
    Rule { id: "first",    title: "Первый шаг",       goal: 1,   value: |s| s.done_total },
    Rule { id: "ten",      title: "Разгон",           goal: 10,  value: |s| s.done_total },
    Rule { id: "fifty",    title: "Полсотни",         goal: 50,  value: |s| s.done_total },
    Rule { id: "streak3",  title: "Три дня подряд",   goal: 3,   value: |s| s.streak as i64 },
    Rule { id: "streak7",  title: "Неделя огня",      goal: 7,   value: |s| s.streak as i64 },
    Rule { id: "streak30", title: "Месяц дисциплины", goal: 30,  value: |s| s.streak as i64 },
    Rule { id: "focus10",  title: "Глубокая работа",  goal: 10,  value: |s| s.focus_sessions },
    Rule { id: "early",    title: "Жаворонок",        goal: 5,   value: |s| s.early_bird },
    Rule { id: "marathon", title: "Марафонский день", goal: 8,   value: |s| s.max_day },
];

/// Возвращает только что открытые достижения (идемпотентно).
pub async fn evaluate(pool: &SqlitePool, stats: &Stats) -> Result<Vec<&'static str>, AnalyticsError> {
    let mut unlocked = Vec::new();
    for rule in RULES {
        if (rule.value)(stats) >= rule.goal {
            let n = sqlx::query!(
                "INSERT INTO achievements (id, unlocked_at)
                 VALUES (?1, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
                 ON CONFLICT(id) DO NOTHING", rule.id)
                .execute(pool).await?.rows_affected();
            if n > 0 { unlocked.push(rule.title); }
        }
    }
    Ok(unlocked)
}`
          }
        ]
      },
      {
        id: "tauri",
        label: "Tauri 2 \xB7 \u043A\u043E\u043D\u0444\u0438\u0433",
        intro: "Capabilities \u043C\u0438\u043D\u0438\u043C\u0430\u043B\u044C\u043D\u044B: \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F \u0438 fs \u0441\u0442\u0440\u043E\u0433\u043E \u0432 app_data_dir. Whisper-\u043C\u043E\u0434\u0435\u043B\u0438 \u043A\u043B\u0430\u0434\u0443\u0442\u0441\u044F \u0432 bundle.resources \u0438 \u043A\u043E\u043F\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u0432 app_data_dir/models \u043F\u0440\u0438 \u043F\u0435\u0440\u0432\u043E\u043C \u0437\u0430\u043F\u0443\u0441\u043A\u0435. \u041B\u043E\u0433\u0438 \u2014 tracing-appender \u0432 \u0444\u0430\u0439\u043B, \u0431\u044D\u043A\u0430\u043F\u044B \u2014 VACUUM INTO \u043F\u043E \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044E.",
        blocks: [
          {
            title: "src-tauri/tauri.conf.json",
            lang: "json",
            code: String.raw`{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Фокус",
  "version": "0.9.2",
  "identifier": "dev.fokus.todo",
  "build": {
    "beforeDevCommand": "dx serve --platform desktop",
    "beforeBuildCommand": "dx build --release",
    "frontendDist": "../crates/app/dist"
  },
  "app": {
    "windows": [{
      "title": "Фокус — локальный Todo",
      "width": 1280, "height": 820, "minWidth": 900, "minHeight": 600,
      "decorations": true, "resizable": true
    }],
    "security": { "csp": "default-src 'self'; style-src 'self' 'unsafe-inline'" }
  },
  "bundle": {
    "active": true,
    "targets": ["deb", "rpm", "msi", "dmg", "app"],
    "resources": [
      "resources/models/ggml-tiny-ru.bin",
      "resources/models/ggml-base-ru.bin",
      "resources/models/ggml-small-ru.bin",
      "resources/models/ggml-base-en.bin",
      "resources/islands.js"
    ],
    "icon": ["icons/icon.png", "icons/icon.ico", "icons/icon.icns"]
  },
  "plugins": {}
}`
          },
          {
            title: "src-tauri/capabilities/default.json",
            lang: "json",
            code: String.raw`{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Минимальные права: уведомления + fs только в app_data_dir",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "notification:default",
    "notification:allow-notify",
    "notification:allow-show",
    {
      "identifier": "fs:scope",
      "allow": [
        { "path": "$APPDATA" },
        { "path": "$APPDATA/**" }
      ]
    },
    "fs:allow-read-file",
    "fs:allow-write-file"
  ]
}`
          },
          {
            title: "src-tauri/src/main.rs \u2014 \u0441\u0431\u043E\u0440\u043A\u0430 \u0430\u0434\u0430\u043F\u0442\u0435\u0440\u043E\u0432",
            lang: "rust",
            code: String.raw`#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use anyhow::Context;
use tauri::Manager;
use tracing_subscriber::{fmt, layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let data_dir = app.path().app_data_dir().context("app_data_dir")?;
            std::fs::create_dir_all(&data_dir)?;

            // Логи: неблокирующий файл в app_data_dir/logs
            let file_appender = tracing_appender::rolling::daily(data_dir.join("logs"), "fokus.log");
            let (writer, guard) = tracing_appender::non_blocking(file_appender);
            app.manage(guard);
            tracing_subscriber::registry()
                .with(EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")))
                .with(fmt::layer().with_writer(writer).with_ansi(false))
                .init();

            // Модели: resources read-only → копия в app_data_dir/models
            let models_dst = data_dir.join("models");
            std::fs::create_dir_all(&models_dst)?;
            let res_dir = app.path().resource_dir().context("resource_dir")?;
            for entry in std::fs::read_dir(res_dir.join("resources/models"))? {
                let src = entry?.path();
                if let Some(name) = src.file_name() {
                    let dst = models_dst.join(name);
                    if !dst.exists() { std::fs::copy(&src, &dst)?; }
                }
            }

            // Хранилище + акторы
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = bootstrap(handle, data_dir).await {
                    tracing::error!(error = %e, "bootstrap");
                }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::create_task, commands::update_task, commands::toggle_task,
            commands::delete_tasks, commands::search, commands::parse_input,
            commands::voice_start, commands::voice_stop,
            commands::pomo_cmd, commands::track_toggle,
            commands::stats, commands::export_data, commands::import_file,
        ])
        .run(tauri::generate_context!())
        .context("tauri run")?;
    Ok(())
}

async fn bootstrap(app: tauri::AppHandle, dir: std::path::PathBuf) -> anyhow::Result<()> {
    let pool = storage::connect(&dir.join("todo.db")).await?;
    let repo = std::sync::Arc::new(storage::tasks::TaskRepo::new(pool.clone()));
    app.manage(repo.clone());

    // Напоминания: tokio::time + нативные уведомления
    reminders::spawn(pool.clone(), app.clone());

    // Автобэкап: VACUUM INTO каждые N часов, ротация последних 7
    backups::spawn(repo, dir.join("backups"), app);
    Ok(())
}`
          }
        ]
      },
      {
        id: "ui",
        label: "UI \xB7 Dioxus + \u043E\u0441\u0442\u0440\u043E\u0432\u0430",
        intro: "UI \u0446\u0435\u043B\u0438\u043A\u043E\u043C \u043D\u0430 Dioxus (Rust \u2192 WASM). \u0420\u043E\u0432\u043D\u043E \u0434\u0432\u0430 TS-\u043E\u0441\u0442\u0440\u043E\u0432\u0430: Kanban Drag&Drop \u043D\u0430 dnd-kit \u0438 Web Speech fallback. \u041E\u0441\u0442\u0440\u043E\u0432\u0430 \u043E\u0431\u0449\u0430\u044E\u0442\u0441\u044F \u0441 \u044F\u0434\u0440\u043E\u043C \u0442\u043E\u043B\u044C\u043A\u043E \u0447\u0435\u0440\u0435\u0437 invoke \u2014 \u043D\u0438\u043A\u0430\u043A\u0438\u0445 \u043F\u0440\u044F\u043C\u044B\u0445 \u043C\u0443\u0442\u0430\u0446\u0438\u0439 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F.",
        blocks: [
          {
            title: "crates/app/src \u2014 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u043E\u0432",
            lang: "text",
            code: String.raw`app/src/
├── main.rs                 # dioxus::launch(App)
├── app.rs                  # роутер разделов, глобальные хоткеи
├── state.rs                # Signal<AppState>, эффекты-подписки на события Tauri
├── bridge.rs               # типизированные обёртки invoke() -> Result<T, String>
└── components/
    ├── sidebar.rs          # навигация, проекты (прогресс из SQL), streak
    ├── quick_add.rs        # ввод → parse_input → чипы сущностей → create_task
    ├── task_list.rs        # группы дат, drag через ondragstart/web-sys
    ├── kanban_host.rs      # <div id="kanban-island"> + eval islands.js
    ├── calendar.rs         # месячная сетка, drop = update_task(due)
    ├── timeline.rs         # 14-дневный гант
    ├── task_drawer.rs      # редактор: рекурсивные подзадачи, теги, повтор
    ├── command_palette.rs  # fuzzy-matcher (SkimMatcherV2) в WASM
    ├── voice_modal.rs      # пайплайн-статусы; fallback → speech-остров
    ├── pomodoro.rs         # подписка на PomoEvent через listen()
    ├── analytics.rs        # heatmap/бары/донат — SVG из агрегатов
    └── settings.rs         # модель whisper, акценты, бэкапы

TS-острова (собираются esbuild в один islands.js, кладётся в resources):
islands/kanban/index.tsx    # dnd-kit: DndContext, useSortable, анимации
islands/speech/index.ts     # webkitSpeechRecognition, lang ru-RU`
          },
          {
            title: "islands/kanban/index.tsx \u2014 \u0433\u0440\u0430\u043D\u0438\u0446\u0430 \u043E\u0441\u0442\u0440\u043E\u0432\u0430",
            lang: "tsx",
            code: String.raw`// Единственная ответственность острова — жест и анимация drag&drop.
// Данные и мутации — только через Tauri invoke в Rust-ядро.
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { createRoot } from "react-dom/client";

declare global {
  interface Window {
    __TAURI__: { core: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    onKanbanData: (cols: KanbanData) => void;
  }
}

type Status = "todo" | "progress" | "review" | "done";
interface Card { id: string; title: string; priority: 1 | 2 | 3 | 4 }
type KanbanData = Record<Status, Card[]>;

function SortableCard({ card }: { card: Card }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({ id: card.id });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners}
         style={{ transform: transform ? "translate3d(" + transform.x + "px," + transform.y + "px,0)" : undefined,
                  opacity: isDragging ? 0.4 : 1 }}
         className="k-card">
      {card.title}
    </div>
  );
}

function Board({ data }: { data: KanbanData }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  return (
    <DndContext sensors={sensors}
      onDragEnd={async ({ active, over }) => {
        if (!over) return;
        // Ядро само проверит переход статуса и создаст повтор, если задача done+recurrence
        await window.__TAURI__.core.invoke("move_task", {
          taskId: String(active.id), toStatus: String(over.id),
        });
        // Rust после мутации эмитит событие kanban:data — остров лишь перерисует
      }}>
      {(Object.keys(data) as Status[]).map((s) => (
        <SortableContext key={s} id={s} items={data[s].map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="k-col" data-status={s}>
            {data[s].map((c) => <SortableCard key={c.id} card={c} />)}
          </div>
        </SortableContext>
      ))}
      <DragOverlay />
    </DndContext>
  );
}

const root = createRoot(document.getElementById("kanban-island") as HTMLElement);
window.onKanbanData = (data) => root.render(<Board data={data} />);`
          },
          {
            title: "islands/speech/index.ts \u2014 Web Speech fallback",
            lang: "tsx",
            code: String.raw`// Активируется только когда Rust вернул VoiceError::Model (whisper не завёлся).
// UI при этом показывает предупреждение «fallback: Web Speech API».
declare global {
  interface Window {
    __TAURI__: { core: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    startWebSpeechFallback: (lang: string) => void;
  }
}

window.startWebSpeechFallback = (lang: string) => {
  const w = window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition };
  const SR = w.webkitSpeechRecognition;
  if (!SR) {
    void window.__TAURI__.core.invoke("voice_unavailable");
    return;
  }
  const rec = new SR();
  rec.lang = lang === "ru" ? "ru-RU" : "en-US";
  rec.interimResults = false;
  rec.onresult = (e: SpeechRecognitionEvent) => {
    const text = e.results[0][0].transcript;
    // Тот же pest-парсер на стороне Rust — единая семантика обоих путей
    void window.__TAURI__.core.invoke("voice_transcript", { text });
  };
  rec.onerror = () => void window.__TAURI__.core.invoke("voice_unavailable");
  rec.start();
};`
          },
          {
            title: "crates/app/src/components/quick_add.rs \u2014 Dioxus-\u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442",
            lang: "rust",
            code: String.raw`use dioxus::prelude::*;
use crate::bridge;

#[component]
pub fn QuickAdd() -> Element {
    let mut text = use_signal(String::new);
    let mut preview = use_signal(|| None::<parser::ParsedTask>);

    let on_input = move |e: Event<FormData>| {
        let value = e.value();
        // Парсер живёт в WASM вместе с UI — нулевой IPC на каждое нажатие
        preview.set(parser::parse_task(&value).ok());
        text.set(value);
    };

    let submit = move |_| async move {
        let value = text();
        if value.trim().is_empty() { return; }
        match parser::parse_command(&value) {
            Ok(cmd) => { let _ = bridge::run_command(cmd).await; }
            Err(_) => {
                if let Some(p) = preview() {
                    match bridge::create_task(p).await {
                        Ok(_) => { text.set(String::new()); preview.set(None); }
                        Err(e) => tracing::warn!(error = %e, "create_task"),
                    }
                }
            }
        }
    };

    rsx! {
        div { class: "quick-add",
            input { value: "{text}", oninput: on_input,
                    placeholder: "Позвонить в банк завтра в 15:00 p1 #дела" }
            if let Some(p) = preview() {
                div { class: "chips",
                    if let Some(d) = p.due_at { span { class: "chip date", "{d.format(\"%d.%m %H:%M\")}" } }
                    if let Some(pr) = p.priority { span { class: "chip prio", "{pr:?}" } }
                    for t in p.tags.iter() { span { class: "chip tag", "#{t}" } }
                }
            }
            button { onclick: submit, "Добавить" }
        }
    }
}`
          }
        ]
      },
      {
        id: "build",
        label: "\u0421\u0431\u043E\u0440\u043A\u0430 \u0438 \u0437\u0430\u043F\u0443\u0441\u043A",
        intro: "\u0412\u0441\u0451 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E: \u0411\u0414, \u043B\u043E\u0433\u0438, \u0431\u044D\u043A\u0430\u043F\u044B \u0438 \u043C\u043E\u0434\u0435\u043B\u0438 \u2014 \u0432 app_data_dir. \u0421\u0435\u0442\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044E \u043D\u0435 \u043D\u0443\u0436\u043D\u0430 \u043D\u0438 \u0432 \u0440\u0430\u043D\u0442\u0430\u0439\u043C\u0435, \u043D\u0438 \u043F\u0440\u0438 \u0441\u0431\u043E\u0440\u043A\u0435 (crates \u0432\u0435\u043D\u0434\u043E\u0440\u044F\u0442\u0441\u044F \u0438\u043B\u0438 \u043A\u0435\u0448\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u0437\u0430\u0440\u0430\u043D\u0435\u0435).",
        blocks: [
          {
            title: "\u041F\u0435\u0440\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A \u0438 \u0441\u0431\u043E\u0440\u043A\u0430",
            lang: "bash",
            code: String.raw`# Инструменты (один раз)
rustup target add wasm32-unknown-unknown
cargo install tauri-cli --version "^2" dioxus-cli sqlx-cli

# Whisper-модели: скачать вручную и положить ДО сборки (bundle.resources)
# ggml-tiny-ru.bin  (~75 МБ)   ggml-base-ru.bin (~142 МБ)
# ggml-small-ru.bin (~466 МБ)  ggml-base-en.bin (~142 МБ)
mkdir -p src-tauri/resources/models
cp ~/Downloads/ggml-*.bin src-tauri/resources/models/

# Compile-time checked queries: офлайн-кэш схемы
cargo sqlx database create --database-url sqlite://dev.db
cargo sqlx migrate run --source migrations --database-url sqlite://dev.db
cargo sqlx prepare --workspace --database-url sqlite://dev.db

# TS-острова (dnd-kit + Web Speech) → один файл в resources
cd islands && npm ci && npm run build   # esbuild → src-tauri/resources/islands.js

# Разработка и релиз
cargo tauri dev
SQLX_OFFLINE=true cargo tauri build     # .msi / .deb / .dmg в target/release/bundle`
          },
          {
            title: "\u0422\u0435\u0441\u0442\u044B \u0438 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u043E",
            lang: "bash",
            code: String.raw`cargo test --workspace                 # 30 табличных кейсов + proptest + insta
cargo insta review                     # ревью снапшотов парсера
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --check

# Полезные фильтры
cargo test -p parser through_n_days    # только proptest дат
cargo test -p storage -- --nocapture   # репозитории на временной БД`
          },
          {
            title: "\u0413\u0434\u0435 \u0447\u0442\u043E \u043B\u0435\u0436\u0438\u0442 (app_data_dir)",
            lang: "text",
            code: String.raw`Windows   %APPDATA%\dev.fokus.todo\
Linux     ~/.local/share/dev.fokus.todo/
macOS     ~/Library/Application Support/dev.fokus.todo/

├── todo.db                  # SQLite (WAL), FTS5 внутри
├── todo.db-wal / -shm       # журналы WAL
├── logs/
│   └── fokus.log.2025-03-14 # tracing-appender, ротация по дням
├── backups/
│   └── todo-20250314-0300.db  # VACUUM INTO, каждые N часов, храним 7
└── models/
    ├── ggml-base-ru.bin     # скопированы из bundle.resources при 1-м запуске
    └── ggml-tiny-ru.bin

Что НЕ делает приложение:
✗ сеть, серверы, синхронизация, аккаунты, JWT/OAuth
✗ shared-списки, комментарии, назначения
✗ PWA, Service Worker, IndexedDB, Web Push
✗ мобильные таргеты (tauri android/ios не подключены)
✗ облачный STT — только локальный whisper-rs`
          }
        ]
      }
    ];
  }
});

// src/views/ArchitectureView.tsx
function highlight(code, lang) {
  const rules = { rust: RUST, sql: SQL, json: JSON_R, toml: TOML, pest: PEST, tsx: TSX, bash: BASH, text: [] }[lang];
  if (!rules.length) return esc(code);
  const combined = new RegExp(rules.map(([p]) => `(${p})`).join("|"), "gm");
  let out = "", last = 0;
  for (const m of code.matchAll(combined)) {
    const idx = m.index ?? 0;
    out += esc(code.slice(last, idx));
    const gi = m.slice(1).findIndex((g2) => g2 !== void 0);
    const cls = gi >= 0 ? rules[gi][1] : "";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = idx + m[0].length;
  }
  out += esc(code.slice(last));
  return out;
}
function Block({ block }) {
  const [copied, setCopied] = (0, import_react22.useState)(false);
  const html = (0, import_react22.useMemo)(() => highlight(block.code, block.lang), [block]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = block.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "card overflow-hidden anim-rise", children: [
    /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "flex items-center gap-2 border-b px-4 py-2.5", style: { borderColor: "var(--line)", background: "var(--bg-3)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("span", { className: "flex gap-1.5", children: [
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "h-2.5 w-2.5 rounded-full", style: { background: "var(--p1)", opacity: 0.8 } }),
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "h-2.5 w-2.5 rounded-full", style: { background: "var(--p2)", opacity: 0.8 } }),
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "h-2.5 w-2.5 rounded-full", style: { background: "var(--ok)", opacity: 0.8 } })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "ml-1 truncate font-mono text-[12.5px]", style: { color: "var(--muted)" }, children: block.title }),
      /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: "chip ml-auto flex-none", style: { background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }, children: block.lang }),
      /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("button", { className: "icon-btn !h-7 !w-7 flex-none", onClick: copy, title: "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C", children: copied ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.Check, { size: 13, style: { color: "var(--ok)" } }) : /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.Copy, { size: 13 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("pre", { className: "code-scroll max-h-[520px] overflow-auto rounded-xl px-4 py-3.5", style: { background: "var(--glass-bg-strong)" }, dangerouslySetInnerHTML: { __html: html } })
  ] });
}
function ArchitectureView() {
  const { api } = useStore();
  const [tabId, setTabId] = (0, import_react22.useState)(ARCH_TABS[0].id);
  const tab = ARCH_TABS.find((t) => t.id === tabId) ?? ARCH_TABS[0];
  const facts = [
    { icon: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.Boxes, { size: 13 }), text: "7 \u043A\u0440\u0435\u0439\u0442\u043E\u0432 \xB7 SOLID" },
    { icon: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.Database, { size: 13 }), text: "SQLite + FTS5 + recursive CTE" },
    { icon: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.FlaskConical, { size: 13 }), text: "\u0442\u0435\u0441\u0442\u044B: \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A" },
    { icon: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.ShieldCheck, { size: 13 }), text: "\u043D\u0435 \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043E \u043A\u043E\u043C\u043F\u0438\u043B\u044F\u0442\u043E\u0440\u043E\u043C" },
    { icon: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.WifiOff, { size: 13 }), text: "0 \u0441\u0435\u0442\u0435\u0432\u044B\u0445 \u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u0435\u0439" }
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "pb-10", children: [
    /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "card relative mb-4 overflow-hidden p-5 anim-rise", children: [
      /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("div", { className: "pointer-events-none absolute inset-0", style: { background: "linear-gradient(115deg, color-mix(in srgb, var(--accent) 12%, transparent), transparent 45%, color-mix(in srgb, var(--info) 10%, transparent))" } }),
      /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "relative flex flex-wrap items-center gap-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("div", { className: "font-display text-[17px] font-bold", children: "\u0426\u0435\u043B\u0435\u0432\u0430\u044F \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430 (\u043F\u043B\u0430\u043D): Rust + Tauri 2 + Dioxus" }),
          /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: "mt-1.5 max-w-[640px] text-[13.5px] leading-relaxed", style: { color: "var(--muted)" }, children: "\u042D\u0442\u043E \u043F\u0440\u043E\u0435\u043A\u0442 \u0431\u0443\u0434\u0443\u0449\u0435\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 \u043D\u0430 Rust, \u0430 \u043D\u0435 \u043A\u043E\u0434 \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0449\u0435\u0433\u043E \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F. \u041A\u043E\u0434 \u043D\u0438\u0436\u0435 \u043D\u0435 \u043A\u043E\u043C\u043F\u0438\u043B\u0438\u0440\u043E\u0432\u0430\u043B\u0441\u044F \u0438 \u043D\u0435 \u0442\u0435\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u043B\u0441\u044F. \u0417\u0434\u0435\u0441\u044C: \u0434\u043E\u043C\u0435\u043D, sqlx-\u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0438, pest-\u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430, \u0433\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u043F\u0430\u0439\u043F\u043B\u0430\u0439\u043D, pomodoro-\u0430\u043A\u0442\u043E\u0440, \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430, \u043A\u043E\u043D\u0444\u0438\u0433 Tauri \u0438 \u0433\u0440\u0430\u043D\u0438\u0446\u044B TS-\u043E\u0441\u0442\u0440\u043E\u0432\u043E\u0432." }),
          /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("div", { className: "mt-3 flex flex-wrap gap-1.5", children: facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("span", { className: "chip", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: [
            f.icon,
            f.text
          ] }, f.text)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("button", { className: "btn btn-accent", onClick: () => {
          download("fokus-architecture.md", architectureMarkdown(), "text/markdown");
          api.toast("\u0410\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430 \u0432 .md", "ok");
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react18.FileDown, { size: 14 }),
          "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u0432\u0441\u0451 (.md)"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("div", { className: "mb-4 flex gap-1.5 overflow-x-auto pb-1", children: ARCH_TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
      "button",
      {
        className: "flex-none rounded-lg border px-3 py-1.5 text-[13.5px] font-semibold transition-all",
        style: tabId === t.id ? { background: "var(--accent)", color: "var(--accent-ink)", borderColor: "var(--accent)" } : { background: "var(--glass-bg-soft)", color: "var(--muted)", borderColor: "var(--glass-border)" },
        onClick: () => setTabId(t.id),
        children: t.label
      },
      t.id
    )) }),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: "mb-4 max-w-[820px] text-[14px] leading-relaxed anim-fade", style: { color: "var(--muted)" }, children: tab.intro }, tab.id + "-intro"),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("div", { className: "space-y-4", children: tab.blocks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(Block, { block: b }, b.title)) }, tab.id)
  ] });
}
var import_react22, import_lucide_react18, import_jsx_runtime22, esc, RUST, SQL, JSON_R, TOML, PEST, TSX, BASH;
var init_ArchitectureView = __esm({
  "src/views/ArchitectureView.tsx"() {
    "use strict";
    import_react22 = require("react");
    import_lucide_react18 = require("lucide-react");
    init_content();
    init_io();
    init_store();
    import_jsx_runtime22 = require("react/jsx-runtime");
    esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    RUST = [
      ["\\/\\/[^\\n]*", "tok-com"],
      ['"(?:[^"\\\\\\n]|\\\\.)*"', "tok-str"],
      ["#\\[[^\\]]*\\]", "tok-mac"],
      ["\\b[a-z_][a-z0-9_]*!", "tok-mac"],
      ["'[a-z_]+\\b", "tok-num"],
      ["\\b(?:fn|let|mut|pub|use|struct|enum|impl|trait|match|if|else|loop|while|for|in|return|async|await|move|self|where|const|static|type|mod|crate|as|break|continue|ref|dyn|unsafe)\\b", "tok-kw"],
      ["\\b[A-Z][A-Za-z0-9_]*\\b", "tok-type"],
      ["\\b\\d[\\d_]*(?:\\.\\d+)?\\b", "tok-num"]
    ];
    SQL = [
      ["--[^\\n]*", "tok-com"],
      ["'(?:[^'\\n]|'')*'", "tok-str"],
      ["\\b(?:CREATE|TABLE|VIRTUAL|USING|TRIGGER|AFTER|INSERT|UPDATE|DELETE|ON|OF|BEGIN|END|SELECT|FROM|WHERE|AND|OR|NOT|NULL|DEFAULT|PRIMARY|KEY|REFERENCES|FOREIGN|CHECK|BETWEEN|IN|INDEX|UNIQUE|PRAGMA|WITH|RECURSIVE|UNION|ALL|JOIN|LEFT|GROUP|BY|ORDER|LIMIT|AS|SET|VALUES|INTO|DISTINCT|CASE|WHEN|THEN|ELSE|COALESCE|CAST|SUM|COUNT|MAX|CAST|RETURNING|CONFLICT|DO|NOTHING|DESC|ASC|MATCH)\\b", "tok-kw"],
      ["\\b(?:TEXT|INTEGER|REAL|BLOB|fts5|WAL)\\b", "tok-type"],
      ["\\b\\d+\\b", "tok-num"]
    ];
    JSON_R = [
      ['"(?:[^"\\\\]|\\\\.)*"(?=\\s*:)', "tok-type"],
      ['"(?:[^"\\\\]|\\\\.)*"', "tok-str"],
      ["\\b(?:true|false|null)\\b", "tok-kw"],
      ["-?\\b\\d+(?:\\.\\d+)?\\b", "tok-num"]
    ];
    TOML = [
      ["#[^\\n]*", "tok-com"],
      ["\\[[^\\]\\n]+\\]", "tok-type"],
      ['"(?:[^"\\\\]|\\\\.)*"', "tok-str"],
      ["^[\\w-]+(?=\\s*=)", "tok-kw"],
      ["\\b\\d+(?:\\.\\d+)?\\b", "tok-num"]
    ];
    PEST = [
      ["\\/\\/[^\\n]*", "tok-com"],
      ['\\^?"(?:[^"\\\\]|\\\\.)*"', "tok-str"],
      ["\\b(?:SOI|EOI|ANY|LETTER|NUMBER|ASCII_DIGIT|WHITESPACE)\\b", "tok-kw"],
      ["^[a-z_]+(?=\\s*=)", "tok-type"],
      ["[~|*+?{}]", "tok-num"]
    ];
    TSX = [
      ["\\/\\/[^\\n]*", "tok-com"],
      ['"(?:[^"\\\\\\n]|\\\\.)*"', "tok-str"],
      ["\\b(?:import|from|export|const|let|function|return|interface|type|declare|global|new|await|async|void|if|else|as|keyof|typeof)\\b", "tok-kw"],
      ["\\b[A-Z][A-Za-z0-9_]*\\b", "tok-type"],
      ["\\b\\d+\\b", "tok-num"]
    ];
    BASH = [
      ["#[^\\n]*", "tok-com"],
      ['"(?:[^"\\\\]|\\\\.)*"', "tok-str"],
      ["\\b(?:cargo|rustup|mkdir|cp|cd|npm|SQLX_OFFLINE)\\b", "tok-kw"],
      ["--?[\\w-]+", "tok-num"]
    ];
  }
});

// src/views/NotesView.tsx
function NotesView() {
  const { state, dispatch, api } = useStore();
  const [query, setQuery] = (0, import_react23.useState)("");
  const notes = (0, import_react23.useMemo)(() => selectNotes(state, query), [state.notes, query]);
  const selectedId = state.selectedNoteId;
  const selected = (0, import_react23.useMemo)(
    () => state.notes.find((n) => n.id === selectedId && !n.deletedAt) ?? null,
    [state.notes, selectedId]
  );
  const [mode, setMode] = (0, import_react23.useState)("edit");
  const [tagInput, setTagInput] = (0, import_react23.useState)("");
  const trashed = state.notes.filter((n) => n.deletedAt);
  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "").toLowerCase();
    if (selected && t && !(selected.tags ?? []).includes(t)) {
      dispatch({ type: "note/update", id: selected.id, patch: { tags: [...selected.tags ?? [], t] } });
    }
    setTagInput("");
  };
  (0, import_react23.useEffect)(() => {
    if (selectedId && state.notes.some((n) => n.id === selectedId && !n.deletedAt)) return;
    const first = notes[0] ?? state.notes.find((n) => !n.deletedAt) ?? null;
    if (first && first.id !== selectedId) {
      dispatch({ type: "ui", patch: { selectedNoteId: first.id } });
    }
  }, [selectedId, notes, state.notes, dispatch]);
  const selectNote = (id) => dispatch({ type: "ui", patch: { selectedNoteId: id } });
  const createNote = () => {
    const n = api.addNote({ title: "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430", content: "" });
    selectNote(n.id);
    setMode("edit");
  };
  const deleteNote = (id) => {
    dispatch({ type: "note/delete", id });
    const rest = notes.filter((n) => n.id !== id);
    selectNote(rest[0]?.id ?? null);
  };
  const togglePin = (id) => dispatch({ type: "note/togglePin", id });
  const toggleCheckbox = (idx) => {
    if (!selected) return;
    let c = -1;
    const lines = selected.content.split("\n");
    const out = lines.map((line) => {
      if (/^\s*[-*+]\s+\[[ xX]\]/.test(line)) {
        c++;
        if (c === idx) {
          return /\[ \]/.test(line) ? line.replace("[ ]", "[x]") : line.replace(/\[[xX]\]/, "[ ]");
        }
      }
      return line;
    });
    dispatch({ type: "note/update", id: selected.id, patch: { content: out.join("\n") } });
  };
  const mdComponents = (0, import_react23.useMemo)(() => {
    let checkboxIdx = 0;
    return {
      h1: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("h1", { className: "mb-2 mt-4 font-display text-[22px] font-bold", children }),
      h2: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("h2", { className: "mb-1.5 mt-3 font-display text-[18px] font-bold", children }),
      h3: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("h3", { className: "mb-1 mt-3 font-display text-[16px] font-bold", children }),
      p: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("p", { className: "my-1.5", children }),
      ul: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("ul", { className: "my-1.5 ml-5 list-disc space-y-0.5", children }),
      ol: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("ol", { className: "my-1.5 ml-5 list-decimal space-y-0.5", children }),
      li: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("li", { className: "my-0.5", children }),
      blockquote: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("blockquote", { className: "my-2 border-l-2 pl-3 italic", style: { borderColor: "var(--line)", color: "var(--muted)" }, children }),
      a: ({ children, href }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("a", { href, target: "_blank", rel: "noreferrer", style: { color: "var(--accent-text)", textDecoration: "underline" }, children }),
      code: ({ className, children }) => {
        const isBlock = /language-/.test(className || "");
        if (isBlock) {
          return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("pre", { className: "my-2 overflow-x-auto rounded-lg p-3 text-[12px]", style: { background: "var(--bg-3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("code", { children }) });
        }
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("code", { className: "rounded px-1 py-0.5 font-mono text-[12.5px]", style: { background: "var(--bg-3)" }, children });
      },
      table: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "my-2 overflow-x-auto", children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("table", { className: "border-collapse text-[13px]", children }) }),
      th: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("th", { className: "border px-2 py-1 text-left font-bold", style: { borderColor: "var(--line)" }, children }),
      td: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("td", { className: "border px-2 py-1", style: { borderColor: "var(--line)" }, children }),
      input: ({ type, checked }) => {
        if (type !== "checkbox") return null;
        const idx = checkboxIdx++;
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "input",
          {
            type: "checkbox",
            checked: !!checked,
            onChange: () => toggleCheckbox(idx),
            style: { marginRight: 6, cursor: "pointer", verticalAlign: "middle" }
          }
        );
      }
    };
  }, [selected?.id, selected?.content]);
  return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "flex h-full min-h-0 gap-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("aside", { className: "glass-panel flex w-[260px] flex-none flex-col rounded-2xl p-3", children: [
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("button", { className: "btn btn-accent mb-3", onClick: createNote, children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Plus, { size: 14 }),
        "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "relative mb-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Search, { size: 13, className: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2", style: { color: "var(--faint)" } }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "input",
          {
            className: "input !h-8 !pl-8 text-[13px]",
            placeholder: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u043C\u2026",
            "aria-label": "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u043C",
            value: query,
            onChange: (e) => setQuery(e.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "min-h-0 flex-1 space-y-1 overflow-y-auto", children: [
        notes.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "py-6 text-center text-[13px]", style: { color: "var(--faint)" }, children: query ? "\u041D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E" : "\u0417\u0430\u043C\u0435\u0442\u043E\u043A \u043F\u043E\u043A\u0430 \u043D\u0435\u0442" }),
        notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
          "button",
          {
            className: "w-full rounded-lg px-3 py-2 text-left transition-colors",
            style: n.id === selectedId ? { background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--text)" } : { color: "var(--muted)" },
            onClick: () => selectNote(n.id),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "flex items-center gap-1.5", children: [
                n.pinned && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Pin, { size: 11, style: { color: "var(--accent-text)" } }),
                /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "min-w-0 flex-1 truncate text-[13.5px] font-semibold", children: n.title || "\u0411\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "truncate text-[12px] opacity-70", children: n.content.split("\n").find((l) => l.trim()) || "\u041F\u0443\u0441\u0442\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430" }),
              (n.projectId || n.context || n.tags && n.tags.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "mt-0.5 flex flex-wrap items-center gap-1 text-[10.5px]", style: { color: "var(--faint)" }, children: [
                n.projectId && /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { className: "inline-flex items-center gap-0.5", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Folder, { size: 9 }),
                  state.projects.find((p) => p.id === n.projectId)?.name ?? "\u041F\u0440\u043E\u0435\u043A\u0442"
                ] }),
                n.context && /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { className: "truncate", children: [
                  "@",
                  n.context
                ] }),
                (n.tags ?? []).slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { children: [
                  "#",
                  t
                ] }, t))
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "mt-0.5 text-[11px]", style: { color: "var(--faint)" }, children: relTime(n.updatedAt) })
            ]
          },
          n.id
        ))
      ] }),
      trashed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
        "button",
        {
          className: "btn btn-ghost mt-2 !h-7 !text-[12px]",
          onClick: () => {
            if (window.confirm(`\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043A\u043E\u0440\u0437\u0438\u043D\u0443 \u0437\u0430\u043C\u0435\u0442\u043E\u043A (${trashed.length})?`)) dispatch({ type: "note/purge" });
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Trash2, { size: 12 }),
            "\u041A\u043E\u0440\u0437\u0438\u043D\u0430 \xB7 ",
            trashed.length
          ]
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("section", { className: "glass-panel min-w-0 flex-1 rounded-2xl p-5", children: selected ? /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "flex h-full min-h-0 flex-col", children: [
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "mb-3 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.FileText, { size: 16, style: { color: "var(--accent-text)" } }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "input",
          {
            className: "min-w-0 flex-1 bg-transparent font-display text-[18px] font-bold outline-none",
            value: selected.title,
            placeholder: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
            "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
            onChange: (e) => dispatch({ type: "note/update", id: selected.id, patch: { title: e.target.value } })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "flex rounded-lg border p-[3px]", style: { borderColor: "var(--line)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
            "button",
            {
              className: "flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-semibold",
              style: mode === "edit" ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" },
              onClick: () => setMode("edit"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Pencil, { size: 11 }),
                "\u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
            "button",
            {
              className: "flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-semibold",
              style: mode === "preview" ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" },
              onClick: () => setMode("preview"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Eye, { size: 11 }),
                "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "button",
          {
            type: "button",
            className: "icon-btn",
            title: selected.pinned ? "\u041E\u0442\u043A\u0440\u0435\u043F\u0438\u0442\u044C" : "\u0417\u0430\u043A\u0440\u0435\u043F\u0438\u0442\u044C",
            "aria-label": selected.pinned ? "\u041E\u0442\u043A\u0440\u0435\u043F\u0438\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0443" : "\u0417\u0430\u043A\u0440\u0435\u043F\u0438\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0443",
            "aria-pressed": !!selected.pinned,
            onClick: () => togglePin(selected.id),
            children: selected.pinned ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.PinOff, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Pin, { size: 15 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "button",
          {
            type: "button",
            className: "icon-btn hover:!text-[var(--danger)]",
            title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0443",
            "aria-label": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0443",
            onClick: () => deleteNote(selected.id),
            children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Trash2, { size: 15 })
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "mb-3 flex flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-2", style: { background: "var(--bg-3)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { className: "label inline-flex items-center gap-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Folder, { size: 11 }),
          "\u041F\u0440\u043E\u0435\u043A\u0442"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
          "select",
          {
            className: "input !h-7 !w-auto !px-2 !text-[12px]",
            "aria-label": "\u041F\u0440\u043E\u0435\u043A\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
            value: selected.projectId ?? "",
            onChange: (e) => dispatch({ type: "note/update", id: selected.id, patch: { projectId: e.target.value || null } }),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("option", { value: "", children: "\u0411\u0435\u0437 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }),
              state.projects.filter((p) => !p.archived || p.id === selected.projectId).map((p) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("option", { value: p.id, children: p.name }, p.id))
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("span", { className: "label ml-1", children: "\u041A\u043E\u043D\u0442\u0435\u043A\u0441\u0442" }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "input",
          {
            className: "input !h-7 !w-[130px] !px-2 !text-[12px]",
            placeholder: "\u0434\u043E\u043C, \u0440\u0430\u0431\u043E\u0442\u0430\u2026",
            "aria-label": "\u041A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
            value: selected.context ?? "",
            onChange: (e) => dispatch({ type: "note/update", id: selected.id, patch: { context: e.target.value } })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { className: "label ml-1 inline-flex items-center gap-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.Tag, { size: 11 }),
          "\u0422\u0435\u0433\u0438"
        ] }),
        (selected.tags ?? []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { className: "chip", style: { background: "var(--glass-bg-soft)", color: "var(--text)" }, children: [
          "#",
          t,
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
            "button",
            {
              type: "button",
              className: "ml-0.5 opacity-60 hover:opacity-100",
              "aria-label": `\u0423\u0431\u0440\u0430\u0442\u044C \u0442\u0435\u0433 ${t}`,
              onClick: () => dispatch({ type: "note/update", id: selected.id, patch: { tags: (selected.tags ?? []).filter((x) => x !== t) } }),
              children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react19.X, { size: 9 })
            }
          )
        ] }, t)),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "input",
          {
            className: "h-6 min-w-[70px] flex-1 bg-transparent font-mono text-[12px] outline-none",
            placeholder: "+ \u0442\u0435\u0433 \u23CE",
            "aria-label": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u0433 \u043A \u0437\u0430\u043C\u0435\u0442\u043A\u0435",
            value: tagInput,
            onChange: (e) => setTagInput(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                addTag();
              }
            },
            onBlur: addTag
          }
        )
      ] }),
      mode === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
        "textarea",
        {
          className: "min-h-0 flex-1 resize-none bg-transparent font-mono text-[14px] leading-relaxed outline-none",
          placeholder: "\u041F\u0438\u0448\u0438 \u0437\u0434\u0435\u0441\u044C\u2026\n\nMarkdown:\n# \u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A\n**\u0436\u0438\u0440\u043D\u044B\u0439** *\u043A\u0443\u0440\u0441\u0438\u0432*\n- [ ] \u0447\u0435\u043A\u0431\u043E\u043A\u0441\n- \u0441\u043F\u0438\u0441\u043E\u043A\n`\u043A\u043E\u0434`",
          value: selected.content,
          onChange: (e) => dispatch({ type: "note/update", id: selected.id, patch: { content: e.target.value } })
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "min-h-0 flex-1 overflow-y-auto text-[14px] leading-relaxed", children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_react_markdown.default, { remarkPlugins: [import_remark_gfm.default], components: mdComponents, children: selected.content || "_\u041F\u0443\u0441\u0442\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430_" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "mt-2 flex items-center justify-between text-[11px]", style: { color: "var(--faint)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { children: [
          "\u0421\u043E\u0437\u0434\u0430\u043D\u0430: ",
          new Date(selected.createdAt).toLocaleString("ru-RU")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("span", { children: [
          "\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0430: ",
          relTime(selected.updatedAt)
        ] })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: "grid h-full place-items-center text-[13px]", style: { color: "var(--faint)" }, children: "\u0412\u044B\u0431\u0435\u0440\u0438 \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u0441\u043B\u0435\u0432\u0430 \u0438\u043B\u0438 \u0441\u043E\u0437\u0434\u0430\u0439 \u043D\u043E\u0432\u0443\u044E" }) })
  ] });
}
var import_react23, import_lucide_react19, import_react_markdown, import_remark_gfm, import_jsx_runtime23;
var init_NotesView = __esm({
  "src/views/NotesView.tsx"() {
    "use strict";
    import_react23 = require("react");
    import_lucide_react19 = require("lucide-react");
    import_react_markdown = __toESM(require("react-markdown"), 1);
    import_remark_gfm = __toESM(require("remark-gfm"), 1);
    init_store();
    init_date();
    import_jsx_runtime23 = require("react/jsx-runtime");
  }
});

// src/views/OverviewView.tsx
function OverviewView() {
  const { state, dispatch, api } = useStore();
  const now = Date.now();
  const today = startOfDay(now);
  const tomorrow = today + DAY;
  const data = (0, import_react24.useMemo)(() => {
    const alive = state.tasks.filter((t) => !t.deletedAt && !t.archived);
    const active = alive.filter((t) => t.status !== "done");
    const doneToday = alive.filter((t) => t.status === "done" && t.completedAt !== null && t.completedAt >= today && t.completedAt < tomorrow);
    const plannedToday = active.filter(
      (t) => t.planDate != null && t.planDate < tomorrow || t.due !== null && t.due < tomorrow
    );
    const overdue = active.filter((t) => t.due !== null && t.due < now);
    const overduePlan = active.filter((t) => t.planDate != null && t.planDate < today);
    const doneWithoutPlan = doneToday.filter((t) => t.planDate == null || t.planDate >= tomorrow);
    const plannedTomorrow = active.filter((t) => t.planDate != null && t.planDate >= tomorrow && t.planDate < tomorrow + DAY);
    const inSomeday = active.filter((t) => t.due === null && t.planDate === null);
    const withReminder = active.filter((t) => t.reminderAt != null || t.reminderMin != null);
    const estimate = plannedToday.reduce((a, t) => a + (t.estimateMin ?? 0), 0);
    const unestimated = plannedToday.filter((t) => !t.estimateMin).length;
    const doneEstimate = doneToday.reduce((a, t) => a + (t.estimateMin ?? 0), 0);
    const tomorrowEstimate = plannedTomorrow.reduce((a, t) => a + (t.estimateMin ?? 0), 0);
    const slipping = active.filter((t) => (t.rescheduleCount ?? 0) >= 2).sort((a, b) => (b.rescheduleCount ?? 0) - (a.rescheduleCount ?? 0));
    return {
      active,
      doneToday,
      plannedToday,
      overdue,
      overduePlan,
      doneWithoutPlan,
      plannedTomorrow,
      inSomeday,
      withReminder,
      estimate,
      unestimated,
      doneEstimate,
      tomorrowEstimate,
      slipping
    };
  }, [state.tasks, today, tomorrow, now]);
  const week = (0, import_react24.useMemo)(
    () => buildPeriodReport(state.tasks, state.sessions, state.projects, "week", now),
    [state.tasks, state.sessions, state.projects, now]
  );
  const dayReport = (0, import_react24.useMemo)(
    () => buildPeriodReport(state.tasks, state.sessions, state.projects, "today", now),
    [state.tasks, state.sessions, state.projects, now]
  );
  const capacity = Math.max(1, state.settings.dayCapacityMin);
  const load = data.estimate / capacity;
  const over = data.estimate > capacity;
  const capH = Math.floor(capacity / 60);
  const capM = capacity % 60;
  const plannedRatio = data.plannedToday.length ? data.doneToday.length / Math.max(1, data.plannedToday.length + data.doneToday.length) : 0;
  const nextPlanned = data.plannedToday.slice().sort((a, b) => a.priority - b.priority || (a.due ?? a.planDate ?? 0) - (b.due ?? b.planDate ?? 0)).slice(0, 5);
  const openForReview = data.plannedToday.slice().sort((a, b) => a.priority - b.priority).slice(0, 6);
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "space-y-4 pb-10", children: [
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: "card anim-rise p-5", "aria-label": "\u0423\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043F\u043B\u0430\u043D", children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mb-3 flex flex-wrap items-center gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "grid h-9 w-9 place-items-center rounded-xl", style: { background: "color-mix(in srgb, var(--p3) 14%, transparent)", color: "var(--p3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Sunrise, { size: 17 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { className: "font-display text-[15.5px] font-bold", children: "\u0423\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043F\u043B\u0430\u043D" }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: [
            new Date(now).toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" }),
            " \xB7 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E ",
            data.plannedToday.length,
            " ",
            plural(data.plannedToday.length, "\u0437\u0430\u0434\u0430\u0447\u0430", "\u0437\u0430\u0434\u0430\u0447\u0438", "\u0437\u0430\u0434\u0430\u0447")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("button", { type: "button", className: "btn btn-accent !h-9 !text-[13px]", onClick: () => api.navigate({ kind: "today" }), children: [
          "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \xAB\u0421\u0435\u0433\u043E\u0434\u043D\u044F\xBB",
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.ArrowRight, { size: 13 })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "grid gap-3 sm:grid-cols-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3.5", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CheckCircle2, { size: 12, style: { color: "var(--ok)" } }),
            "\u0421\u0434\u0435\u043B\u0430\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: "var(--ok)" }, children: data.doneToday.length }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: data.plannedToday.length ? `${Math.round(plannedRatio * 100)}% \u043E\u0442 \u043F\u043B\u0430\u043D\u0430` : "\u043F\u043B\u0430\u043D\u0430 \u043D\u0430 \u0434\u0435\u043D\u044C \u043F\u043E\u043A\u0430 \u043D\u0435\u0442" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3.5", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.AlertTriangle, { size: 12, style: { color: data.overdue.length ? "var(--danger)" : "var(--faint)" } }),
            "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: data.overdue.length ? "var(--danger)" : "var(--text)" }, children: data.overdue.length }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: data.overduePlan.length ? `\u0438\u0437 \u043D\u0438\u0445 ${data.overduePlan.length} \u043E\u0441\u0442\u0430\u043B\u0438\u0441\u044C \u0432 \u043F\u043B\u0430\u043D\u0435 \u0441\u043E \u0432\u0447\u0435\u0440\u0430` : "\u0434\u0435\u0434\u043B\u0430\u0439\u043D\u044B \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3.5", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CalendarClock, { size: 12, style: { color: "var(--p3)" } }),
            "\u0417\u0430\u0432\u0442\u0440\u0430 \u0432 \u043F\u043B\u0430\u043D\u0435"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[24px] font-bold leading-none", style: { color: "var(--p3)" }, children: data.plannedTomorrow.length }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: data.tomorrowEstimate ? `\u043E\u0446\u0435\u043D\u043A\u0430 ${fmtMin(data.tomorrowEstimate)}` : "\u043E\u0446\u0435\u043D\u043E\u043A \u043F\u043E\u043A\u0430 \u043D\u0435\u0442" })
        ] })
      ] }),
      nextPlanned.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-3.5", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "label mb-1.5", children: "\u0421 \u0447\u0435\u0433\u043E \u043D\u0430\u0447\u0430\u0442\u044C" }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "grid gap-1.5 lg:grid-cols-2", children: nextPlanned.map((t) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-center gap-2 rounded-xl px-2.5 py-2", style: { background: "var(--bg-3)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "h-2 w-2 flex-none rounded-full", style: { background: PRIORITY_META[t.priority].color } }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
            "button",
            {
              type: "button",
              className: "min-w-0 flex-1 truncate text-left text-[13.5px] font-medium hover:underline",
              title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
              onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }),
              children: t.title
            }
          ),
          t.due !== null && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "flex-none font-mono text-[11.5px]", style: { color: t.due < now ? "var(--danger)" : "var(--muted)" }, children: t.due < today ? fmtDate(t.due) : fmtTime(t.due) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
            "button",
            {
              type: "button",
              className: "icon-btn !h-7 !w-7 flex-none",
              title: "\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C",
              "aria-label": `\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C: ${t.title}`,
              onClick: () => api.toggleTask(t.id),
              children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CheckCircle2, { size: 14, style: { color: "var(--ok)" } })
            }
          )
        ] }, t.id)) }),
        data.plannedToday.length > nextPlanned.length && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("button", { type: "button", className: "btn btn-ghost mt-1.5 !h-7 !px-2 !text-[12.5px]", onClick: () => api.navigate({ kind: "today" }), children: [
          "\u0415\u0449\u0451 ",
          data.plannedToday.length - nextPlanned.length,
          " \u0432 \u043F\u043B\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"
        ] })
      ] }),
      data.plannedToday.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-3.5 rounded-xl px-3 py-2.5 text-[13px]", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: "\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB \u0438\u043B\u0438 \xAB\u041F\u043B\u0430\u043D\xBB \u0438 \u043F\u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 1\u20133 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432 \u043F\u043B\u0430\u043D \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u2014 \u044D\u0442\u043E\u0433\u043E \u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u0434\u043B\u044F \u0445\u043E\u0440\u043E\u0448\u0435\u0433\u043E \u0434\u043D\u044F." })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "grid gap-4 xl:grid-cols-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: "card anim-rise p-5", "aria-label": "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mb-3 flex items-center gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "grid h-9 w-9 place-items-center rounded-xl", style: { background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Gauge, { size: 17 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { className: "font-display text-[15.5px] font-bold", children: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: "\u0441\u0443\u043C\u043C\u0430 \u043E\u0446\u0435\u043D\u043E\u043A \u0432 \u043F\u043B\u0430\u043D\u0435 \u043F\u0440\u043E\u0442\u0438\u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "chip", style: { background: over ? "color-mix(in srgb, var(--danger) 14%, transparent)" : "color-mix(in srgb, var(--ok) 14%, transparent)", color: over ? "var(--danger)" : "var(--ok)" }, children: over ? "\u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0437" : "\u0432 \u043F\u0440\u0435\u0434\u0435\u043B\u0430\u0445 \u0434\u043D\u044F" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-end justify-between gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "font-display text-[28px] font-bold leading-none", style: { color: over ? "var(--danger)" : "var(--accent-text)" }, children: fmtMin(data.estimate) }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-1 text-[12.5px]", style: { color: "var(--muted)" }, children: [
              "\u043E\u0446\u0435\u043D\u0435\u043D\u043E \u0438\u0437 ",
              capH,
              " \u0447",
              capM ? ` ${capM} \u043C\u0438\u043D` : "",
              " \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "text-right", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "font-mono text-[16px] font-semibold", children: [
              Math.round(load * 100),
              "%"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "text-[12px]", style: { color: "var(--faint)" }, children: [
              data.plannedToday.length,
              " ",
              plural(data.plannedToday.length, "\u0437\u0430\u0434\u0430\u0447\u0430", "\u0437\u0430\u0434\u0430\u0447\u0438", "\u0437\u0430\u0434\u0430\u0447"),
              " \u0432 \u043F\u043B\u0430\u043D\u0435"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Bar, { value: Math.min(1.5, load) / 1.5, color: over ? "var(--danger)" : "var(--ok)", className: "mt-3 !h-[8px]" }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-1.5 flex justify-between font-mono text-[11px]", style: { color: "var(--faint)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: "0" }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { style: { left: "66%" }, children: [
            "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E ",
            capH,
            " \u0447"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-3 space-y-1.5 text-[13px]", style: { color: "var(--muted)" }, children: [
          over ? /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "rounded-xl px-3 py-2.5", style: { background: "color-mix(in srgb, var(--danger) 10%, transparent)", color: "var(--text)" }, children: [
            "\u041E\u0446\u0435\u043D\u043E\u043A \u043D\u0430 ",
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("b", { children: fmtMin(data.estimate - capacity) }),
            " \u0431\u043E\u043B\u044C\u0448\u0435, \u0447\u0435\u043C \u0432\u0440\u0435\u043C\u0435\u043D\u0438. \u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0438\u0442\u0435 1\u20132 \u0437\u0430\u0434\u0430\u0447\u0438 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430 \u0438\u043B\u0438 \u0441\u043E\u043A\u0440\u0430\u0442\u0438\u0442\u0435 \u043E\u0431\u044A\u0451\u043C \u2014 \u0438\u043D\u0430\u0447\u0435 \u0434\u0435\u043D\u044C \u0437\u0430\u043A\u043E\u043D\u0447\u0438\u0442\u0441\u044F \u0441 \u0447\u0443\u0432\u0441\u0442\u0432\u043E\u043C \u043D\u0435\u0434\u043E\u0434\u0435\u043B\u0430\u043D\u043D\u043E\u0433\u043E."
          ] }) : data.estimate === 0 ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "rounded-xl px-3 py-2.5", style: { background: "var(--bg-3)" }, children: "\u0423 \u0437\u0430\u0434\u0430\u0447 \u0432 \u043F\u043B\u0430\u043D\u0435 \u043D\u0435\u0442 \u043E\u0446\u0435\u043D\u043E\u043A. \u041F\u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043E\u0446\u0435\u043D\u043A\u0443 \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u2014 \u0438 \xAB\u041E\u0431\u0437\u043E\u0440\xBB \u043F\u043E\u043A\u0430\u0436\u0435\u0442, \u0432\u043B\u0435\u0437\u0430\u0435\u0442 \u043B\u0438 \u0434\u0435\u043D\u044C." }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "rounded-xl px-3 py-2.5", style: { background: "var(--bg-3)" }, children: [
            "\u0417\u0430\u043F\u0430\u0441 \u0432\u0440\u0435\u043C\u0435\u043D\u0438: ",
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("b", { style: { color: "var(--ok)" }, children: fmtMin(capacity - data.estimate) }),
            ". ",
            data.unestimated > 0 ? `\u0411\u0435\u0437 \u043E\u0446\u0435\u043D\u043A\u0438: ${data.unestimated} ${plural(data.unestimated, "\u0437\u0430\u0434\u0430\u0447\u0430", "\u0437\u0430\u0434\u0430\u0447\u0438", "\u0437\u0430\u0434\u0430\u0447")}.` : "\u0423 \u0432\u0441\u0435\u0445 \u0437\u0430\u0434\u0430\u0447 \u0432 \u043F\u043B\u0430\u043D\u0435 \u0435\u0441\u0442\u044C \u043E\u0446\u0435\u043D\u043A\u0430."
          ] }),
          over && data.unestimated > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "text-[12px]", style: { color: "var(--faint)" }, children: [
            "\u0411\u0435\u0437 \u043E\u0446\u0435\u043D\u043A\u0438: ",
            data.unestimated,
            " ",
            plural(data.unestimated, "\u0437\u0430\u0434\u0430\u0447\u0430", "\u0437\u0430\u0434\u0430\u0447\u0438", "\u0437\u0430\u0434\u0430\u0447"),
            " \u2014 \u0440\u0435\u0430\u043B\u044C\u043D\u0430\u044F \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u0431\u043E\u043B\u044C\u0448\u0435."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex flex-wrap gap-2 pt-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("button", { type: "button", className: "btn btn-outline !h-8 !text-[12.5px]", onClick: () => api.navigate({ kind: "settings" }), children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Hourglass, { size: 12 }),
              "\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F: ",
              capH,
              " \u0447",
              capM ? ` ${capM} \u043C\u0438\u043D` : ""
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("button", { type: "button", className: "btn btn-ghost !h-8 !text-[12.5px]", onClick: () => api.navigate({ kind: "upcoming" }), children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CalendarRange, { size: 12 }),
              "\u041F\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u043F\u043B\u0430\u043D"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: "card anim-rise p-5", "aria-label": "\u0412\u0435\u0447\u0435\u0440\u043D\u0438\u0439 \u0440\u0430\u0437\u0431\u043E\u0440", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mb-3 flex items-center gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "grid h-9 w-9 place-items-center rounded-xl", style: { background: "color-mix(in srgb, var(--p1) 14%, transparent)", color: "var(--p1)" }, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Moon, { size: 17 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { className: "font-display text-[15.5px] font-bold", children: "\u0412\u0435\u0447\u0435\u0440\u043D\u0438\u0439 \u0440\u0430\u0437\u0431\u043E\u0440" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: "\u0437\u0430\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u043D\u044C: \u043E\u0442\u043C\u0435\u0442\u0438\u0442\u044C \u0441\u0434\u0435\u043B\u0430\u043D\u043D\u043E\u0435 \u0438 \u0440\u0435\u0448\u0438\u0442\u044C \u0441\u0443\u0434\u044C\u0431\u0443 \u043D\u0435\u0437\u0430\u043A\u0440\u044B\u0442\u043E\u0433\u043E" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "rounded-xl p-2.5", style: { background: "color-mix(in srgb, var(--ok) 9%, var(--bg-3))" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "font-mono text-[19px] font-bold", style: { color: "var(--ok)" }, children: dayReport.done }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-[11.5px]", style: { color: "var(--muted)" }, children: "\u0441\u0434\u0435\u043B\u0430\u043D\u043E" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "rounded-xl p-2.5", style: { background: "var(--bg-3)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "font-mono text-[19px] font-bold", children: data.doneToday.length ? fmtMin(data.doneEstimate) : "0" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-[11.5px]", style: { color: "var(--muted)" }, children: "\u043E\u0446\u0435\u043D\u043A\u0430 \u0441\u0434\u0435\u043B\u0430\u043D\u043D\u043E\u0433\u043E" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "rounded-xl p-2.5", style: { background: "var(--bg-3)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "font-mono text-[19px] font-bold", children: fmtMin(dayReport.totalMin) }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-[11.5px]", style: { color: "var(--muted)" }, children: "\u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "rounded-xl p-2.5", style: { background: "var(--bg-3)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "font-mono text-[19px] font-bold", style: { color: data.doneWithoutPlan.length ? "var(--accent-text)" : void 0 }, children: data.doneWithoutPlan.length }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "text-[11.5px]", style: { color: "var(--muted)" }, children: "\u0432\u043D\u0435 \u043F\u043B\u0430\u043D\u0430" })
          ] })
        ] }),
        openForReview.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(import_jsx_runtime24.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label mb-1.5 mt-3.5", children: [
            "\u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C \u0432 \u043F\u043B\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \xB7 ",
            data.plannedToday.length
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "space-y-1", children: openForReview.map((t) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5", style: { background: "var(--bg-3)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
              "button",
              {
                type: "button",
                className: "min-w-0 flex-1 truncate text-left text-[13.5px] hover:underline",
                title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
                onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }),
                children: t.title
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", className: "icon-btn !h-7 !w-7", title: "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430", "aria-label": `\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u043F\u043B\u0430\u043D \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430: ${t.title}`, onClick: () => dispatch({ type: "task/plan", ids: [t.id], planDate: tomorrow }), children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.ArrowRight, { size: 13 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", className: "icon-btn !h-7 !w-7", title: "\u0413\u043E\u0442\u043E\u0432\u043E", "aria-label": `\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C: ${t.title}`, onClick: () => api.toggleTask(t.id), children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CheckCircle2, { size: 13, style: { color: "var(--ok)" } }) })
          ] }, t.id)) }),
          data.plannedToday.length > openForReview.length && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-1.5 text-[12px]", style: { color: "var(--faint)" }, children: [
            "\u2026\u0438 \u0435\u0449\u0451 ",
            data.plannedToday.length - openForReview.length,
            " \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u0421\u0435\u0433\u043E\u0434\u043D\u044F\xBB"
          ] }),
          data.plannedToday.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(
            "button",
            {
              type: "button",
              className: "btn btn-outline mt-2 !h-8 !text-[12.5px]",
              onClick: () => dispatch({ type: "task/plan", ids: data.plannedToday.map((t) => t.id), planDate: tomorrow }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CalendarCheck, { size: 12 }),
                "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0432\u0435\u0441\u044C \u043F\u043B\u0430\u043D \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430"
              ]
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-3.5 rounded-xl px-3 py-2.5 text-[13px]", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: data.doneToday.length > 0 ? `\u041F\u043B\u0430\u043D \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0437\u0430\u043A\u0440\u044B\u0442: ${data.doneToday.length} ${plural(data.doneToday.length, "\u0437\u0430\u0434\u0430\u0447\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430", "\u0437\u0430\u0434\u0430\u0447\u0438 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u044B", "\u0437\u0430\u0434\u0430\u0447 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E")}${data.doneWithoutPlan.length ? `, \u0438\u0437 \u043D\u0438\u0445 ${data.doneWithoutPlan.length} \u0432\u043D\u0435 \u043F\u043B\u0430\u043D\u0430` : ""}. \u0417\u0430\u0433\u043B\u044F\u043D\u0438\u0442\u0435 \u0432 \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB \u0438 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430.` : "\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u043F\u043B\u0430\u043D\u0430 \u043D\u0435\u0442 \u2014 \u0440\u0430\u0437\u0431\u043E\u0440 \u043F\u0440\u043E\u0432\u043E\u0434\u0438\u0442\u044C \u043D\u0435\u0447\u0435\u0433\u043E. \u041C\u043E\u0436\u043D\u043E \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0434\u0435\u043D\u044C." }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-3 flex flex-wrap items-center gap-2 text-[12px]", style: { color: "var(--faint)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Repeat, { size: 11 }),
            "\u041F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043B\u0438\u0441\u044C 2+ \u0440\u0430\u0437\u0430: ",
            data.slipping.length
          ] }),
          data.slipping.slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("button", { type: "button", className: "chip", style: { background: "color-mix(in srgb, var(--warn) 14%, transparent)", color: "var(--text)" }, title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443", onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }), children: [
            t.title,
            " \xD7",
            t.rescheduleCount
          ] }, t.id)),
          data.slipping.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: "\u2014 \u043C\u043E\u0436\u0435\u0442, \u0440\u0430\u0437\u0431\u0438\u0442\u044C \u043D\u0430 \u0448\u0430\u0433\u0438 \u0438\u043B\u0438 \u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0432 \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB?" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: "card anim-rise p-5", "aria-label": "\u041D\u0435\u0434\u0435\u043B\u044C\u043D\u043E\u0435 \u0440\u0435\u0432\u044C\u044E", children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mb-3 flex flex-wrap items-center gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "grid h-9 w-9 place-items-center rounded-xl", style: { background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CalendarRange, { size: 17 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { className: "font-display text-[15.5px] font-bold", children: "\u041D\u0435\u0434\u0435\u043B\u044C\u043D\u043E\u0435 \u0440\u0435\u0432\u044C\u044E" }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "text-[12.5px]", style: { color: "var(--muted)" }, children: [
            fmtDate(week.from),
            " \u2014 ",
            fmtDate(week.to),
            " \xB7 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 7 \u0434\u043D\u0435\u0439"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("button", { type: "button", className: "btn btn-ghost !h-8 !text-[12.5px]", onClick: () => api.navigate({ kind: "analytics" }), children: [
          "\u0412\u0441\u044F \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430",
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.ArrowRight, { size: 12 })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "grid grid-cols-2 gap-2.5 sm:grid-cols-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.CheckCircle2, { size: 11, style: { color: "var(--ok)" } }),
            "\u0421\u0434\u0435\u043B\u0430\u043D\u043E"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[22px] font-bold leading-none", style: { color: "var(--ok)" }, children: week.done }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0437\u0430\u0434\u0430\u0447 \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Clock, { size: 11, style: { color: "var(--p3)" } }),
            "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[22px] font-bold leading-none", style: { color: "var(--p3)" }, children: fmtMin(week.totalMin) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: [
            "\u0444\u043E\u043A\u0443\u0441 ",
            fmtMin(week.focusMin),
            " \xB7 \u0442\u0440\u0435\u043A\u0438\u043D\u0433 ",
            fmtMin(week.trackedMin)
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.AlertTriangle, { size: 11, style: { color: week.overdue ? "var(--danger)" : "var(--faint)" } }),
            "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[22px] font-bold leading-none", style: { color: week.overdue ? "var(--danger)" : "var(--text)" }, children: week.overdue }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: "\u0441\u0435\u0439\u0447\u0430\u0441 \u0437\u0430 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u043E\u043C" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "glass-soft rounded-2xl p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "label flex items-center gap-1.5", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.BellRing, { size: 11, style: { color: "var(--accent-text)" } }),
            "\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "mt-1 font-display text-[22px] font-bold leading-none", children: data.withReminder.length }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-1 text-[12px]", style: { color: "var(--muted)" }, children: [
            "\u0437\u0430\u0434\u0430\u0447 \u0441 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435\u043C \xB7 \u043A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C: ",
            data.inSomeday.length
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-3 grid gap-3 lg:grid-cols-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "label mb-1.5", children: "\u041A\u0443\u0434\u0430 \u0443\u0448\u043B\u043E \u0432\u0440\u0435\u043C\u044F \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E" }),
          week.byProject.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "rounded-xl px-3 py-2.5 text-[13px]", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: "\u0417\u0430 \u043D\u0435\u0434\u0435\u043B\u044E \u043D\u0435\u0442 \u0443\u0447\u0442\u0451\u043D\u043D\u043E\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438: \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0439\u0442\u0435 \u0442\u0430\u0439\u043C\u0435\u0440 \u043D\u0430 \u0437\u0430\u0434\u0430\u0447\u0435 \u0438\u043B\u0438 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E \u2014 \u0437\u0434\u0435\u0441\u044C \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u0440\u0430\u0437\u0431\u0438\u0432\u043A\u0430 \u043F\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u043C." }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "space-y-1.5", children: week.byProject.slice(0, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-center gap-2 text-[12.5px]", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "h-2 w-2 flex-none rounded-full", style: { background: p.color } }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "w-[120px] flex-none truncate", children: p.name }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Bar, { value: p.minutes / Math.max(1, week.byProject[0].minutes), color: p.color, className: "flex-1" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { className: "w-[64px] flex-none text-right font-mono", style: { color: "var(--muted)" }, children: fmtMin(p.minutes) })
          ] }, p.id ?? "none")) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "label mb-1.5", children: "\u0422\u043E\u043F \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u043E\u0432 \u2014 \u0447\u0442\u043E \u0441\u0442\u043E\u0438\u0442 \u0443\u043F\u0440\u043E\u0441\u0442\u0438\u0442\u044C" }),
          week.topRescheduled.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "rounded-xl px-3 py-2.5 text-[13px]", style: { background: "var(--bg-3)", color: "var(--muted)" }, children: "\u041D\u0430 \u044D\u0442\u043E\u0439 \u043D\u0435\u0434\u0435\u043B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u043D\u0435 \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043B\u0438\u0441\u044C \u2014 \u043E\u0442\u043B\u0438\u0447\u043D\u044B\u0439 \u0437\u043D\u0430\u043A. \u0414\u0435\u0440\u0436\u0438\u0442\u0435 \u0442\u043E\u0442 \u0436\u0435 \u0442\u0435\u043C\u043F." }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "space-y-1", children: week.topRescheduled.map((t) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px]", style: { background: "var(--bg-3)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.RotateCcw, { size: 12, style: { color: "var(--warn)" } }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
              "button",
              {
                type: "button",
                className: "min-w-0 flex-1 truncate text-left hover:underline",
                title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
                onClick: () => dispatch({ type: "ui", patch: { selectedTaskId: t.id } }),
                children: t.title
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { className: "chip", style: { background: "color-mix(in srgb, var(--p2) 14%, transparent)", color: "var(--p2)" }, children: [
              "\xD7",
              t.count
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(
              "button",
              {
                type: "button",
                className: "btn btn-ghost !h-7 !px-2 !text-[12px]",
                title: "\u0412\u0435\u0440\u043D\u0443\u0442\u044C \u0432 \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB \u0438 \u0443\u0431\u0440\u0430\u0442\u044C \u0441\u0440\u043E\u043A \u0441 \u043F\u043B\u0430\u043D\u0430",
                onClick: () => {
                  dispatch({ type: "task/plan", ids: [t.id], planDate: null });
                  dispatch({ type: "task/update", id: t.id, patch: { due: null } });
                  api.toast("\u0417\u0430\u0434\u0430\u0447\u0430 \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0435\u043D\u0430 \u0432 \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB", "info");
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(import_lucide_react20.Flag, { size: 11 }),
                  "\u0412 \u0431\u044D\u043A\u043B\u043E\u0433"
                ]
              }
            )
          ] }, t.id)) })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: "mt-3 text-[12px]", style: { color: "var(--faint)" }, children: [
        "\u0420\u0435\u0432\u044C\u044E \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u0432 \u0440\u0435\u0430\u043B\u044C\u043D\u043E\u043C \u0432\u0440\u0435\u043C\u0435\u043D\u0438: ",
        relTime(now),
        ". \u0414\u0435\u0434\u043B\u0430\u0439\u043D\u044B \u0438 \u043F\u043B\u0430\u043D\u044B \u2014 \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0430\u0445 \xAB\u041F\u043B\u0430\u043D\xBB \u0438 \xAB\u0421\u0435\u0433\u043E\u0434\u043D\u044F\xBB."
      ] })
    ] })
  ] });
}
var import_react24, import_lucide_react20, import_jsx_runtime24, plural;
var init_OverviewView = __esm({
  "src/views/OverviewView.tsx"() {
    "use strict";
    import_react24 = require("react");
    import_lucide_react20 = require("lucide-react");
    init_store();
    init_analytics();
    init_date();
    init_types();
    init_ui();
    import_jsx_runtime24 = require("react/jsx-runtime");
    plural = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many;
  }
});

// src/wakeWord.ts
function isHallucination(t) {
  const s = t.trim();
  if (!s || s.length < 2) return true;
  return HALLUCINATIONS.some((re) => re.test(s));
}
function stripWakeWord(text) {
  const s = text.trim();
  const mStart = WAKE_START.exec(s);
  if (mStart) return s.slice(mStart[0].length).trim();
  const mAny = WAKE_CORE.exec(s);
  if (mAny) {
    return s.slice(mAny.index + mAny[0].length).replace(/^[\s,.:;!?\-]+/, "").trim();
  }
  return s;
}
function hasWakeWord(text) {
  return WAKE_CORE.test(text.trim());
}
function resampleTo16k(input, fromRate) {
  const ratio = fromRate / 16e3;
  if (Math.abs(ratio - 3) < 0.02) {
    const out2 = new Float32Array(Math.floor(input.length / 3));
    for (let i = 0, j = 0; j < out2.length; i += 3, j++) {
      out2[j] = (input[i] + input[i + 1] + input[i + 2]) / 3;
    }
    return out2;
  }
  const outLen = Math.floor(input.length / ratio);
  const out = new Float32Array(outLen);
  for (let j = 0; j < outLen; j++) {
    const pos = j * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = input[idx] ?? 0;
    const b = input[idx + 1] ?? a;
    out[j] = a + (b - a) * frac;
  }
  return out;
}
function trimAndNormalize(buf, noiseFloor) {
  const thr = noiseFloor * 1.5;
  let start = 0, end = buf.length - 1;
  while (start < buf.length && Math.abs(buf[start]) < thr) start++;
  while (end > start && Math.abs(buf[end]) < thr) end--;
  const pad = 1600;
  const s = Math.max(0, start - pad);
  const e = Math.min(buf.length, end + pad + 1);
  const slice = buf.subarray(s, e);
  let peak = 0;
  for (let i = 0; i < slice.length; i++) {
    const v = Math.abs(slice[i]);
    if (v > peak) peak = v;
  }
  const gain = peak > 0 ? Math.min(5, 0.9 / peak) : 1;
  const out = new Float32Array(slice.length);
  for (let i = 0; i < slice.length; i++) out[i] = slice[i] * gain;
  return out;
}
function floatToInt16(f) {
  const out = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) out[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
  return out;
}
var WAKE_CORE, WAKE_START, HALLUCINATIONS, WakeWordListener;
var init_wakeWord = __esm({
  "src/wakeWord.ts"() {
    "use strict";
    init_desktop();
    WAKE_CORE = /(?:фокус|покус|вокус|фокусе|фокуса|focus)(?![\p{L}])/iu;
    WAKE_START = /^(?:[^\p{L}\p{N}]*(?:ну|привет|эй|окей|ок|слушай)[^\p{L}\p{N}]*)*[^\p{L}\p{N}]*(?:фокус|покус|вокус|фокусе|фокуса|focus)(?![\p{L}])[\s,.:;!?\-]*/iu;
    HALLUCINATIONS = [
      /^спасибо[.!?]*$/i,
      /^спасибо за (просмотр|внимание)[.!?]*$/i,
      /^продолжение следует[.!?]*$/i,
      /^субтитры.*$/i,
      /^редактор субтитров.*$/i,
      /^корректор.*$/i,
      /^\[.*\]$/,
      /^\(.*\)$/
    ];
    WakeWordListener = class {
      opts;
      ctx = null;
      stream = null;
      proc = null;
      src = null;
      running = false;
      phase = "idle";
      buf = new Float32Array(0);
      lastVoiceAt = 0;
      noiseFloor = 5e-3;
      calibration = [];
      calibrating = true;
      processing = false;
      speechSamples = 0;
      /** Куски звука, пришедшие пока Whisper распознаёт предыдущий фрагмент. */
      pending = [];
      constructor(opts) {
        this.opts = { lang: "ru", model: "base", silenceMs: 5e3, activationPauseMs: 1e3, ...opts };
      }
      async start() {
        if (!isDesktop || this.running) return;
        try {
          this.stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
          });
          this.ctx = new AudioContext({ sampleRate: 16e3 });
          if (this.ctx.state === "suspended") await this.ctx.resume().catch(() => {
          });
          this.src = this.ctx.createMediaStreamSource(this.stream);
          const proc = this.ctx.createScriptProcessor(1024, 1, 1);
          proc.onaudioprocess = (e) => this.onChunk(e.inputBuffer.getChannelData(0));
          this.src.connect(proc);
          proc.connect(this.ctx.destination);
          this.proc = proc;
          this.running = true;
          this.calibrating = true;
          this.calibration = [];
          this.speechSamples = 0;
          this.opts.onStateChange?.("idle");
        } catch (e) {
          this.opts.onError?.(e);
        }
      }
      stop() {
        if (this.proc) {
          try {
            this.proc.onaudioprocess = null;
            this.proc.disconnect();
          } catch {
          }
        }
        if (this.src) {
          try {
            this.src.disconnect();
          } catch {
          }
        }
        if (this.stream) {
          try {
            this.stream.getTracks().forEach((t) => t.stop());
          } catch {
          }
        }
        if (this.ctx) {
          try {
            void this.ctx.close();
          } catch {
          }
        }
        this.proc = null;
        this.src = null;
        this.stream = null;
        this.ctx = null;
        this.running = false;
        this.buf = new Float32Array(0);
        this.pending = [];
        this.phase = "idle";
        this.speechSamples = 0;
        this.opts.onStateChange?.("disabled");
      }
      rms(s) {
        let sum = 0;
        for (let i = 0; i < s.length; i++) sum += s[i] * s[i];
        return Math.sqrt(sum / s.length);
      }
      onChunk(samples) {
        if (!this.ctx) return;
        if (this.processing) {
          if (this.pending.length < 30) this.pending.push(new Float32Array(samples));
          return;
        }
        const now = Date.now();
        const level = this.rms(samples);
        if (this.calibrating) {
          this.calibration.push(level);
          if (this.calibration.length >= 12) {
            const sorted = [...this.calibration].sort((a, b) => a - b);
            const median = sorted[Math.floor(sorted.length / 2)];
            this.noiseFloor = Math.max(3e-3, Math.min(0.012, median * 2 + 3e-3));
            this.calibrating = false;
          }
          return;
        }
        const speaking = level > this.noiseFloor * 2.2 + 4e-3;
        if (this.phase === "idle") {
          if (speaking) {
            this.phase = "hearing";
            this.buf = new Float32Array(0);
            this.speechSamples = 0;
            const added2 = this.appendChunk(samples);
            this.speechSamples = added2;
            this.lastVoiceAt = now;
            this.opts.onStateChange?.("hearing");
          }
          return;
        }
        const added = this.appendChunk(samples);
        if (speaking) {
          this.lastVoiceAt = now;
          this.speechSamples += added;
        }
        if (this.phase === "command" && !speaking && now - this.lastVoiceAt > 1e4) {
          this.phase = "idle";
          this.buf = new Float32Array(0);
          this.speechSamples = 0;
          this.opts.onStateChange?.("idle");
          return;
        }
        const pauseLimit = this.phase === "hearing" ? this.opts.activationPauseMs : this.opts.silenceMs;
        if (now - this.lastVoiceAt >= pauseLimit) {
          void this.flush();
          return;
        }
        const maxLen = (this.phase === "command" ? 30 : 10) * 16e3;
        if (this.buf.length > maxLen) void this.flush();
      }
      appendChunk(samples) {
        if (!this.ctx) return 0;
        const rate = this.ctx.sampleRate;
        const rs = rate === 16e3 ? samples : resampleTo16k(samples, rate);
        const next = new Float32Array(this.buf.length + rs.length);
        next.set(this.buf);
        next.set(rs, this.buf.length);
        this.buf = next;
        return rs.length;
      }
      async flush() {
        if (this.processing) return;
        const phaseBefore = this.phase;
        const minSpeech = 16e3 * 0.4;
        if (this.buf.length < 1600 || this.speechSamples < minSpeech) {
          this.buf = new Float32Array(0);
          this.speechSamples = 0;
          this.phase = "idle";
          this.opts.onStateChange?.("idle");
          return;
        }
        this.processing = true;
        const trimmed = trimAndNormalize(this.buf, this.noiseFloor);
        this.buf = new Float32Array(0);
        this.speechSamples = 0;
        this.opts.onStateChange?.("recognizing");
        try {
          const pcm = floatToInt16(trimmed);
          const text = await invoke("transcribe", new Uint8Array(pcm.buffer), {
            headers: { lang: this.opts.lang, model: this.opts.model }
          }) || "";
          const clean = text.trim();
          if (phaseBefore === "hearing") {
            if (hasWakeWord(clean)) {
              const rest = stripWakeWord(clean);
              if (rest.length >= 2 && !isHallucination(rest)) {
                this.phase = "idle";
                this.buf = new Float32Array(0);
                this.speechSamples = 0;
                this.opts.onCommand(rest);
              } else {
                this.phase = "command";
                this.buf = new Float32Array(0);
                this.speechSamples = 0;
                this.lastVoiceAt = Date.now();
                this.opts.onActivation?.();
              }
            } else {
              this.phase = "idle";
            }
          } else if (phaseBefore === "command") {
            const rest = clean;
            if (rest.length >= 2 && !isHallucination(rest)) {
              this.opts.onCommand(rest);
            }
            this.phase = "idle";
            this.buf = new Float32Array(0);
            this.speechSamples = 0;
          }
        } catch (e) {
          this.opts.onError?.(e);
          this.phase = "idle";
          this.buf = new Float32Array(0);
          this.speechSamples = 0;
        } finally {
          this.processing = false;
          this.opts.onStateChange?.(this.phase === "idle" ? "idle" : "command");
          const queued = this.pending;
          this.pending = [];
          for (const chunk of queued) this.onChunk(chunk);
        }
      }
    };
  }
});

// src/App.tsx
var App_exports = {};
__export(App_exports, {
  default: () => App
});
function isTyping(e) {
  const el = e.target;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}
function Shell() {
  const { state, dispatch, api } = useStore();
  const quickRef = (0, import_react25.useRef)(null);
  const scrollRef = (0, import_react25.useRef)(null);
  const taskSection = isTaskSection(state.section.kind);
  const sectionKey = JSON.stringify(state.section);
  const [wakeState, setWakeState] = (0, import_react25.useState)("idle");
  const [upd, setUpd] = (0, import_react25.useState)({ phase: "idle" });
  const [assets, setAssets] = (0, import_react25.useState)(null);
  (0, import_react25.useEffect)(() => onUpdateProgress(setUpd), []);
  (0, import_react25.useEffect)(() => {
    if (!isDesktop) return;
    void checkForUpdates();
    const timer = setInterval(() => {
      void checkForUpdates();
    }, 4 * 60 * 60 * 1e3);
    return () => clearInterval(timer);
  }, []);
  (0, import_react25.useEffect)(() => {
    if (!isDesktop) return;
    let unlisten;
    let cancelled = false;
    (async () => {
      try {
        const off = await (0, import_event.listen)("assets:progress", (e) => {
          if (cancelled) return;
          if (e.payload.phase === "done") setAssets(null);
          else setAssets(e.payload);
        });
        if (cancelled) {
          off();
          return;
        }
        unlisten = off;
        await invoke("ensure_assets", { model: state.settings.whisperModel });
      } catch (err) {
        console.error("assets:", err);
        if (!cancelled) {
          setAssets(null);
          api.toast("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C Whisper \u2014 \u0433\u043E\u043B\u043E\u0441 \u043C\u043E\u0436\u0435\u0442 \u043D\u0435 \u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C", "danger");
        }
      }
    })();
    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [api, state.settings.whisperModel]);
  (0, import_react25.useEffect)(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        dispatch({ type: "ui", patch: { paletteOpen: !state.paletteOpen, paletteMode: "all" } });
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ" && !e.shiftKey && !isTyping(e)) {
        e.preventDefault();
        dispatch({ type: "undo" });
        return;
      }
      if (e.key === "Escape") {
        dispatch({ type: "ui", patch: { selection: [], sidebarOpen: false } });
        return;
      }
      if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "n" || e.key === "\u0442") {
        e.preventDefault();
        if (isTaskSection(state.section.kind) && quickRef.current) quickRef.current.focus();
        else dispatch({ type: "ui", patch: { selectedTaskId: "new" } });
      }
      if (e.key === "/") {
        e.preventDefault();
        dispatch({ type: "ui", patch: { paletteOpen: true, paletteMode: "commands" } });
      }
      if (e.key === "v" || e.key === "\u043C") {
        e.preventDefault();
        dispatch({ type: "ui", patch: { voiceOpen: true } });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [dispatch, state.paletteOpen, state.section.kind]);
  (0, import_react25.useEffect)(() => {
    if (isDesktop) syncReminders(state);
  }, [state.tasks, state.settings.notifications, state.pomo.running, state.pomo.endsAt]);
  (0, import_react25.useEffect)(() => {
    const quick = () => dispatch({
      type: "ui",
      patch: { paletteOpen: false, voiceOpen: false, focusMode: false, editor: null, selectedTaskId: "new" }
    });
    window.addEventListener("fokus:quick", quick);
    let off;
    let cancelled = false;
    if (isDesktop) {
      void (0, import_event.listen)("fokus:quick", quick).then((un) => {
        if (cancelled) un();
        else off = un;
      }).catch(() => {
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener("fokus:quick", quick);
      off?.();
    };
  }, [dispatch]);
  const wakeRef = (0, import_react25.useRef)(null);
  (0, import_react25.useEffect)(() => {
    const handleClip = (text) => api.captureFromText(typeof text === "string" ? text : "");
    const handleNotify = (payload) => {
      const p = payload;
      if (typeof p?.action !== "string") return;
      api.handleNotificationAction(p.action, typeof p.taskId === "string" ? p.taskId : null);
    };
    const onClip = (e) => handleClip(e.detail);
    const onNotify = (e) => handleNotify(e.detail);
    window.addEventListener("fokus:clipboard", onClip);
    window.addEventListener("fokus:notify-action", onNotify);
    let offClip;
    let offNotify;
    let cancelled = false;
    if (isDesktop) {
      void (0, import_event.listen)("fokus:clipboard", (e) => handleClip(e.payload)).then((un) => {
        if (cancelled) un();
        else offClip = un;
      }).catch(() => {
      });
      void (0, import_event.listen)("fokus:notify-action", (e) => handleNotify(e.payload)).then((un) => {
        if (cancelled) un();
        else offNotify = un;
      }).catch(() => {
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener("fokus:clipboard", onClip);
      window.removeEventListener("fokus:notify-action", onNotify);
      offClip?.();
      offNotify?.();
    };
  }, [api]);
  (0, import_react25.useEffect)(() => {
    if (!isDesktop || !state.settings.handsFree || state.voiceOpen || assets !== null) {
      wakeRef.current?.stop();
      wakeRef.current = null;
      setWakeState("disabled");
      return;
    }
    if (!wakeRef.current) {
      wakeRef.current = new WakeWordListener({
        lang: state.settings.whisperLang,
        model: state.settings.whisperModel,
        silenceMs: state.settings.wakeSilenceSec * 1e3,
        onCommand: (text) => {
          void api.handleVoiceCommand(text);
        },
        onActivation: () => {
          api.toast("\u0421\u043B\u0443\u0448\u0430\u044E\u2026", "info");
        },
        onStateChange: (st2) => {
          setWakeState(st2);
          console.log("[wake] state:", st2);
        },
        onError: (e) => {
          console.error("wake word:", e);
        }
      });
      void wakeRef.current.start();
    }
    return () => {
      wakeRef.current?.stop();
      wakeRef.current = null;
    };
  }, [
    isDesktop,
    state.settings.handsFree,
    state.settings.whisperLang,
    state.settings.whisperModel,
    state.settings.wakeSilenceSec,
    state.voiceOpen,
    assets,
    api
  ]);
  (0, import_react25.useEffect)(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [sectionKey, state.view]);
  const view = state.view;
  const fullHeight = taskSection && view !== "list" || state.section.kind === "notes";
  return /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("div", { className: "relative z-10 flex h-full", children: [
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Sidebar, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("main", { className: "flex min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(TopBar, {}),
      /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Alerts, {}),
      /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
        "div",
        {
          ref: scrollRef,
          className: `flex min-h-0 flex-1 flex-col px-4 pt-4 lg:px-7 ${fullHeight ? "overflow-hidden" : "overflow-y-auto"}`,
          children: [
            state.section.kind === "today" && view === "list" && /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "flex-none", children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Welcome, {}) }),
            taskSection && state.section.kind !== "archive" && /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "flex-none", children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(QuickAdd, { inputRef: quickRef }) }),
            /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: fullHeight ? "min-h-[380px] min-w-0 flex-1" : "flex-none", children: taskSection ? view === "list" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(ListView, {}) : view === "kanban" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(KanbanView, {}) : view === "calendar" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(CalendarView, {}) : /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(TimelineView, {}) : state.section.kind === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(OverviewView, {}) : state.section.kind === "analytics" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(AnalyticsView, {}) : state.section.kind === "notes" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(NotesView, {}) : state.section.kind === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(SettingsView, {}) : /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(ArchitectureView, {}) }, sectionKey + state.view)
          ]
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(TaskDrawer, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(CommandPalette, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(VoiceModal, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(FocusOverlay, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(BulkBar, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Editor, {}),
    /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Toasts, {}),
    isDesktop && state.settings.handsFree && (wakeState === "hearing" || wakeState === "recognizing" || wakeState === "command") && /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
      "div",
      {
        className: "glass-soft fixed bottom-4 right-4 z-[100] flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-semibold",
        style: { color: "var(--text)" },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("span", { className: "relative flex h-2 w-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(
              "span",
              {
                className: "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                style: {
                  background: wakeState === "hearing" ? "var(--danger)" : wakeState === "recognizing" ? "var(--accent)" : "var(--ok)"
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(
              "span",
              {
                className: "relative inline-flex h-2 w-2 rounded-full",
                style: {
                  background: wakeState === "hearing" ? "var(--danger)" : wakeState === "recognizing" ? "var(--accent)" : "var(--ok)"
                }
              }
            )
          ] }),
          wakeState === "hearing" ? "\u0421\u043B\u044B\u0448\u0443\u2026" : wakeState === "recognizing" ? "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u044E\u2026" : "\u0421\u043B\u0443\u0448\u0430\u044E \u043A\u043E\u043C\u0430\u043D\u0434\u0443\u2026"
        ]
      }
    ),
    upd.phase !== "idle" && upd.phase !== "checking" && /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
      "div",
      {
        className: "card fixed bottom-16 right-4 z-[100] w-[260px] p-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("div", { className: "mb-1 flex items-center justify-between text-[12px] font-semibold", children: [
            /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("span", { children: [
              upd.phase === "downloading" && `\u0421\u043A\u0430\u0447\u0438\u0432\u0430\u044E v${upd.version ?? ""}\u2026`,
              upd.phase === "installing" && "\u0423\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u044E\u2026",
              upd.phase === "done" && "\u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u043A\u2026",
              upd.phase === "error" && "\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F"
            ] }),
            upd.phase === "downloading" && /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("span", { className: "font-mono", children: [
              upd.percent ?? 0,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "h-1.5 w-full overflow-hidden rounded-full", style: { background: "var(--bg-3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(
            "div",
            {
              className: "h-full transition-[width]",
              style: {
                width: upd.phase === "downloading" ? `${upd.percent ?? 0}%` : upd.phase === "installing" || upd.phase === "done" ? "100%" : upd.phase === "error" ? "100%" : "15%",
                background: upd.phase === "error" ? "var(--danger)" : "var(--accent)"
              }
            }
          ) }),
          upd.phase === "error" && upd.error && /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "mt-1 truncate text-[11px]", style: { color: "var(--danger)" }, title: upd.error, children: upd.error })
        ]
      }
    ),
    assets && /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
      "div",
      {
        className: "card fixed bottom-4 left-4 z-[100] w-[300px] p-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("div", { className: "mb-1 flex items-center justify-between text-[12px] font-semibold", children: [
            /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("span", { children: [
              "\u041F\u0435\u0440\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A: \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u044E ",
              assets.file ?? "Whisper",
              "\u2026"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)("span", { className: "font-mono", children: [
              assets.percent,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "h-1.5 w-full overflow-hidden rounded-full", style: { background: "var(--bg-3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(
            "div",
            {
              className: "h-full transition-[width]",
              style: { width: `${assets.percent}%`, background: "var(--accent)" }
            }
          ) })
        ]
      }
    )
  ] });
}
function App() {
  return /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(StoreProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Shell, {}) });
}
var import_react25, import_event, import_jsx_runtime25;
var init_App = __esm({
  "src/App.tsx"() {
    "use strict";
    import_react25 = require("react");
    import_event = require("@tauri-apps/api/event");
    init_desktop();
    init_store();
    init_Sidebar();
    init_TopBar();
    init_Extras();
    init_Welcome();
    init_QuickAdd();
    init_TaskDrawer();
    init_CommandPalette();
    init_VoiceModal();
    init_FocusOverlay();
    init_Toasts();
    init_ListView();
    init_KanbanView();
    init_CalendarView();
    init_TimelineView();
    init_AnalyticsView();
    init_SettingsView();
    init_ArchitectureView();
    init_NotesView();
    init_OverviewView();
    init_wakeWord();
    import_jsx_runtime25 = require("react/jsx-runtime");
  }
});

// scripts/test-ui.tsx
var import_jsdom = require("jsdom");
var dom = new import_jsdom.JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: "http://localhost/", pretendToBeVisual: true });
var g = globalThis;
var define = (key, value) => Object.defineProperty(g, key, { value, configurable: true, writable: true });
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
g.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
g.cancelAnimationFrame = clearTimeout;
g.IS_REACT_ACT_ENVIRONMENT = true;
dom.window.Element.prototype.scrollTo = () => {
};
dom.window.HTMLElement.prototype.scrollIntoView = () => {
};
var failed = 0;
var ok = (cond, name, extra) => {
  if (cond) console.log("  \u2713 " + name);
  else {
    failed++;
    console.log("  \u2717 FAIL: " + name, extra ?? "");
  }
};
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function main() {
  const React9 = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { act } = React9;
  const App2 = (await Promise.resolve().then(() => (init_App(), App_exports))).default;
  const doc = dom.window.document;
  const text = () => doc.body.textContent ?? "";
  const click = async (el, name) => {
    if (!el) {
      ok(false, name + " (\u044D\u043B\u0435\u043C\u0435\u043D\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D)");
      return;
    }
    await act(async () => {
      el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    });
  };
  const byText = (sel, t) => [...doc.querySelectorAll(sel)].find((e) => (e.textContent ?? "").includes(t));
  const key = async (k, opts = {}) => {
    await act(async () => {
      dom.window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: k, bubbles: true, ...opts }));
    });
  };
  const setInput = async (input, value) => {
    const proto2 = input.tagName === "TEXTAREA" ? dom.window.HTMLTextAreaElement.prototype : dom.window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto2, "value")?.set;
    await act(async () => {
      setter?.call(input, value);
      input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    });
  };
  const setSelect = async (select, value) => {
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value")?.set;
    await act(async () => {
      setter?.call(select, value);
      select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
  };
  const root = createRoot(doc.getElementById("root"));
  await act(async () => {
    root.render(React9.createElement(App2));
  });
  console.log("\u041F\u0435\u0440\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A:");
  ok(!text().includes("\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u0440\u0435\u043B\u0438\u0437") && text().includes("\u0417\u0430\u0434\u0430\u0447 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442"), "\u0441\u043F\u0438\u0441\u043E\u043A \u043F\u0443\u0441\u0442, \u0431\u0435\u0437 \u0447\u0443\u0436\u043E\u0439 \u0438\u0441\u0442\u043E\u0440\u0438\u0438");
  await click(byText("button", "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u043F\u0440\u0438\u043C\u0435\u0440\u0430\u0445"), "\u043F\u0440\u0438\u043C\u0435\u0440\u044B");
  console.log("\u041C\u043E\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435:");
  ok(text().includes("\u0424\u041E\u041A\u0423\u0421"), "\u043B\u043E\u0433\u043E\u0442\u0438\u043F");
  ok(text().includes("\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u0440\u0435\u043B\u0438\u0437 v0.9.2"), "\u0441\u0438\u0434-\u0437\u0430\u0434\u0430\u0447\u0430 \u0432\u0438\u0434\u043D\u0430");
  ok(text().includes("\u0421\u0435\u0433\u043E\u0434\u043D\u044F"), "\u0440\u0430\u0437\u0434\u0435\u043B \u0421\u0435\u0433\u043E\u0434\u043D\u044F");
  ok(!text().includes("\u043F\u043E\u0434\u0440\u044F\u0434") && !!byText("button", "\u0414\u043E\u0441\u043A\u0430") && !!byText("button", "\u0422\u0430\u0439\u043C\u043B\u0430\u0439\u043D"), "\u0434\u043E\u0441\u043A\u0430 \u0438 \u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D \u0432\u0438\u0434\u043D\u044B \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E, \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F \u0441\u043A\u0440\u044B\u0442\u044B");
  console.log("\u0411\u044B\u0441\u0442\u0440\u043E\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0438\u0435 + \u043F\u0430\u0440\u0441\u0435\u0440:");
  const qa = doc.querySelector('input[placeholder*="\u0427\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u0442\u044C"]');
  await setInput(qa, "\u0422\u0435\u0441\u0442\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u0437\u0430\u0432\u0442\u0440\u0430 p1 #\u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430");
  ok(text().includes("P1 \xB7 \u041A\u0440\u0438\u0442\u0438\u0447\u043D\u044B\u0439"), "\u0447\u0438\u043F \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0430 \u0432 \u043F\u0440\u0435\u0432\u044C\u044E");
  ok(text().includes("\u0437\u0430\u0432\u0442\u0440\u0430"), "\u0447\u0438\u043F \u0434\u0430\u0442\u044B");
  await act(async () => {
    qa.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  ok(text().includes("\u0422\u0435\u0441\u0442\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430"), "\u0437\u0430\u0434\u0430\u0447\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0430");
  console.log("\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435 + \u043F\u043E\u0432\u0442\u043E\u0440:");
  const checks = doc.querySelectorAll(".task-check");
  await click(checks[0], "\u0447\u0435\u043A\u0431\u043E\u043A\u0441");
  ok(doc.querySelectorAll(".task-check.checked").length > 0, "\u0447\u0435\u043A \u043E\u0442\u043C\u0435\u0447\u0435\u043D");
  const repRow = byText(".card", "\u041F\u043E\u043B\u0438\u0442\u044C \u0440\u0430\u0441\u0442\u0435\u043D\u0438\u044F");
  await click(repRow?.querySelector(".task-check"), "\u0447\u0435\u043A \u043F\u043E\u0432\u0442\u043E\u0440\u0430");
  ok(text().includes("\u041F\u043E\u0432\u0442\u043E\u0440 \u0441\u043E\u0437\u0434\u0430\u043D"), "\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0432\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435 \u0441\u043E\u0437\u0434\u0430\u043D\u043E");
  console.log("Undo \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F:");
  await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u043F\u0435\u0440\u0435\u0445\u043E\u0434 \u0432\u043E \u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
  const row = byText(".card", "\u0422\u0435\u0441\u0442\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430");
  await click(row?.querySelector('button[title="\u0423\u0434\u0430\u043B\u0438\u0442\u044C"]'), "\u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435");
  ok(text().includes("\u0417\u0430\u0434\u0430\u0447\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0430"), "\u0442\u043E\u0441\u0442 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F");
  await click(byText("button", "\u0412\u0435\u0440\u043D\u0443\u0442\u044C"), "undo");
  ok(text().includes("\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E"), "\u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E");
  console.log("\u0412\u0438\u0434\u044B:");
  await click(byText("button", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
  {
    const sw = doc.querySelectorAll('[role="switch"]');
    ok(sw.length >= 4 && sw[1].getAttribute("aria-checked") === "true", "\u0434\u043E\u0441\u043A\u0430 \u0438 \u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u044B \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E");
    await click(sw[2], "\u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F");
  }
  await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
  await click(byText("button", "\u0414\u043E\u0441\u043A\u0430"), "\u0434\u043E\u0441\u043A\u0430");
  ok(doc.querySelectorAll(".kanban-col").length === 6 && ["\u041A \u0440\u0430\u0431\u043E\u0442\u0435", "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435", "\u0420\u0435\u0432\u044C\u044E", "\u0416\u0434\u0451\u0442", "\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E", "\u0413\u043E\u0442\u043E\u0432\u043E"].every((l) => text().includes(l)), "\u043A\u0430\u043D\u0431\u0430\u043D: 6 \u043A\u043E\u043B\u043E\u043D\u043E\u043A, \u0432\u043A\u043B\u044E\u0447\u0430\u044F \u0416\u0434\u0451\u0442 \u0438 \u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E");
  await click(byText("button", "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C"), "\u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C");
  ok(doc.querySelectorAll(".cal-day").length === 42, "42 \u044F\u0447\u0435\u0439\u043A\u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F");
  await click(byText("button", "\u041D\u0435\u0434\u0435\u043B\u044F"), "\u043D\u0435\u0434\u0435\u043B\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F");
  ok(text().includes("\u043F\u043D") && text().includes("\u0432\u0441") && [...doc.querySelectorAll('[aria-label^="\u041E\u0442\u043A\u0440\u044B\u0442\u044C "]')].filter((b) => /^Открыть \d/.test(b.getAttribute("aria-label") ?? "")).length === 7, "\u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C: \u043D\u0435\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u0432\u0438\u0434");
  await click(byText("button", "\u0414\u0435\u043D\u044C"), "\u0434\u0435\u043D\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F");
  ok(text().includes("\u0412\u0435\u0441\u044C \u0434\u0435\u043D\u044C") && text().includes("08:00") && text().includes("21:00"), "\u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C: \u0434\u043D\u0435\u0432\u043D\u043E\u0439 \u0432\u0438\u0434 \u0441 \u0441\u0435\u0442\u043A\u043E\u0439 \u0447\u0430\u0441\u043E\u0432");
  await click(byText("button", "\u041C\u0435\u0441\u044F\u0446"), "\u043C\u0435\u0441\u044F\u0446 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F");
  await click(byText("button", "\u0422\u0430\u0439\u043C\u043B\u0430\u0439\u043D"), "\u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D");
  ok(text().includes("\u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 14 \u0434\u043D\u0435\u0439"), "\u0442\u0430\u0439\u043C\u043B\u0430\u0439\u043D");
  await click(byText("button", "\u0421\u043F\u0438\u0441\u043E\u043A"), "\u0441\u043F\u0438\u0441\u043E\u043A");
  console.log("\u0414\u0440\u0430\u0432\u0435\u0440:");
  await click(byText(".card", "\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u0440\u0435\u043B\u0438\u0437"), "\u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0440\u0430\u0432\u0435\u0440");
  ok(text().includes("\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438 \xB7 \u043B\u044E\u0431\u0430\u044F \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C"), "\u0434\u0440\u0430\u0432\u0435\u0440 \u043E\u0442\u043A\u0440\u044B\u0442");
  ok(text().includes("\u041F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435"), "\u043F\u043E\u043B\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u0430");
  await key("Escape");
  ok(!text().includes("\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438 \xB7 \u043B\u044E\u0431\u0430\u044F \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C"), "\u0434\u0440\u0430\u0432\u0435\u0440 \u0437\u0430\u043A\u0440\u044B\u0442 \u043F\u043E Esc");
  console.log("\u0424\u043E\u043A\u0443\u0441 \u0432\u0432\u043E\u0434\u0430 \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0435:");
  await click(byText(".card", "\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u0440\u0435\u043B\u0438\u0437"), "\u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440");
  const notes = doc.querySelector('textarea[placeholder*="Markdown"]');
  await setInput(notes, "\u0430");
  await setInput(notes, "\u0430\u0431");
  ok(notes.isConnected && notes.value === "\u0430\u0431", "\u043F\u043E\u043B\u0435 \u043D\u0435 \u043F\u0435\u0440\u0435\u0441\u043E\u0437\u0434\u0430\u0451\u0442\u0441\u044F \u043F\u0440\u0438 \u0432\u0432\u043E\u0434\u0435");
  await key("Escape");
  console.log("\u041F\u0430\u043B\u0438\u0442\u0440\u0430 \u043A\u043E\u043C\u0430\u043D\u0434:");
  await key("k", { code: "KeyK", ctrlKey: true });
  ok(text().includes("\u041A\u043E\u043C\u0430\u043D\u0434\u044B") && text().includes("\u0421\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E"), "\u043F\u0430\u043B\u0438\u0442\u0440\u0430 \u043E\u0442\u043A\u0440\u044B\u0442\u0430");
  const palInput = doc.querySelector('input[placeholder*="\u041A\u043E\u043C\u0430\u043D\u0434\u0430, \u0437\u0430\u0434\u0430\u0447\u0430 \u0438\u043B\u0438 \u0437\u0430\u043C\u0435\u0442\u043A\u0430"]');
  await setInput(palInput, "\u0430\u043D\u0430\u043B\u0438\u0442");
  await act(async () => {
    palInput.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  ok(text().includes("\u0422\u0435\u043F\u043B\u043E\u0432\u0430\u044F \u043A\u0430\u0440\u0442\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438"), "\u043F\u0435\u0440\u0435\u0445\u043E\u0434 \u0432 \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443 \u0447\u0435\u0440\u0435\u0437 \u043F\u0430\u043B\u0438\u0442\u0440\u0443");
  console.log("\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430:");
  ok(doc.querySelectorAll(".heat-cell").length > 100, "heatmap \u043E\u0442\u0440\u0438\u0441\u043E\u0432\u0430\u043D\u0430");
  ok(text().includes("\u0414\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F"), "\u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F");
  ok(text().includes("\u0412\u0440\u0435\u043C\u044F \u043F\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u043C"), "\u0434\u043E\u043D\u0430\u0442");
  console.log("\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0438 \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430:");
  await click(byText("button", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
  ok(text().includes("Liquid Glass") && text().includes("\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438: \u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E \u0432\u0438\u0434\u0430");
  await click(byText('[role="tab"]', "\u0413\u043E\u043B\u043E\u0441"), "\u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u0413\u043E\u043B\u043E\u0441");
  ok(text().includes("\u042F\u0437\u044B\u043A \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u044F"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0433\u043E\u043B\u043E\u0441\u0430");
  await click(byText('[role="tab"]', "\u0414\u0430\u043D\u043D\u044B\u0435"), "\u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u0414\u0430\u043D\u043D\u044B\u0435");
  ok(text().includes("\u041E\u043F\u0430\u0441\u043D\u0430\u044F \u0437\u043E\u043D\u0430"), "danger zone");
  await click(byText("button", "\u0414\u043B\u044F \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u043A\u0430"), "\u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430");
  ok(text().includes("\u0414\u0435\u0440\u0435\u0432\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430") && text().includes("crates/"), "workspace-\u0442\u0430\u0431");
  await click(byText("button", "parser \xB7 pest"), "\u0442\u0430\u0431 \u043F\u0430\u0440\u0441\u0435\u0440\u0430");
  ok(text().includes("grammar.pest") && text().includes("repeat_weekly"), "pest-\u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430");
  ok(doc.querySelectorAll(".tok-kw").length > 20, "\u043F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430 \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441\u0430");
  await click(byText("button", "\u0421\u0431\u043E\u0440\u043A\u0430 \u0438 \u0437\u0430\u043F\u0443\u0441\u043A"), "\u0442\u0430\u0431 \u0441\u0431\u043E\u0440\u043A\u0438");
  ok(text().includes("cargo tauri build"), "\u0438\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F \u0441\u0431\u043E\u0440\u043A\u0438");
  console.log("\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u043F\u0430\u0439\u043F\u043B\u0430\u0439\u043D:");
  await click(byText("button", "\u0421\u0435\u0433\u043E\u0434\u043D\u044F"), "\u043D\u0430\u0437\u0430\u0434 \u0432 \u0441\u0435\u0433\u043E\u0434\u043D\u044F");
  await click(doc.querySelector('button[title="\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434 (V)"]'), "\u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D");
  ok(text().includes("\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434"), "\u043C\u043E\u0434\u0430\u043B\u043A\u0430 \u0433\u043E\u043B\u043E\u0441\u0430");
  const vin = doc.querySelector('input[placeholder*="\u041A\u0443\u043F\u0438\u0442\u044C \u0431\u0438\u043B\u0435\u0442\u044B"]');
  await setInput(vin, "\u041A\u0443\u043F\u0438\u0442\u044C \u0431\u0438\u043B\u0435\u0442\u044B \u0437\u0430\u0432\u0442\u0440\u0430 p2 #\u043E\u0442\u0434\u044B\u0445");
  await click(byText("button", "\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0442\u044C"), "\u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0442\u044C");
  await act(async () => {
    await sleep(1200);
  });
  ok(text().includes("\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443"), "\u043F\u0440\u0435\u0432\u044C\u044E \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439");
  await click(byText("button", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443"), "\u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0438\u0437 \u0433\u043E\u043B\u043E\u0441\u0430");
  ok(text().includes("\u0417\u0430\u0434\u0430\u0447\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0430"), "\u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0433\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0433\u043E \u0432\u0432\u043E\u0434\u0430");
  await key("Escape");
  console.log("\u041F\u043E\u043C\u043E\u0434\u043E\u0440\u043E:");
  const clockBefore = text().match(/2[45]:\d\d/)?.[0];
  await click(byText("button", "\u0421\u0442\u0430\u0440\u0442"), "\u0441\u0442\u0430\u0440\u0442 \u043F\u043E\u043C\u043E\u0434\u043E\u0440\u043E");
  await act(async () => {
    await sleep(1300);
  });
  const clockAfter = text().match(/2[45]:\d\d/)?.[0];
  ok(!!clockBefore && !!clockAfter && clockBefore !== clockAfter, "\u0442\u0430\u0439\u043C\u0435\u0440 \u0442\u0438\u043A\u0430\u0435\u0442", { clockBefore, clockAfter });
  await click(doc.querySelector('button[title="\u0420\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430"]'), "\u0444\u043E\u043A\u0443\u0441-\u043E\u0432\u0435\u0440\u043B\u0435\u0439");
  ok(text().includes("\u0433\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u0444\u043E\u043A\u0443\u0441"), "\u043E\u0432\u0435\u0440\u043B\u0435\u0439 \u0444\u043E\u043A\u0443\u0441\u0430");
  await key("Escape");
  ok(!text().includes("\u0433\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u0444\u043E\u043A\u0443\u0441"), "\u0432\u044B\u0445\u043E\u0434 \u0438\u0437 \u0444\u043E\u043A\u0443\u0441\u0430");
  console.log("\u041F\u0435\u0440\u0441\u0438\u0441\u0442\u0435\u043D\u0442\u043D\u043E\u0441\u0442\u044C:");
  const saved = JSON.parse(dom.window.localStorage.getItem("fokus-state-v2") ?? "{}");
  ok(Array.isArray(saved.tasks) && saved.tasks.some((t) => t.title === "\u0422\u0435\u0441\u0442\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430"), "\u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E");
  const stored = () => JSON.parse(dom.window.localStorage.getItem("fokus-state-v2") ?? "{}");
  const find = (title) => stored().tasks.find((t) => t.title.startsWith(title));
  const wait = () => act(async () => {
    await sleep(350);
  });
  const add = async (value) => {
    const el = doc.querySelector('input[placeholder*="\u0427\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u0442\u044C"]');
    await setInput(el, value);
    await act(async () => {
      el.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
  };
  const undoKey = () => key("\u044F", { code: "KeyZ", ctrlKey: true });
  console.log("\u041F\u0435\u0440\u0435\u043D\u043E\u0441, \u0432\u044B\u0431\u043E\u0440, \u043E\u0442\u043C\u0435\u043D\u0430 (\u0440\u0443\u0441\u0441\u043A\u0430\u044F \u0440\u0430\u0441\u043A\u043B\u0430\u0434\u043A\u0430):");
  await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435");
  await add("\u0410\u043B\u044C\u0444\u0430 p1 \u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0420\u0430\u0431\u043E\u0442\u0430 #\u043C\u0435\u0442\u043A\u0430");
  await add("\u0411\u0435\u0442\u0430 p1");
  await click(byText(".card", "\u0410\u043B\u044C\u0444\u0430")?.querySelector('button[title="\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438"]'), "\u043C\u0435\u043D\u044E \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0430");
  await click(byText("button", "\u0417\u0430\u0432\u0442\u0440\u0430"), "\u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430");
  await wait();
  ok(new Date(find("\u0410\u043B\u044C\u0444\u0430").due).getDate() === new Date(Date.now() + 864e5).getDate(), "\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u043E \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430");
  await undoKey();
  await wait();
  ok(find("\u0410\u043B\u044C\u0444\u0430").due === null, "Ctrl+Z \u0432\u0435\u0440\u043D\u0443\u043B \u0434\u0430\u0442\u0443");
  await click(byText(".card", "\u0410\u043B\u044C\u0444\u0430")?.querySelector('button[title="\u0412\u044B\u0431\u0440\u0430\u0442\u044C"]'), "\u0432\u044B\u0431\u0440\u0430\u0442\u044C");
  await click(byText(".card", "\u0411\u0435\u0442\u0430"), "\u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0442\u043E\u0440\u0443\u044E");
  ok(text().includes("\u0412\u044B\u0431\u0440\u0430\u043D\u043E: 2"), "\u043F\u0430\u043D\u0435\u043B\u044C \u0432\u044B\u0431\u043E\u0440\u0430");
  await click(byText('[role="toolbar"] button', "\u0413\u043E\u0442\u043E\u0432\u043E"), "\u0433\u043E\u0442\u043E\u0432\u043E");
  await wait();
  ok(find("\u0410\u043B\u044C\u0444\u0430").status === "done" && find("\u0411\u0435\u0442\u0430").status === "done", "\u043E\u0431\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u044B");
  await undoKey();
  await wait();
  ok(find("\u0410\u043B\u044C\u0444\u0430").status === "todo" && find("\u0411\u0435\u0442\u0430").status === "todo", "\u043E\u0442\u043C\u0435\u043D\u0430 \u043C\u0430\u0441\u0441\u043E\u0432\u043E\u0433\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F");
  console.log("\u041F\u0440\u043E\u0435\u043A\u0442\u044B \u0438 \u0442\u0435\u0433\u0438:");
  await click(doc.querySelector('button[aria-label="\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u043E\u0435\u043A\u0442 \u0420\u0430\u0431\u043E\u0442\u0430"]'), "\u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u043F\u0440\u043E\u0435\u043A\u0442\u0430");
  ok(
    !!doc.querySelector("#ed-goal") && !!doc.querySelector("#ed-desc") && !!doc.querySelector("#ed-deadline") && !!doc.querySelector('button[aria-label="\u041D\u0438\u0436\u0435 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435"]') && !!doc.querySelector('[role="switch"][aria-label="\u0412 \u0430\u0440\u0445\u0438\u0432\u0435"]'),
    "\u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u043F\u0440\u043E\u0435\u043A\u0442\u0430: \u0446\u0435\u043B\u044C, \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435, \u0441\u0440\u043E\u043A, \u0430\u0440\u0445\u0438\u0432 \u0438 \u0441\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430"
  );
  await setInput(doc.querySelector('input[aria-label="\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435"]'), "\u041E\u0444\u0438\u0441");
  await click(byText("button", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C"), "\u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C");
  await wait();
  ok(stored().projects.some((p) => p.name === "\u041E\u0444\u0438\u0441"), "\u043F\u0440\u043E\u0435\u043A\u0442 \u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D");
  await click(byText("button", "\u0412\u0441\u0435 \u0442\u0435\u0433\u0438"), "\u0432\u0441\u0435 \u0442\u0435\u0433\u0438 \u0432 \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0435");
  await click(byText("button", "#\u043C\u0435\u0442\u043A\u0430"), "\u0442\u0435\u0433");
  await click(byText("button", "\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u0433"), "\u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u0442\u0435\u0433\u0430");
  await setInput(doc.querySelector('input[aria-label="\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435"]'), "\u044F\u0440\u043B\u044B\u043A");
  await click(byText("button", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C"), "\u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C");
  await wait();
  ok(find("\u0410\u043B\u044C\u0444\u0430").tags.join() === "\u044F\u0440\u043B\u044B\u043A", "\u0442\u0435\u0433 \u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D");
  console.log("\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0438 \u043F\u043E Enter:");
  await click(byText(".card", "\u0410\u043B\u044C\u0444\u0430"), "\u043E\u0442\u043A\u0440\u044B\u0442\u044C");
  await click([...doc.querySelectorAll("aside button")].find((b) => b.textContent === "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C"), "\u043F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0430");
  const first = doc.querySelector('input[placeholder^="\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0430"]');
  await act(async () => {
    first.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  const subs = doc.querySelectorAll('input[placeholder^="\u041F\u043E\u0434\u0437\u0430\u0434\u0430\u0447\u0430"]');
  ok(subs.length === 2 && doc.activeElement === subs[1], "\u0432\u0442\u043E\u0440\u0430\u044F \u0441\u043E\u0437\u0434\u0430\u043D\u0430 \u0438 \u0432 \u0444\u043E\u043A\u0443\u0441\u0435");
  await key("Escape");
  console.log("\u041A\u043E\u043F\u0438\u044F \u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435:");
  await click(byText("button", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
  await click(byText('[role="tab"]', "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F"), "\u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F");
  await click(byText("button", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0431\u044D\u043A\u0430\u043F \u0441\u0435\u0439\u0447\u0430\u0441"), "\u043A\u043E\u043F\u0438\u044F");
  await wait();
  const count = stored().tasks.length;
  const repeats = stored().tasks.filter((t) => t.recurrence).length;
  const origConfirm = dom.window.confirm;
  dom.window.confirm = () => true;
  await click(byText("button", "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C"), "\u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C");
  await wait();
  dom.window.confirm = origConfirm;
  ok(text().includes("\u041A\u043E\u043F\u0438\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430"), "\u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u043E");
  ok(stored().tasks.length === count, "\u0431\u0435\u0437 \u0434\u0443\u0431\u043B\u0435\u0439", [count, stored().tasks.length]);
  ok(stored().tasks.filter((t) => t.recurrence).length === repeats && repeats > 0, "\u043F\u043E\u0432\u0442\u043E\u0440\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u044B");
  console.log("\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435 \u0442\u0430\u0439\u043C\u0435\u0440\u0430:");
  if (byText("button", "\u0421\u0442\u0430\u0440\u0442")) await click(byText("button", "\u0421\u0442\u0430\u0440\u0442"), "\u0441\u0442\u0430\u0440\u0442");
  await wait();
  ok(JSON.parse(dom.window.localStorage.getItem("fokus-pomo") ?? "{}").running === true, "\u0442\u0430\u0439\u043C\u0435\u0440 \u0437\u0430\u043F\u0438\u0441\u0430\u043D");
  console.log("\u0423\u0431\u0440\u0430\u0442\u044C \u043F\u0440\u0438\u043C\u0435\u0440\u044B:");
  await click(byText("button", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
  await click(byText('[role="tab"]', "\u0414\u0430\u043D\u043D\u044B\u0435"), "\u0434\u0430\u043D\u043D\u044B\u0435");
  await click([...doc.querySelectorAll("button")].find((b) => b.textContent === "\u0423\u0431\u0440\u0430\u0442\u044C"), "\u0443\u0431\u0440\u0430\u0442\u044C");
  await wait();
  ok(!!find("\u0410\u043B\u044C\u0444\u0430") && !find("\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u0440\u0435\u043B\u0438\u0437"), "\u0441\u0432\u043E\u0438 \u0437\u0430\u0434\u0430\u0447\u0438 \u043E\u0441\u0442\u0430\u043B\u0438\u0441\u044C");
  console.log("\u041D\u043E\u0432\u044B\u0435 \u0441\u0442\u0430\u0442\u0443\u0441\u044B \u0438 \u0444\u0438\u043B\u044C\u0442\u0440:");
  await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
  await wait();
  {
    const betaBefore = stored().tasks.find((t) => t.title === "\u0411\u0435\u0442\u0430");
    ok(betaBefore?.status === "todo", "\u0411\u0435\u0442\u0430 \u043F\u043E\u043A\u0430 \u043A \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044E", betaBefore?.status);
    await click(byText(".card", "\u0411\u0435\u0442\u0430"), "\u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0411\u0435\u0442\u0443");
    await click([...doc.querySelectorAll("aside button")].find((b) => b.textContent === "\u0416\u0434\u0451\u0442"), "\u0441\u0442\u0430\u0442\u0443\u0441 \u0416\u0434\u0451\u0442");
    await wait();
    ok(stored().tasks.find((t) => t.title === "\u0411\u0435\u0442\u0430").status === "waiting", "\u0441\u0442\u0430\u0442\u0443\u0441 \u0416\u0434\u0451\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D");
    await click([...doc.querySelectorAll("aside button")].find((b) => b.textContent === "\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E"), "\u0441\u0442\u0430\u0442\u0443\u0441 \u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E");
    await wait();
    const beta = stored().tasks.find((t) => t.title === "\u0411\u0435\u0442\u0430");
    ok(beta.status === "blocked" && beta.completedAt === null, "\u0441\u0442\u0430\u0442\u0443\u0441 \u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u0438 \u043D\u0435 \u0441\u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044F \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435\u043C", beta);
    await key("Escape");
    const filter = doc.querySelector('select[title="\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0441\u0442\u0430\u0442\u0443\u0441\u0443"]');
    await setSelect(filter, "blocked");
    await wait();
    ok(text().includes("\u0421\u0442\u0430\u0442\u0443\u0441: \u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E"), "\u0447\u0438\u043F \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u0444\u0438\u043B\u044C\u0442\u0440\u0430 \u0441\u0442\u0430\u0442\u0443\u0441\u0430");
    ok(!!byText(".card", "\u0411\u0435\u0442\u0430") && !byText(".card", "\u0410\u043B\u044C\u0444\u0430"), "\u0444\u0438\u043B\u044C\u0442\u0440 \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
    await click(doc.querySelector('button[title="\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u0441\u0442\u0430\u0442\u0443\u0441\u0430"]'), "\u0441\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440");
    await wait();
    ok(!!byText(".card", "\u0410\u043B\u044C\u0444\u0430") && !text().includes("\u0421\u0442\u0430\u0442\u0443\u0441: \u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E"), "\u0444\u0438\u043B\u044C\u0442\u0440 \u0441\u0442\u0430\u0442\u0443\u0441\u0430 \u0441\u0431\u0440\u043E\u0448\u0435\u043D");
  }
  console.log("\u041E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0434\u0435\u043D\u044C \u0438 \u043D\u0435\u0434\u0435\u043B\u044E:");
  await click(byText("button", "\u0421\u0435\u0433\u043E\u0434\u043D\u044F"), "\u0441\u0435\u0433\u043E\u0434\u043D\u044F");
  await wait();
  {
    await add("\u041E\u0442\u0447\u0451\u0442 \u0441\u0434\u0435\u043B\u0430\u043D\u043E");
    await wait();
    await click(byText(".card", "\u041E\u0442\u0447\u0451\u0442 \u0441\u0434\u0435\u043B\u0430\u043D\u043E")?.querySelector(".task-check"), "\u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u0434\u043B\u044F \u043E\u0442\u0447\u0451\u0442\u0430");
    await wait();
    ok(find("\u041E\u0442\u0447\u0451\u0442 \u0441\u0434\u0435\u043B\u0430\u043D\u043E").status === "done", "\u0437\u0430\u0434\u0430\u0447\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F");
    await add("\u041E\u0442\u0447\u0451\u0442 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E");
    await wait();
    await click(byText(".card", "\u041E\u0442\u0447\u0451\u0442 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E"), "\u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043D\u0443\u044E");
    await wait();
    const dateInput = doc.querySelector('aside input[type="date"][aria-label="\u0414\u0435\u0434\u043B\u0430\u0439\u043D"]');
    const yesterday = /* @__PURE__ */ new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const ymd = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    const dateSetter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value")?.set;
    await act(async () => {
      dateSetter?.call(dateInput, ymd);
      dateInput.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
      dateInput.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
    await wait();
    await key("Escape");
    await wait();
    const overdue = find("\u041E\u0442\u0447\u0451\u0442 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E");
    ok(overdue.due !== null && new Date(overdue.due).getDate() === yesterday.getDate(), "\u0441\u0440\u043E\u043A \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0451\u043D \u043D\u0430 \u0432\u0447\u0435\u0440\u0430", overdue.due && new Date(overdue.due).toString());
    await add("\u041E\u0442\u0447\u0451\u0442 \u043F\u0435\u0440\u0435\u043D\u043E\u0441");
    await wait();
    await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
    await wait();
    await click(byText(".card", "\u041E\u0442\u0447\u0451\u0442 \u043F\u0435\u0440\u0435\u043D\u043E\u0441")?.querySelector('button[title="\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438"]'), "\u043C\u0435\u043D\u044E \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0430 \u043E\u0442\u0447\u0451\u0442\u043D\u043E\u0439 \u0437\u0430\u0434\u0430\u0447\u0438");
    await click(byText("button", "\u0417\u0430\u0432\u0442\u0440\u0430"), "\u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430");
    await wait();
    const moved = find("\u041E\u0442\u0447\u0451\u0442 \u043F\u0435\u0440\u0435\u043D\u043E\u0441");
    ok(moved.rescheduleCount === 1 && new Date(moved.due).getDate() === new Date(Date.now() + 864e5).getDate(), "\u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u043D\u0430 \u0437\u0430\u0432\u0442\u0440\u0430 \u0443\u0447\u0442\u0451\u043D", moved);
    await click(byText("button", "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430"), "\u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430");
    await wait();
    const reportText = () => {
      const c = [...doc.querySelectorAll(".card")].find((x) => (x.textContent ?? "").includes("\u041E\u0442\u0447\u0451\u0442 \xB7"));
      return c?.textContent ?? "";
    };
    ok(reportText().includes("\u041E\u0442\u0447\u0451\u0442 \xB7 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"), "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u043E\u0442\u043A\u0440\u044B\u0442", reportText().slice(0, 80));
    ok(/Сделано\s*1\s*задач завершено/.test(reportText()), "\u043E\u0442\u0447\u0451\u0442: \u0441\u0434\u0435\u043B\u0430\u043D\u043E 1", reportText());
    ok(/Просрочено\s*1\s*активных/.test(reportText()), "\u043E\u0442\u0447\u0451\u0442: \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E 1", reportText());
    ok(reportText().includes("\u041A\u0443\u0434\u0430 \u0443\u0448\u043B\u043E \u0432\u0440\u0435\u043C\u044F") && reportText().includes("\u0427\u0430\u0449\u0435 \u0432\u0441\u0435\u0433\u043E \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043B\u0438\u0441\u044C"), "\u043E\u0442\u0447\u0451\u0442: \u0431\u043B\u043E\u043A\u0438 \u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u0438 \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u043E\u0432");
    ok(reportText().includes("\u041E\u0442\u0447\u0451\u0442 \u043F\u0435\u0440\u0435\u043D\u043E\u0441") && /×\s*1/.test(reportText()), "\u043E\u0442\u0447\u0451\u0442: \u0441\u0430\u043C\u0430\u044F \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043C\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u0441 \xD71");
    await click(byText("button", "\u041D\u0435\u0434\u0435\u043B\u044F"), "\u043D\u0435\u0434\u0435\u043B\u044F");
    await wait();
    ok(reportText().includes("\u041E\u0442\u0447\u0451\u0442 \xB7 7 \u0434\u043D\u0435\u0439") && /Сделано\s*1\s*задач завершено/.test(reportText()), "\u043E\u0442\u0447\u0451\u0442 \u0437\u0430 7 \u0434\u043D\u0435\u0439", reportText().slice(0, 100));
    await click(byText("button", "\u0414\u0435\u043D\u044C"), "\u0434\u0435\u043D\u044C");
    await wait();
  }
  console.log("\u0417\u0430\u0445\u0432\u0430\u0442 \u0438\u0437 \u0431\u0443\u0444\u0435\u0440\u0430:");
  {
    await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
    await wait();
    await act(async () => {
      dom.window.dispatchEvent(new dom.window.CustomEvent("fokus:clipboard", { detail: "\u0418\u0437 \u0431\u0443\u0444\u0435\u0440\u0430 \u0432 \u043F\u0440\u043E\u0435\u043A\u0442 \u0411\u0443\u0444\u0435\u0440 \u0437\u0430\u0432\u0442\u0440\u0430 p1 #\u0431\u0443\u0444\u0435\u0440" }));
    });
    await wait();
    const capTitle = doc.querySelector('aside textarea[placeholder^="\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"]');
    ok(capTitle?.value === "\u0418\u0437 \u0431\u0443\u0444\u0435\u0440\u0430", "\u0442\u0435\u043A\u0441\u0442 \u0438\u0437 \u0431\u0443\u0444\u0435\u0440\u0430 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D \u0438 \u043E\u0442\u043A\u0440\u044B\u0442 \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0435", capTitle?.value);
    ok(text().includes("\u0418\u0437 \u0431\u0443\u0444\u0435\u0440\u0430:"), "\u0442\u043E\u0441\u0442 \u0437\u0430\u0445\u0432\u0430\u0442\u0430 \u0438\u0437 \u0431\u0443\u0444\u0435\u0440\u0430");
    await act(async () => {
      capTitle.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    await wait();
    const fromClip = find("\u0418\u0437 \u0431\u0443\u0444\u0435\u0440\u0430");
    const clipProject = stored().projects.find((p) => p.id === fromClip?.projectId);
    ok(
      !!fromClip && fromClip.priority === 1 && fromClip.tags.includes("\u0431\u0443\u0444\u0435\u0440") && clipProject?.name === "\u0411\u0443\u0444\u0435\u0440" && new Date(fromClip.due).getDate() === new Date(Date.now() + 864e5).getDate(),
      "\u0437\u0430\u0434\u0430\u0447\u0430 \u0438\u0437 \u0431\u0443\u0444\u0435\u0440\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430 \u0441 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u043C, \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u043E\u043C, \u0442\u0435\u0433\u043E\u043C \u0438 \u0441\u0440\u043E\u043A\u043E\u043C",
      { fromClip, clipProject }
    );
    ok(!doc.querySelector('aside textarea[placeholder^="\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"]'), "\u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u0437\u0430\u043A\u0440\u044B\u0442 \u043F\u043E\u0441\u043B\u0435 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F");
    await act(async () => {
      dom.window.dispatchEvent(new dom.window.CustomEvent("fokus:clipboard", { detail: "   " }));
    });
    await wait();
    ok(text().includes("\u0411\u0443\u0444\u0435\u0440 \u043E\u0431\u043C\u0435\u043D\u0430 \u043F\u0443\u0441\u0442 \u0438\u043B\u0438 \u0432 \u043D\u0451\u043C \u043D\u0435\u0442 \u0442\u0435\u043A\u0441\u0442\u0430"), "\u043F\u0443\u0441\u0442\u043E\u0439 \u0431\u0443\u0444\u0435\u0440 \u2014 \u0442\u043E\u0441\u0442");
    ok(!doc.querySelector('aside textarea[placeholder^="\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"]'), "\u043F\u0443\u0441\u0442\u043E\u0439 \u0431\u0443\u0444\u0435\u0440 \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440");
  }
  console.log("\u0418\u043C\u043F\u043E\u0440\u0442 CSV \u0438 Things:");
  await click(byText("button", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
  await wait();
  await click(byText('[role="tab"]', "\u0414\u0430\u043D\u043D\u044B\u0435"), "\u0434\u0430\u043D\u043D\u044B\u0435");
  await wait();
  {
    const importFile = async (buttonName, name, content, type) => {
      await click(byText("button", buttonName), buttonName);
      const inp = doc.querySelector('input[type="file"]');
      const file = new dom.window.File([content], name, { type });
      Object.defineProperty(inp, "files", { value: [file], configurable: true });
      await act(async () => {
        inp.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
        await sleep(80);
      });
      await wait();
    };
    const csv = "Title,Status,Priority,Due,Project,Tags,Notes,Estimate,Completed,Reschedule_count\n\u0418\u043C\u043F\u043E\u0440\u0442 CSV,\u0416\u0434\u0451\u0442,P1,,\u0418\u043C\u043F\u043E\u0440\u0442-\u043F\u0440\u043E\u0435\u043A\u0442,\u043E\u0431\u043C\u0435\u043D,\u0418\u0437 \u0442\u0430\u0431\u043B\u0438\u0446\u044B,45,,2";
    await importFile("\u0422\u0430\u0431\u043B\u0438\u0446\u0430 CSV", "tasks.csv", csv, "text/csv");
    const imported = find("\u0418\u043C\u043F\u043E\u0440\u0442 CSV");
    const importedProject = stored().projects.find((p) => p.id === imported?.projectId);
    ok(
      !!imported && imported.status === "waiting" && imported.priority === 1 && imported.estimateMin === 45 && imported.rescheduleCount === 2,
      "CSV \u043E\u0431\u0449\u0435\u0433\u043E \u0432\u0438\u0434\u0430: \u0441\u0442\u0430\u0442\u0443\u0441, \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442, \u043E\u0446\u0435\u043D\u043A\u0430 \u0438 \u0441\u0447\u0451\u0442\u0447\u0438\u043A \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u043E\u0432",
      imported
    );
    ok(importedProject?.name === "\u0418\u043C\u043F\u043E\u0440\u0442-\u043F\u0440\u043E\u0435\u043A\u0442" && imported.tags.includes("\u043E\u0431\u043C\u0435\u043D"), "CSV: \u043F\u0440\u043E\u0435\u043A\u0442 \u0438 \u0442\u0435\u0433\u0438", importedProject);
    ok(text().includes("\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043E \u0437\u0430\u0434\u0430\u0447: 1"), "CSV: \u0442\u043E\u0441\u0442 \u0438\u043C\u043F\u043E\u0440\u0442\u0430");
    const things = [
      "Type,Title,Status,Project,Tags,Notes,Deadline,Checklist",
      'To-Do,\u0418\u043C\u043F\u043E\u0440\u0442 Things,open,\u0414\u043E\u043C,\u0441\u0435\u043C\u044C\u044F,"\u041A\u0443\u043F\u0438\u0442\u044C \u0445\u043B\u0435\u0431",2026-01-20,"- [ ] \u0431\u0435\u043B\u044B\u0439"'
    ].join("\n");
    await importFile("Things", "things.csv", things, "text/csv");
    const fromThings = find("\u0418\u043C\u043F\u043E\u0440\u0442 Things");
    const thingsProject = stored().projects.find((p) => p.id === fromThings?.projectId);
    ok(
      !!fromThings && thingsProject?.name === "\u0414\u043E\u043C" && fromThings.tags.includes("\u0441\u0435\u043C\u044C\u044F") && fromThings.notes.includes("\u041A\u0443\u043F\u0438\u0442\u044C \u0445\u043B\u0435\u0431") && fromThings.notes.includes("- [ ] \u0431\u0435\u043B\u044B\u0439"),
      "Things CSV: \u043F\u0440\u043E\u0435\u043A\u0442, \u0442\u0435\u0433\u0438, \u0437\u0430\u043C\u0435\u0442\u043A\u0438 \u0438 \u0447\u0435\u043A-\u043B\u0438\u0441\u0442",
      { fromThings, thingsProject }
    );
    ok(text().includes("\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043E \u0437\u0430\u0434\u0430\u0447: 1"), "Things: \u0442\u043E\u0441\u0442 \u0438\u043C\u043F\u043E\u0440\u0442\u0430");
  }
  console.log("\u041B\u0438\u043C\u0438\u0442 \u043A\u043E\u043F\u0438\u0439 \u0438 \u0440\u0435\u0430\u043B\u044C\u043D\u043E\u0435 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435:");
  await click(byText('[role="tab"]', "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F"), "\u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F");
  {
    const keepSel = [...doc.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.textContent === "200 \u0448\u0442."));
    ok(!!keepSel, "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 \xAB\u0425\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u043E\u043F\u0438\u0439\xBB \u043D\u0430\u0439\u0434\u0435\u043D\u0430");
    await setSelect(keepSel, "5");
    await wait();
    ok(stored().settings.backupKeep === 5, "\u043B\u0438\u043C\u0438\u0442 \u043A\u043E\u043F\u0438\u0439 = 5", stored().settings.backupKeep);
    for (let i = 0; i < 7; i++) {
      await click(byText("button", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0431\u044D\u043A\u0430\u043F \u0441\u0435\u0439\u0447\u0430\u0441"), "\u043A\u043E\u043F\u0438\u044F " + (i + 1));
      await wait();
    }
    const localBackups = JSON.parse(dom.window.localStorage.getItem("fokus-backups") ?? "[]");
    ok(stored().backups.length === 5 && localBackups.length === 5, "\u0432 \u043F\u0430\u043C\u044F\u0442\u0438 \u0438 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435 \u043E\u0441\u0442\u0430\u043B\u043E\u0441\u044C 5 \u043A\u043E\u043F\u0438\u0439", [stored().backups.length, localBackups.length]);
    ok(text().includes("\u041A\u043E\u043F\u0438\u0438 \u0432 \u043F\u0430\u043C\u044F\u0442\u0438 \xB7 5 \u0438\u0437 5"), "\u0441\u0447\u0451\u0442\u0447\u0438\u043A \u043A\u043E\u043F\u0438\u0439 \u0432 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0435");
    await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
    await wait();
    await add("\u041F\u043E\u0441\u043B\u0435 \u043A\u043E\u043F\u0438\u0438");
    await wait();
    ok(!!find("\u041F\u043E\u0441\u043B\u0435 \u043A\u043E\u043F\u0438\u0438"), "\u0437\u0430\u0434\u0430\u0447\u0430 \u043F\u043E\u0441\u043B\u0435 \u0441\u043D\u0438\u043C\u043A\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0430");
    await click(byText("button", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
    await wait();
    await click(byText('[role="tab"]', "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F"), "\u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F");
    await wait();
    const confirmBefore = dom.window.confirm;
    let asks = 0;
    dom.window.confirm = () => {
      asks++;
      return false;
    };
    await click(byText("button", "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C"), "\u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0441 \u043E\u0442\u043A\u0430\u0437\u043E\u043C");
    await wait();
    ok(asks === 1 && !!find("\u041F\u043E\u0441\u043B\u0435 \u043A\u043E\u043F\u0438\u0438"), "\u043E\u0442\u043A\u0430\u0437 \u0432 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0438 \u043D\u0435 \u043C\u0435\u043D\u044F\u0435\u0442 \u0437\u0430\u0434\u0430\u0447\u0438", asks);
    dom.window.confirm = () => {
      asks++;
      return true;
    };
    await click(byText("button", "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C"), "\u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0441 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435\u043C");
    await wait();
    dom.window.confirm = confirmBefore;
    ok(asks === 2 && !find("\u041F\u043E\u0441\u043B\u0435 \u043A\u043E\u043F\u0438\u0438"), "\u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u043E\u0435 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0432\u0435\u0440\u043D\u0443\u043B\u043E \u0441\u043D\u0438\u043C\u043E\u043A", asks);
    ok(text().includes("\u041A\u043E\u043F\u0438\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430"), "\u0442\u043E\u0441\u0442 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F");
    ok(!!find("\u0418\u043C\u043F\u043E\u0440\u0442 CSV") && !!find("\u0418\u043C\u043F\u043E\u0440\u0442 Things"), "\u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0441\u044C \u0432 \u043A\u043E\u043F\u0438\u0438");
  }
  console.log("\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 \u043E \u0447\u0438\u0441\u043B\u0435 \u0437\u0430\u0434\u0430\u0447 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F:");
  await click(byText("button", "\u0421\u0435\u0433\u043E\u0434\u043D\u044F"), "\u0441\u0435\u0433\u043E\u0434\u043D\u044F");
  await wait();
  {
    await click(byText(".card", "\u041E\u0442\u0447\u0451\u0442 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E")?.querySelector(".task-check"), "\u0437\u0430\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u0441 \u043F\u043B\u0430\u043D\u043E\u043C \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u043F\u0435\u0440\u0435\u0434 \u043F\u043E\u0434\u0441\u0447\u0451\u0442\u043E\u043C");
    await wait();
    for (let i = 1; i <= 4; i++) {
      await add(`\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E ${i}`);
      await wait();
    }
    ok(!text().includes("\u0437\u0430\u0434\u0430\u0447\u0430 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"), "\u043D\u0430 4 \u0437\u0430\u0434\u0430\u0447\u0430\u0445 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0438 \u043D\u0435\u0442");
    await add("\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E 5");
    await wait();
    ok(text().includes("\u042D\u0442\u043E \u0443\u0436\u0435 5-\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"), "\u043D\u0430 5-\u0439 \u0437\u0430\u0434\u0430\u0447\u0435 \u2014 \u043D\u0435\u043D\u0430\u0432\u044F\u0437\u0447\u0438\u0432\u0430\u044F \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430");
    await add("\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E 6");
    await wait();
    ok(text().includes("\u042D\u0442\u043E \u0443\u0436\u0435 6-\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F"), "\u043D\u0430 6-\u0439 \u0437\u0430\u0434\u0430\u0447\u0435 \u0441\u0447\u0451\u0442\u0447\u0438\u043A \u0440\u0430\u0432\u0435\u043D 6");
  }
  console.log("\u041D\u043E\u0432\u044B\u0435 \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 (\u043E\u0431\u0437\u043E\u0440, \u043F\u043B\u0430\u043D, \u0444\u0438\u043B\u044C\u0442\u0440\u044B, \u0437\u0430\u043C\u0435\u0442\u043A\u0438):");
  {
    await click(byText("button", "\u041E\u0431\u0437\u043E\u0440"), "\u043E\u0431\u0437\u043E\u0440");
    await wait();
    ok(
      text().includes("\u0423\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043F\u043B\u0430\u043D") && text().includes("\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F") && text().includes("\u0412\u0435\u0447\u0435\u0440\u043D\u0438\u0439 \u0440\u0430\u0437\u0431\u043E\u0440") && text().includes("\u041D\u0435\u0434\u0435\u043B\u044C\u043D\u043E\u0435 \u0440\u0435\u0432\u044C\u044E"),
      "\u043E\u0431\u0437\u043E\u0440: \u0443\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043F\u043B\u0430\u043D, \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F, \u0432\u0435\u0447\u0435\u0440\u043D\u0438\u0439 \u0440\u0430\u0437\u0431\u043E\u0440 \u0438 \u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E\u0435 \u0440\u0435\u0432\u044C\u044E"
    );
    ok(text().includes("\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438") && /\d+%/.test(text()), "\u043E\u0431\u0437\u043E\u0440: \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043D\u044F \u043F\u043E \u043E\u0446\u0435\u043D\u043A\u0430\u043C \u043F\u0440\u043E\u0442\u0438\u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438");
    await click(byText("button", "\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C"), "\u043A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C");
    await wait();
    ok(text().includes("\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C") && text().includes("\u0411\u044D\u043A\u043B\u043E\u0433"), "\u0440\u0430\u0437\u0434\u0435\u043B \xAB\u041A\u043E\u0433\u0434\u0430-\u043D\u0438\u0431\u0443\u0434\u044C\xBB \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442\u0441\u044F");
    await click(byText("button", "\u0421\u0435\u0433\u043E\u0434\u043D\u044F"), "\u0441\u0435\u0433\u043E\u0434\u043D\u044F");
    await wait();
    await add("\u041F\u043B\u0430\u043D \u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430");
    await wait();
    const planned = find("\u041F\u043B\u0430\u043D \u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430");
    ok(
      planned?.due === null && planned?.planDate != null && new Date(planned.planDate).getDate() === (/* @__PURE__ */ new Date()).getDate(),
      "\xAB\u0421\u0435\u0433\u043E\u0434\u043D\u044F\xBB \u0441\u0442\u0430\u0432\u0438\u0442 \u0437\u0430\u0434\u0430\u0447\u0443 \u0432 \u043F\u043B\u0430\u043D \u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0431\u0435\u0437 \u0434\u0435\u0434\u043B\u0430\u0439\u043D\u0430",
      planned
    );
    await click(byText(".card", "\u041F\u043B\u0430\u043D \u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430")?.querySelector('button[title="\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442"]'), "\u0441\u043D\u0443\u0437 \u0438\u0437 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438");
    await wait();
    const snoozed = find("\u041F\u043B\u0430\u043D \u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430");
    const remAt = snoozed?.reminderAt;
    ok(
      remAt != null && remAt >= Date.now() + 14 * 6e4 && remAt <= Date.now() + 16 * 6e4 && snoozed.due === null,
      "\u0441\u043D\u0443\u0437 \u0438\u0437 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0441\u0442\u0430\u0432\u0438\u0442 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442 \u0438 \u043D\u0435 \u0434\u0432\u0438\u0433\u0430\u0435\u0442 \u0441\u0440\u043E\u043A",
      snoozed
    );
    await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438");
    await wait();
    await click(byText("button", "\u0424\u0438\u043B\u044C\u0442\u0440\u044B"), "\u043F\u0430\u043D\u0435\u043B\u044C \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432");
    await wait();
    await setSelect(doc.querySelector('select[aria-label="\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0443"]'), "1");
    await wait();
    ok(text().includes("\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442: P1 \xB7 \u041A\u0440\u0438\u0442\u0438\u0447\u043D\u044B\u0439"), "\u0444\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0443");
    await click(byText("button", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u0430\u043A \u0441\u043F\u0438\u0441\u043E\u043A"), "\u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u0430\u043A \u0441\u043F\u0438\u0441\u043E\u043A");
    await setInput(doc.querySelector('input[aria-label="\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0443\u043C\u043D\u043E\u0433\u043E \u0441\u043F\u0438\u0441\u043A\u0430"]'), "\u0421\u0440\u043E\u0447\u043D\u043E\u0435");
    await click(byText("button", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C"), "\u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0443\u043C\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A");
    await wait();
    ok((stored().savedFilters ?? []).some((f) => f.name === "\u0421\u0440\u043E\u0447\u043D\u043E\u0435"), "\u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0439 \u0443\u043C\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A \u0432 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0438");
    await click(doc.querySelector('button[title="\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0430"]'), "\u0441\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442");
    await wait();
    await click(byText("button", "\u0421\u0440\u043E\u0447\u043D\u043E\u0435"), "\u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0443\u043C\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A");
    await wait();
    ok(text().includes("\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442: P1 \xB7 \u041A\u0440\u0438\u0442\u0438\u0447\u043D\u044B\u0439"), "\u0443\u043C\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u0435\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0439 \u0444\u0438\u043B\u044C\u0442\u0440");
    await click(doc.querySelector('button[title="\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0430"]'), "\u0441\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442 \u0441\u043D\u043E\u0432\u0430");
    await wait();
    const ctrlClick = async (el) => {
      if (!el) {
        ok(false, "\u044D\u043B\u0435\u043C\u0435\u043D\u0442 \u0434\u043B\u044F \u0432\u044B\u0431\u043E\u0440\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D");
        return;
      }
      await act(async () => {
        el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, ctrlKey: true }));
      });
    };
    await ctrlClick(byText(".card", "\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E 2"));
    await ctrlClick(byText(".card", "\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E 3"));
    ok(text().includes("\u0412\u044B\u0431\u0440\u0430\u043D\u043E: 2"), "\u0432\u044B\u0431\u043E\u0440 \u0434\u0432\u0443\u0445 \u0437\u0430\u0434\u0430\u0447 \u0434\u043B\u044F \u043C\u0430\u0441\u0441\u043E\u0432\u044B\u0445 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439");
    await setSelect(doc.querySelector('select[aria-label="\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u0441\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442"]'), "1");
    await wait();
    await setSelect(doc.querySelector('select[aria-label="\u041C\u0430\u0441\u0441\u043E\u0432\u043E \u0441\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0442\u0430\u0442\u0443\u0441"]'), "waiting");
    await wait();
    const bulkTag = doc.querySelector('input[aria-label="\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u0433 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u043C"]');
    await setInput(bulkTag, "\u043C\u0430\u0441\u0441");
    await act(async () => {
      bulkTag.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    await wait();
    const b2 = find("\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E 2");
    const b3 = find("\u0414\u043D\u0435\u0432\u043D\u043E\u0435 \u0434\u0435\u043B\u043E 3");
    ok(
      b2?.priority === 1 && b3?.priority === 1 && b2?.status === "waiting" && b3?.status === "waiting" && b2?.tags.includes("\u043C\u0430\u0441\u0441"),
      "\u043C\u0430\u0441\u0441\u043E\u0432\u044B\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F: \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442, \u0441\u0442\u0430\u0442\u0443\u0441 \u0438 \u0442\u0435\u0433",
      { b2, b3 }
    );
    await click(doc.querySelector('button[aria-label="\u0421\u043D\u044F\u0442\u044C \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435"]'), "\u0441\u043D\u044F\u0442\u044C \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435");
    await wait();
    ok(!text().includes("\u0412\u044B\u0431\u0440\u0430\u043D\u043E: 2"), "\u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u0441\u043D\u044F\u0442\u043E \u043F\u043E\u0441\u043B\u0435 \u043C\u0430\u0441\u0441\u043E\u0432\u044B\u0445 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439");
    await click(byText("button", "\u0417\u0430\u043C\u0435\u0442\u043A\u0438"), "\u0437\u0430\u043C\u0435\u0442\u043A\u0438");
    await wait();
    await click(byText("button", "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430"), "\u043D\u043E\u0432\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430");
    await wait();
    const noteProj = stored().projects[0]?.id;
    await setSelect(doc.querySelector('select[aria-label="\u041F\u0440\u043E\u0435\u043A\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0438"]'), noteProj);
    await wait();
    await setInput(doc.querySelector('input[aria-label="\u041A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u0437\u0430\u043C\u0435\u0442\u043A\u0438"]'), "\u0440\u0430\u0431\u043E\u0442\u0430");
    await wait();
    const noteTag = doc.querySelector('input[aria-label="\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u0433 \u043A \u0437\u0430\u043C\u0435\u0442\u043A\u0435"]');
    await setInput(noteTag, "\u0438\u0434\u0435\u044F");
    await act(async () => {
      noteTag.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    await wait();
    const note = (stored().notes ?? [])[0];
    ok(
      note?.projectId === noteProj && note?.context === "\u0440\u0430\u0431\u043E\u0442\u0430" && note?.tags?.includes("\u0438\u0434\u0435\u044F"),
      "\u0437\u0430\u043C\u0435\u0442\u043A\u0430 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u0430 \u043A \u043F\u0440\u043E\u0435\u043A\u0442\u0443, \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0443 \u0438 \u0442\u0435\u0433\u0443",
      note
    );
  }
  console.log("\u041F\u0435\u0440\u0435\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0430:");
  const proto = Object.getPrototypeOf(dom.window.localStorage);
  const orig = proto.setItem;
  proto.setItem = () => {
    throw new Error("quota");
  };
  await click(byText("button", "\u0412\u0441\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"), "\u0432\u0441\u0435");
  await add("\u0413\u0430\u043C\u043C\u0430");
  await wait();
  ok(text().includes("\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442\u0441\u044F"), "\u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435 \u0432\u0438\u0434\u043D\u043E");
  proto.setItem = orig;
  console.log("\u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u043A:");
  await add("\u0414\u0435\u043B\u044C\u0442\u0430");
  await wait();
  await act(async () => {
    root.unmount();
  });
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  const root2 = createRoot(host);
  await act(async () => {
    root2.render(React9.createElement(App2));
  });
  ok(text().includes("\u041F\u0430\u0443\u0437\u0430") && !!find("\u0414\u0435\u043B\u044C\u0442\u0430"), "\u0442\u0430\u0439\u043C\u0435\u0440 \u0438 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u043B\u0438\u0441\u044C");
  await act(async () => {
    root2.unmount();
  });
  console.log(failed === 0 ? "\nUI SMOKE: ALL PASS" : `
UI SMOKE: ${failed} FAILED`);
  process.exit(failed === 0 ? 0 : 1);
}
main().catch((e) => {
  console.error("CRASH:", e);
  process.exit(1);
});
