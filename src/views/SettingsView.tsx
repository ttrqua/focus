import { storage } from "../utils/storage";
import { useRef, useState } from "react";
import { Palette, Timer, Mic, Bell, Database, Download, Upload, DatabaseBackup, Trash2, HardDrive, Check, RefreshCw } from "lucide-react";
import { useStore } from "../store";
import { ACCENTS } from "../types";
import DesktopCard from "../components/DesktopCard";
import { isDesktop, invoke, checkForUpdates } from "../desktop";
import { Toggle } from "../components/ui";
import { download, toJSON, toCSV, toMarkdown, importNative, importTodoist, importTrello, importNotionCSV, importGenericCSV, importThings } from "../utils/io";
import { relTime } from "../utils/date";
import MicTest from "../components/MicTest";

type ImportMode = "native" | "csv" | "todoist" | "trello" | "notion" | "things";

const IMPORT_FN = {
  native: importNative,
  csv: importGenericCSV,
  todoist: importTodoist,
  trello: importTrello,
  notion: importNotionCSV,
  things: importThings,
} as const;

const IMPORT_ACCEPT: Record<ImportMode, string> = {
  native: ".json,application/json",
  csv: ".csv,text/csv",
  todoist: ".json,application/json",
  trello: ".json,application/json",
  notion: ".csv,text/csv",
  things: ".csv,.json,text/csv,application/json",
};

const Slider = ({ label, value, min, max, step = 5, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) => (
  <div>
    <div className="mb-1.5 flex justify-between text-[13px]">
      <span style={{ color: "var(--muted)" }}>{label}</span>
      <span className="font-mono font-semibold" style={{ color: "var(--accent-text)" }}>{value} {unit}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))}
      className="w-full" style={{ accentColor: "var(--accent)" }} />
  </div>
);

const Card = ({ icon, title, sub, children }: { icon: React.ReactNode; title: string; sub: string; children: React.ReactNode }) => (
  <div className="card p-5 anim-rise">
    <div className="mb-4 flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }}>{icon}</span>
      <div>
        <div className="font-display text-[14.5px] font-bold">{title}</div>
        <div className="text-[12px]" style={{ color: "var(--muted)" }}>{sub}</div>
      </div>
    </div>
    {children}
  </div>
);

const Row = ({ label, sub, control }: { label: string; sub?: string; control: React.ReactNode }) => (
  <div className="flex items-center gap-3 py-2">
    <div className="min-w-0 flex-1">
      <div className="text-[14px] font-medium">{label}</div>
      {sub && <div className="text-[12px]" style={{ color: "var(--faint)" }}>{sub}</div>}
    </div>
    {control}
  </div>
);

