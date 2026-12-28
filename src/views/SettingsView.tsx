import { storage } from "../utils/storage";
import React, { useMemo, useRef, useState } from "react";
import {
  Palette, Timer, Mic, Bell, Database, Download, Upload, DatabaseBackup, Trash2, HardDrive, Check, RefreshCw,
  SlidersHorizontal, Sparkles,
} from "lucide-react";
import { useStore } from "../store";
import { ACCENTS } from "../types";
import DesktopCard from "../components/DesktopCard";
import { isDesktop, invoke, checkForUpdates } from "../desktop";
import { Toggle } from "../components/ui";
import { download, toJSON, toCSV, toMarkdown, importNative, importTodoist, importTrello, importNotionCSV, importGenericCSV, importThings } from "../utils/io";
import { relTime } from "../utils/date";
import MicTest from "../components/MicTest";
import { playChime } from "../utils/sound";

type ImportMode = "native" | "csv" | "todoist" | "trello" | "notion" | "things";
type Tab = "appearance" | "pomodoro" | "voice" | "notify" | "data" | "system";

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
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full"
      style={{ accentColor: "var(--accent)" }}
    />
  </div>
);

const Card = ({ icon, title, sub, children, className = "" }: { icon: React.ReactNode; title: string; sub: string; children: React.ReactNode; className?: string }) => (
  <section className={`card anim-rise p-5 ${className}`} aria-label={title}>
    <div className="mb-4 flex items-center gap-3">
      <span className="grid h-9 w-9 flex-none place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--accent) 12%, transparent)", color: "var(--accent-text)" }}>{icon}</span>
      <div className="min-w-0">
        <h2 className="font-display text-[14.5px] font-bold">{title}</h2>
        <div className="text-[12px]" style={{ color: "var(--muted)" }}>{sub}</div>
      </div>
    </div>
    {children}
  </section>
);