export default function SettingsView() {
  const { state, dispatch, api } = useStore();
  const s = state.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const importMode = useRef<ImportMode>("native");
  const [confirmReset, setConfirmReset] = useState(false);
  const [checkingUpd, setCheckingUpd] = useState(false);

  const set = (patch: Partial<typeof s>) => dispatch({ type: "settings", patch });

  const pickImport = (mode: ImportMode) => {
    importMode.current = mode;
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.accept = IMPORT_ACCEPT[mode];
      fileRef.current.click();
    }
  };

  const onFile = async (f: File | null) => {
    if (!f) return;
    try {
      const text = await f.text();
      const fn = IMPORT_FN[importMode.current];
      const { tasks, projects } = fn(text);
      if (!tasks.length) throw new Error("В файле нет задач");
      dispatch({ type: "import", tasks, projects });
    } catch (e) {
      api.toast("Импорт не удался: " + (e instanceof Error ? e.message : "неизвестная ошибка"), "danger");
    }
  };

  const restoreFrom = (text: string) => {
    try {
      const data = importNative(text);
      if (!data.tasks.length) throw new Error("пусто");
      if (!window.confirm("Восстановить копию? Текущие задачи заменятся — Ctrl+Z вернёт как было.")) return;
      api.createBackup(false);
      dispatch({ type: "data/restore", ...data });
    } catch {
      api.toast("Не удалось прочитать копию", "danger");
    }
  };

  const restoreBackup = (id: string) => {
    const list = JSON.parse(storage.getItem("fokus-backups") || "[]") as { id: string; data: string }[];
    const b = list.find((x) => x.id === id);
    if (b) restoreFrom(b.data);
    else api.toast("Эта копия уже удалена из хранилища", "warn");
  };

  const deletedCount = state.tasks.filter((t) => t.deletedAt).length;

  return (
    <div className="grid gap-4 pb-10 xl:grid-cols-2">
      <input ref={fileRef} type="file" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />

      {isDesktop && <DesktopCard />}

      <Card icon={<Palette size={16} />} title="Внешний вид" sub="тема и акцент применяются мгновенно">
        <Row label="Тема" control={
          <div className="flex rounded-lg border p-[3px]" style={{ borderColor: "var(--line)" }}>
            {(["dark", "light"] as const).map((t) => (
              <button key={t} className="rounded-md px-3 py-1 text-[13px] font-semibold transition-all"
                style={s.theme === t ? { background: "var(--accent)", color: "var(--accent-ink)" } : { color: "var(--muted)" }}
                onClick={() => set({ theme: t })}>
                {t === "dark" ? "Тёмная" : "Светлая"}
              </button>
            ))}
          </div>
        } />
        <div className="mt-2">
          <div className="mb-2 text-[14px] font-medium">Акцент</div>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((a) => (
              <button key={a.id} title={a.name}
                className="grid h-9 w-9 place-items-center rounded-full transition-transform hover:scale-110"
                style={{ background: a.hex, boxShadow: s.accent === a.id ? `0 0 0 2px var(--bg), 0 0 0 4px ${a.hex}` : "none" }}
                onClick={() => set({ accent: a.id })}>
                {s.accent === a.id && <Check size={14} style={{ color: a.ink }} />}
              </button>
            ))}
          </div>
        </div>
        <Row label="Доска и таймлайн" sub="дополнительные виды задач" control={<Toggle checked={s.extraViews} onChange={(v) => set({ extraViews: v })} />} />
        <Row label="Достижения и серии" sub="счётчик дней, карта активности, награды" control={<Toggle checked={s.gamification} onChange={(v) => set({ gamification: v })} />} />
        <Row label="Звуковые эффекты" sub="завершение задачи, помодоро, напоминания" control={<Toggle checked={s.sound} onChange={(v) => set({ sound: v })} />} />
      </Card>

      <Card icon={<Timer size={16} />} title="Помодоро" sub="отрезки работы и перерывы">
        <div className="space-y-4">
          <Slider label="Фокус" value={s.focusMin} min={5} max={60} unit="мин" onChange={(v) => set({ focusMin: v })} />
          <Slider label="Короткий перерыв" value={s.breakMin} min={1} max={15} step={1} unit="мин" onChange={(v) => set({ breakMin: v })} />
          <Slider label="Длинный перерыв" value={s.longBreakMin} min={5} max={30} unit="мин" onChange={(v) => set({ longBreakMin: v })} />
          <Row label="Циклов до длинного перерыва" control={
            <div className="flex items-center gap-2">
              <button className="icon-btn !h-7 !w-7 border" style={{ borderColor: "var(--line)" }} onClick={() => set({ cyclesBeforeLong: Math.max(2, s.cyclesBeforeLong - 1) })}>−</button>
              <span className="w-6 text-center font-mono text-[14px] font-bold">{s.cyclesBeforeLong}</span>
              <button className="icon-btn !h-7 !w-7 border" style={{ borderColor: "var(--line)" }} onClick={() => set({ cyclesBeforeLong: Math.min(8, s.cyclesBeforeLong + 1) })}>+</button>
            </div>
          } />
        </div>
      </Card>

      <Card icon={<Mic size={16} />} title="Голос" sub="распознавание речи">
        <Row label="Язык распознавания" control={
          <select className="input !w-[130px]" value={s.whisperLang} onChange={(e) => set({ whisperLang: e.target.value as "ru" | "en" })}>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        } />
        {isDesktop && (
          <>
            <Row label="Модель Whisper" sub="точнее — медленнее и больше по размеру; скачается при выборе" control={
              <select className="input !w-[170px]" value={s.whisperModel} onChange={(e) => set({ whisperModel: e.target.value as "tiny" | "base" | "small" })}>
                <option value="tiny">Tiny · ~75 МБ</option>
                <option value="base">Base · ~145 МБ</option>
                <option value="small">Small · ~470 МБ</option>
              </select>
            } />
            <Row label="Веб-фолбэк" sub="если Whisper не справился — пробовать распознавание браузера (нужен интернет)" control={<Toggle checked={s.voiceFallback} onChange={(v) => set({ voiceFallback: v })} />} />
          </>
        )}
        <Row
          label="Свободные руки"
          sub="Сказать «Фокус», замолчать на 5 секунд — команда выполнится"
          control={<Toggle checked={s.handsFree} onChange={(v) => {
            set({ handsFree: v });
            if (v) api.toast("Свободные руки включены. Скажи «Фокус»…", "ok");
          }} />}
        />
        {s.handsFree && (
        <Row
            label="Пауза после фразы"
            sub="сколько ждать тишины перед распознаванием"
            control={
              <select className="input !w-[110px]" value={s.wakeSilenceSec}
                onChange={(e) => set({ wakeSilenceSec: Number(e.target.value) })}>
                <option value={3}>3 сек</option>
                <option value={5}>5 сек</option>
                <option value={8}>8 сек</option>
              </select>
            }
          />
        )}
        <div className="mt-4">
          <div className="label mb-1.5">Проверка микрофона</div>
          <MicTest />
        </div>
        <div className="mt-2 rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
          {isDesktop ? "Голос распознаётся на этом компьютере, без интернета." : "Голос распознаёт сам браузер. Для этого нужен интернет, а запись может передаваться на серверы Microsoft или Google. Ввод текстом работает без сети."}
        </div>
      </Card>

      <Card icon={<Bell size={16} />} title="Уведомления и бэкапы" sub="напоминания и резервные копии">
        <Row label="Нативные уведомления" sub="напоминания по дедлайнам задач" control={<Toggle checked={s.notifications} onChange={(v) => set({ notifications: v })} />} />
        <Row label="" control={<button className="btn btn-outline !h-8 !text-[13px]" onClick={() => { if (isDesktop) void invoke("test_notification"); else api.toast("Тестовое уведомление: всё работает", "info"); }}>Проверить уведомление</button>} />
        <div className="my-2 h-px" style={{ background: "var(--line)" }} />
        <Row label="Автобэкап" sub={`каждые ${s.backupEveryH} ч в памяти приложения`} control={<Toggle checked={s.autoBackup} onChange={(v) => set({ autoBackup: v })} />} />
        <Row label="Интервал" control={
          <select className="input !w-[110px]" value={s.backupEveryH} onChange={(e) => set({ backupEveryH: Number(e.target.value) })}>
            <option value={6}>6 часов</option>
            <option value={12}>12 часов</option>
            <option value={24}>24 часа</option>
            <option value={72}>3 дня</option>
          </select>
        } />
        <Row label="Хранить копий" sub={`сейчас в памяти: ${state.backups.length} из ${s.backupKeep}; старые удаляются автоматически`} control={
          <select className="input !w-[110px]" value={s.backupKeep} onChange={(e) => set({ backupKeep: Number(e.target.value) })}>
            {[5, 10, 20, 50, 100, 200].map((n) => <option key={n} value={n}>{n} шт.</option>)}
          </select>
        } />
        <button className="btn btn-accent mt-1 w-full" onClick={() => api.createBackup(false, true)}><DatabaseBackup size={14} />Создать бэкап сейчас</button>
        <div className="mt-4 rounded-xl p-3" style={{ background: "var(--bg-3)" }}>
          <div className="text-[14px] font-extrabold">Копии в вашу папку</div>
          <div className="mb-2 text-[13px]" style={{ color: "var(--muted)" }}>
            {state.folder.status === "unsupported" ? "Этот браузер не умеет писать в папку. Скачивайте копию кнопкой выше."
              : state.folder.status === "none" ? "Выберите папку, например в «Документах»: копия будет обновляться после каждого изменения."
              : `Папка «${state.folder.name}»` + (state.folder.savedAt ? ` · записано ${relTime(state.folder.savedAt)}` : state.folder.status === "ready" ? " · подключена" : " · нет доступа")}
          </div>
          <div className="flex flex-wrap gap-2">
            {!isDesktop && state.folder.status !== "unsupported" && <button className="btn btn-outline" onClick={() => void api.folderAction("pick")}>Выбрать папку</button>}
            {state.folder.status === "locked" && <button className="btn btn-accent" onClick={() => void api.folderAction("unlock")}>Разрешить доступ</button>}
            <label className="btn btn-outline">
              Восстановить из файла
              <input type="file" accept=".json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) restoreFrom(await f.text()); }} />
            </label>
          </div>
          <div className="mt-2 text-[12px]" style={{ color: "var(--faint)" }}>Восстановление заменяет текущий список. Ctrl+Z возвращает его.</div>
        </div>
        {state.backups.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="label">Копии в памяти · {state.backups.length} из {s.backupKeep}</span>
              <span className="text-[11.5px]" style={{ color: "var(--faint)" }}>хранятся последние {s.backupKeep}</span>
            </div>
            <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
              {state.backups.map((b) => (
                <div key={b.id} className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12.5px]" style={{ borderColor: "var(--line)" }}>
                  <HardDrive size={11} style={{ color: "var(--faint)" }} />
                  <span className="font-mono">{relTime(b.at)}</span>
                  <span className="chip" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>{b.auto ? "auto" : "manual"}</span>
                  <span className="ml-auto font-mono text-[12px]" style={{ color: "var(--faint)" }}>{Math.round(b.size / 1024)} КБ</span>
                  <button className="btn btn-ghost !h-6 !px-2 !text-[12px]" onClick={() => restoreBackup(b.id)}>Восстановить</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card icon={<Database size={16} />} title="Данные" sub="импорт и экспорт — только локальные файлы">
        <div className="label mb-2">Экспорт</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-outline" onClick={() => { download("fokus-export.json", toJSON(state), "application/json"); api.toast("JSON экспортирован", "ok"); }}><Download size={13} />JSON</button>
          <button className="btn btn-outline" onClick={() => { download("fokus-tasks.csv", toCSV(state.tasks, state.projects), "text/csv"); api.toast("CSV экспортирован", "ok"); }}><Download size={13} />CSV</button>
          <button className="btn btn-outline" onClick={() => { download("fokus-tasks.md", toMarkdown(state.tasks, state.projects), "text/markdown"); api.toast("Markdown экспортирован", "ok"); }}><Download size={13} />Markdown</button>
        </div>
        <div className="label mb-2 mt-4">Импорт</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-outline" onClick={() => pickImport("native")}><Upload size={13} />Фокус JSON</button>
          <button className="btn btn-outline" onClick={() => pickImport("csv")}><Upload size={13} />Таблица CSV</button>
          <button className="btn btn-outline" onClick={() => pickImport("todoist")}><Upload size={13} />Todoist</button>
          <button className="btn btn-outline" onClick={() => pickImport("trello")}><Upload size={13} />Trello</button>
          <button className="btn btn-outline" onClick={() => pickImport("notion")}><Upload size={13} />Notion CSV</button>
          <button className="btn btn-outline" onClick={() => pickImport("things")}><Upload size={13} />Things</button>
        </div>
        <div className="mt-2 text-[12px]" style={{ color: "var(--faint)" }}>
          CSV общего вида понимает колонки Title, Status, Priority (P1–P4 или 1–4), Due, Project, Tags, Notes, Estimate, Completed, Reschedule_count.
          Импорт добавляет задачи к текущим и пропускает уже существующие по id.
        </div>
      </Card>

      {isDesktop && (
        <Card icon={<RefreshCw size={16} />} title="Обновления" sub="новая версия ставится поверх, данные сохраняются">
          <Row
            label="Проверить обновления"
            sub="Приложение также проверяет обновления при запуске и по таймеру"
            control={
              <button className="btn btn-outline !h-8 !text-[13px]" disabled={checkingUpd}
                onClick={() => { if (checkingUpd) return; setCheckingUpd(true); void checkForUpdates().finally(() => setCheckingUpd(false)); }}>
                <RefreshCw size={13} className={checkingUpd ? "animate-spin" : undefined} />{checkingUpd ? "Проверяю…" : "Проверить"}
              </button>
            }
          />
        </Card>
      )}

      <button className="btn btn-ghost xl:col-span-2" onClick={() => api.navigate({ kind: "architecture" })}>Для разработчика: архитектура версии на Rust</button>

      <Card icon={<Trash2 size={16} />} title="Опасная зона" sub="мягкое удаление обратимо, очистка — нет">
        <Row label={`Корзина · ${deletedCount} задач`} sub="удалённые задачи" control={
          <button className="btn btn-danger !h-8 !text-[13px]" disabled={!deletedCount} style={!deletedCount ? { opacity: 0.4 } : undefined}
            onClick={() => dispatch({ type: "task/purge" })}>
            <Trash2 size={12} />Очистить
          </button>
        } />
        <Row label="Примеры задач" sub="добавить, чтобы попробовать приложение" control={
          state.tasks.some((t) => t.demo)
            ? <button className="btn btn-outline" onClick={() => dispatch({ type: "demo/remove" })}>Убрать</button>
            : <button className="btn btn-outline" onClick={() => dispatch({ type: "demo/load" })}>Добавить</button>
        } />
        <Row label="Удалить все задачи" sub="вместе с историей таймера" control={
          confirmReset ? (
            <div className="flex gap-1.5">
              <button className="btn btn-danger" onClick={() => { dispatch({ type: "clear" }); setConfirmReset(false); }}>Точно</button>
              <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Нет</button>
            </div>
          ) : <button className="btn btn-danger" onClick={() => setConfirmReset(true)}>Удалить</button>
        } />
      </Card>
    </div>
  );
}