const Row = ({ label, sub, control }: { label: string; sub?: string; control: React.ReactNode }) => (
  <div className="flex items-center gap-3 py-2">
    <div className="min-w-0 flex-1">
      <div className="text-[14px] font-medium">{label}</div>
      {sub && <div className="mt-0.5 text-[12px] leading-snug" style={{ color: "var(--muted)" }}>{sub}</div>}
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
  const [tab, setTab] = useState<Tab>("appearance");

  const tabs = useMemo(() => {
    const list: { id: Tab; label: string; icon: React.ReactNode }[] = [
      { id: "appearance", label: "Вид и план", icon: <Palette size={15} /> },
      { id: "pomodoro", label: "Помодоро", icon: <Timer size={15} /> },
      { id: "voice", label: "Голос", icon: <Mic size={15} /> },
      { id: "notify", label: "Напоминания", icon: <Bell size={15} /> },
      { id: "data", label: "Данные", icon: <Database size={15} /> },
    ];
    if (isDesktop) list.push({ id: "system", label: "Система", icon: <RefreshCw size={15} /> });
    return list;
  }, []);

  const onTabKey = (e: React.KeyboardEvent, idx: number) => {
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
  const capH = Math.floor(s.dayCapacityMin / 60);
  const capM = s.dayCapacityMin % 60;

  return (
    <div className="pb-10">
      <input ref={fileRef} type="file" className="hidden" aria-hidden="true" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0] ?? null)} />

      {isDesktop && <div className="mb-4"><DesktopCard /></div>}

      <div className="seg mb-4 w-full flex-wrap sm:w-auto" role="tablist" aria-label="Разделы настроек">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            id={`settings-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={tab === t.id ? `settings-panel-${t.id}` : undefined}
            tabIndex={tab === t.id ? 0 : -1}
            className="tab-btn"
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      <div
        id={`settings-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`settings-tab-${tab}`}
        className="grid items-start gap-4 xl:grid-cols-2"
      >
        {tab === "appearance" && (
          <>
            <Card icon={<Sparkles size={16} />} title="Внешний вид" sub="тема, акцент и эффекты применяются мгновенно">
              <Row
                label="Тема"
                control={
                  <div className="seg">
                    {(["dark", "light"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className="seg-btn !h-8"
                        aria-pressed={s.theme === t}
                        onClick={() => set({ theme: t })}
                      >
                        {t === "dark" ? "Тёмная" : "Светлая"}
                      </button>
                    ))}
                  </div>
                }
              />
              <div className="mt-1">
                <div className="mb-2 text-[14px] font-medium">Акцент</div>
                <div className="flex flex-wrap gap-2">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      title={a.name}
                      aria-label={`Акцент: ${a.name}`}
                      aria-pressed={s.accent === a.id}
                      className="grid h-9 w-9 place-items-center rounded-full transition-transform hover:scale-110"
                      style={{ background: a.hex, boxShadow: s.accent === a.id ? `0 0 0 2px var(--bg), 0 0 0 4px ${a.hex}` : "none" }}
                      onClick={() => set({ accent: a.id })}
                    >
                      {s.accent === a.id && <Check size={14} style={{ color: a.ink }} />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-2">
                <Row
                  label="Liquid Glass"
                  sub="стеклянные поверхности с размытием, бликами и лёгкой полупрозрачностью; выключите для плотных"
                  control={<Toggle checked={s.glass} onChange={(v) => set({ glass: v })} label="Liquid Glass" />}
                />
                <Row label="Доска и таймлайн" sub="дополнительные виды задач (включены по умолчанию)" control={<Toggle checked={s.extraViews} onChange={(v) => set({ extraViews: v })} label="Доска и таймлайн" />} />
                <Row label="Достижения и серии" sub="счётчик дней, карта активности, награды" control={<Toggle checked={s.gamification} onChange={(v) => set({ gamification: v })} label="Достижения и серии" />} />
                <Row
                  label="Звуковые эффекты"
                  sub="мягкие стеклянные отклики: задачи, помодоро, напоминания"
                  control={
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="btn btn-outline !h-8 !px-2.5 !text-[12px]"
                        disabled={!s.sound}
                        onClick={() => playChime()}
                        title="Прослушать звук"
                      >
                        Прослушать
                      </button>
                      <Toggle checked={s.sound} onChange={(v) => set({ sound: v })} label="Звуковые эффекты" />
                    </div>
                  }
                />
              </div>
            </Card>

            <Card icon={<SlidersHorizontal size={16} />} title="Планирование" sub="ориентир для обзора и загрузки дня">
              <div className="space-y-4">
                <Slider label="Доступное время на день" value={s.dayCapacityMin} min={60} max={720} step={30} unit="мин" onChange={(v) => set({ dayCapacityMin: v })} />
                <div className="rounded-xl p-3 text-[13px] leading-relaxed" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
                  Сейчас это {capH} ч {capM} мин. В «Обзоре» сумма оценок задач, запланированных на сегодня, сравнивается с этим временем: если оценок больше — день перегружен, и часть задач лучше перенести.
                </div>
                <div className="text-[12px]" style={{ color: "var(--faint)" }}>
                  Оценка ставится у задачи в редакторе (поле «Оценка, мин»). Задачи без оценки в загрузку не входят, но учитываются в количестве.
                </div>
              </div>
            </Card>
          </>
        )}

        {tab === "pomodoro" && (
          <Card icon={<Timer size={16} />} title="Помодоро" sub="отрезки работы и перерывы" className="xl:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <Slider label="Фокус" value={s.focusMin} min={5} max={60} unit="мин" onChange={(v) => set({ focusMin: v })} />
              <Slider label="Короткий перерыв" value={s.breakMin} min={1} max={15} step={1} unit="мин" onChange={(v) => set({ breakMin: v })} />
              <Slider label="Длинный перерыв" value={s.longBreakMin} min={5} max={30} unit="мин" onChange={(v) => set({ longBreakMin: v })} />
              <Row
                label="Циклов до длинного перерыва"
                control={
                  <div className="flex items-center gap-2">
                    <button type="button" className="icon-btn !h-8 !w-8 border" style={{ borderColor: "var(--line)" }} aria-label="Меньше циклов" onClick={() => set({ cyclesBeforeLong: Math.max(2, s.cyclesBeforeLong - 1) })}>−</button>
                    <span className="w-6 text-center font-mono text-[14px] font-bold">{s.cyclesBeforeLong}</span>
                    <button type="button" className="icon-btn !h-8 !w-8 border" style={{ borderColor: "var(--line)" }} aria-label="Больше циклов" onClick={() => set({ cyclesBeforeLong: Math.min(8, s.cyclesBeforeLong + 1) })}>+</button>
                  </div>
                }
              />
            </div>
            <div className="mt-3 text-[12px]" style={{ color: "var(--faint)" }}>
              Таймер живёт внизу боковой панели: «Старт», пауза и режим фокуса. Сессии фокуса попадают в аналитику и время проекта.
            </div>
          </Card>
        )}

        {tab === "voice" && (
          <Card icon={<Mic size={16} />} title="Голос" sub="распознавание речи" className="xl:col-span-2">
            <div className="grid gap-x-6 md:grid-cols-2">
              <div>
                <Row
                  label="Язык распознавания"
                  control={
                    <select className="input !w-[130px]" aria-label="Язык распознавания" value={s.whisperLang} onChange={(e) => set({ whisperLang: e.target.value as "ru" | "en" })}>
                      <option value="ru">Русский</option>
                      <option value="en">English</option>
                    </select>
                  }
                />
                {isDesktop && (
                  <>
                    <Row
                      label="Модель Whisper"
                      sub="точнее — медленнее и больше по размеру; скачается при выборе"
                      control={
                        <select className="input !w-[170px]" aria-label="Модель Whisper" value={s.whisperModel} onChange={(e) => set({ whisperModel: e.target.value as "tiny" | "base" | "small" })}>
                          <option value="tiny">Tiny · ~75 МБ</option>
                          <option value="base">Base · ~145 МБ</option>
                          <option value="small">Small · ~470 МБ</option>
                        </select>
                      }
                    />
                    <Row label="Веб-фолбэк" sub="если Whisper не справился — пробовать распознавание браузера (нужен интернет)" control={<Toggle checked={s.voiceFallback} onChange={(v) => set({ voiceFallback: v })} label="Веб-фолбэк" />} />
                  </>
                )}
                <Row
                  label="Свободные руки"
                  sub="Сказать «Фокус», замолчать на 5 секунд — команда выполнится"
                  control={
                    <Toggle
                      checked={s.handsFree}
                      label="Свободные руки"
                      onChange={(v) => {
                        set({ handsFree: v });
                        if (v) api.toast("Свободные руки включены. Скажи «Фокус»…", "ok");
                      }}
                    />
                  }
                />
                {s.handsFree && (
                  <Row
                    label="Пауза после фразы"
                    sub="сколько ждать тишины перед распознаванием"
                    control={
                      <select className="input !w-[110px]" aria-label="Пауза после фразы" value={s.wakeSilenceSec} onChange={(e) => set({ wakeSilenceSec: Number(e.target.value) })}>
                        <option value={3}>3 сек</option>
                        <option value={5}>5 сек</option>
                        <option value={8}>8 сек</option>
                      </select>
                    }
                  />
                )}
              </div>
              <div>
                <div className="label mb-1.5">Проверка микрофона</div>
                <MicTest />
                <div className="mt-3 rounded-xl px-3 py-2.5 text-[13px] leading-relaxed" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
                  {isDesktop ? "Голос распознаётся на этом компьютере, без интернета." : "Голос распознаёт сам браузер. Для этого нужен интернет, а запись может передаваться на серверы Microsoft или Google. Ввод текстом работает без сети."}
                </div>
              </div>
            </div>
          </Card>
        )}

        {tab === "notify" && (
          <>
            <Card icon={<Bell size={16} />} title="Напоминания" sub="уведомления Windows и повтор о просрочке">
              <Row label="Нативные уведомления" sub="по дедлайнам, точному времени и повтору о просрочке" control={<Toggle checked={s.notifications} onChange={(v) => set({ notifications: v })} label="Нативные уведомления" />} />
              <Row
                label="Проверка"
                sub="показать тестовое уведомление с кнопками действий"
                control={
                  <button type="button" className="btn btn-outline !h-8 !text-[13px]" onClick={() => { if (isDesktop) void invoke("test_notification"); else api.toast("Тестовое уведомление: всё работает", "info"); }}>
                    Проверить уведомление
                  </button>
                }
              />
              <div className="mt-2 rounded-xl p-3 text-[13px] leading-relaxed" style={{ background: "var(--bg-3)", color: "var(--muted)" }}>
                В уведомлении доступны действия «Готово», «+15 минут», «Завтра» и открытие задачи. Точное напоминание и повтор о просрочке задаются в редакторе задачи, в блоке «Напоминания».
              </div>
            </Card>

            <Card icon={<DatabaseBackup size={16} />} title="Резервные копии" sub="в памяти приложения и в вашей папке">
              <Row label="Автобэкап" sub={`каждые ${s.backupEveryH} ч в памяти приложения`} control={<Toggle checked={s.autoBackup} onChange={(v) => set({ autoBackup: v })} label="Автобэкап" />} />
              <Row
                label="Интервал"
                control={
                  <select className="input !w-[120px]" aria-label="Интервал автобэкапа" value={s.backupEveryH} onChange={(e) => set({ backupEveryH: Number(e.target.value) })}>
                    <option value={6}>6 часов</option>
                    <option value={12}>12 часов</option>
                    <option value={24}>24 часа</option>
                    <option value={72}>3 дня</option>
                  </select>
                }
              />
              <Row
                label="Хранить копий"
                sub={`сейчас в памяти: ${state.backups.length} из ${s.backupKeep}; старые удаляются автоматически`}
                control={
                  <select className="input !w-[110px]" aria-label="Хранить копий" value={s.backupKeep} onChange={(e) => set({ backupKeep: Number(e.target.value) })}>
                    {[5, 10, 20, 50, 100, 200].map((n) => <option key={n} value={n}>{n} шт.</option>)}
                  </select>
                }
              />
              <button type="button" className="btn btn-accent mt-1 w-full" onClick={() => api.createBackup(false, true)}><DatabaseBackup size={14} />Создать бэкап сейчас</button>
              <div className="mt-4 rounded-xl p-3" style={{ background: "var(--bg-3)" }}>
                <div className="text-[14px] font-extrabold">Копии в вашу папку</div>
                <div className="mb-2 text-[13px]" style={{ color: "var(--muted)" }}>
                  {state.folder.status === "unsupported"
                    ? "Этот браузер не умеет писать в папку. Скачивайте копию кнопкой выше."
                    : state.folder.status === "none"
                    ? "Выберите папку, например в «Документах»: копия будет обновляться после каждого изменения."
                    : `Папка «${state.folder.name}»` + (state.folder.savedAt ? ` · записано ${relTime(state.folder.savedAt)}` : state.folder.status === "ready" ? " · подключена" : " · нет доступа")}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!isDesktop && state.folder.status !== "unsupported" && <button type="button" className="btn btn-outline" onClick={() => void api.folderAction("pick")}>Выбрать папку</button>}
                  {state.folder.status === "locked" && <button type="button" className="btn btn-accent" onClick={() => void api.folderAction("unlock")}>Разрешить доступ</button>}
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
                        <button type="button" className="btn btn-ghost !h-6 !px-2 !text-[12px]" onClick={() => restoreBackup(b.id)}>Восстановить</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </>
        )}

        {tab === "data" && (
          <>
            <Card icon={<Database size={16} />} title="Данные" sub="импорт и экспорт — только локальные файлы">
              <div className="label mb-2">Экспорт</div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-outline" onClick={() => { download("fokus-export.json", toJSON(state), "application/json"); api.toast("JSON экспортирован", "ok"); }}><Download size={13} />JSON</button>
                <button type="button" className="btn btn-outline" onClick={() => { download("fokus-tasks.csv", toCSV(state.tasks, state.projects), "text/csv"); api.toast("CSV экспортирован", "ok"); }}><Download size={13} />CSV</button>
                <button type="button" className="btn btn-outline" onClick={() => { download("fokus-tasks.md", toMarkdown(state.tasks, state.projects), "text/markdown"); api.toast("Markdown экспортирован", "ok"); }}><Download size={13} />Markdown</button>
              </div>
              <div className="label mb-2 mt-4">Импорт</div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-outline" onClick={() => pickImport("native")}><Upload size={13} />Фокус JSON</button>
                <button type="button" className="btn btn-outline" onClick={() => pickImport("csv")}><Upload size={13} />Таблица CSV</button>
                <button type="button" className="btn btn-outline" onClick={() => pickImport("todoist")}><Upload size={13} />Todoist</button>
                <button type="button" className="btn btn-outline" onClick={() => pickImport("trello")}><Upload size={13} />Trello</button>
                <button type="button" className="btn btn-outline" onClick={() => pickImport("notion")}><Upload size={13} />Notion CSV</button>
                <button type="button" className="btn btn-outline" onClick={() => pickImport("things")}><Upload size={13} />Things</button>
              </div>
              <div className="mt-2 text-[12px] leading-relaxed" style={{ color: "var(--faint)" }}>
                CSV общего вида понимает колонки Title, Status, Priority (P1–P4 или 1–4), Due, Project, Tags, Notes, Estimate, Completed, Reschedule_count.
                Импорт добавляет задачи к текущим и пропускает уже существующие по id.
              </div>
            </Card>

            <Card icon={<Trash2 size={16} />} title="Опасная зона" sub="мягкое удаление обратимо, очистка — нет">
              <Row
                label={`Корзина · ${deletedCount} задач`}
                sub="удалённые задачи"
                control={
                  <button
                    type="button"
                    className="btn btn-danger !h-8 !text-[13px]"
                    disabled={!deletedCount}
                    style={!deletedCount ? { opacity: 0.4 } : undefined}
                    onClick={() => dispatch({ type: "task/purge" })}
                  >
                    <Trash2 size={12} />Очистить
                  </button>
                }
              />
              <Row
                label="Примеры задач"
                sub="добавить, чтобы попробовать приложение"
                control={
                  state.tasks.some((t) => t.demo)
                    ? <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: "demo/remove" })}>Убрать</button>
                    : <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: "demo/load" })}>Добавить</button>
                }
              />
              <Row
                label="Удалить все задачи"
                sub="вместе с историей таймера"
                control={
                  confirmReset ? (
                    <div className="flex gap-1.5">
                      <button type="button" className="btn btn-danger" onClick={() => { dispatch({ type: "clear" }); setConfirmReset(false); }}>Точно</button>
                      <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Нет</button>
                    </div>
                  ) : (
                    <button type="button" className="btn btn-danger" onClick={() => setConfirmReset(true)}>Удалить</button>
                  )
                }
              />
            </Card>

            <button type="button" className="btn btn-ghost xl:col-span-2" onClick={() => api.navigate({ kind: "architecture" })}>Для разработчика: архитектура версии на Rust</button>
          </>
        )}

        {tab === "system" && isDesktop && (
          <Card icon={<RefreshCw size={16} />} title="Обновления" sub="новая версия ставится поверх, данные сохраняются" className="xl:col-span-2">
            <Row
              label="Проверить обновления"
              sub="Приложение также проверяет обновления при запуске и по таймеру"
              control={
                <button
                  type="button"
                  className="btn btn-outline !h-8 !text-[13px]"
                  disabled={checkingUpd}
                  onClick={() => { if (checkingUpd) return; setCheckingUpd(true); void checkForUpdates().finally(() => setCheckingUpd(false)); }}
                >
                  <RefreshCw size={13} className={checkingUpd ? "animate-spin" : undefined} />{checkingUpd ? "Проверяю…" : "Проверить"}
                </button>
              }
            />
          </Card>
        )}
      </div>
    </div>
  );
}
