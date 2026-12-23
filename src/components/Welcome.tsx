import { storage } from "../utils/storage";
import { useState } from "react";
import { CircleHelp, Plus, CircleCheck, SquareKanban, Timer, X } from "lucide-react";
import { useStore } from "../store";

const KEY = "fokus-welcome-hidden";

const STEPS = [
  { icon: <Plus size={18} />, title: "Добавьте задачу", text: "Напишите в поле ниже, например «Купить хлеб завтра в 18:00», и нажмите Enter." },
  { icon: <CircleCheck size={18} />, title: "Отмечайте готовое", text: "Кружок слева от задачи завершает её. Щелчок по самой задаче открывает детали." },
  { icon: <SquareKanban size={18} />, title: "Смотрите по-разному", text: "Сверху переключаются список и календарь. Доска и таймлайн включаются в настройках." },
  { icon: <Timer size={18} />, title: "Сосредоточьтесь", text: "Таймер внизу слева поможет работать отрезками по 25 минут." },
];

export default function Welcome() {
  const { state, dispatch } = useStore();
  const hasDemo = state.tasks.some((t) => t.demo);
  const [hidden, setHidden] = useState(() => storage.getItem(KEY) === "1");
  const show = (v: boolean) => { setHidden(!v); storage.setItem(KEY, v ? "0" : "1"); };

  if (hidden) {
    return (
      <div className="mb-2 flex justify-end">
        <button className="btn btn-ghost !h-8 !text-[13px]" onClick={() => show(true)}><CircleHelp size={15} />Как пользоваться</button>
      </div>
    );
  }

  return (
    <section className="card mb-4 p-4" aria-label="Как пользоваться">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-[16px] font-extrabold">Как пользоваться</h2>
        <button className="icon-btn ml-auto" onClick={() => show(false)} aria-label="Скрыть подсказку"><X size={16} /></button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((s) => (
          <div key={s.title} className="rounded-xl p-3" style={{ background: "var(--bg-3)" }}>
            <div className="mb-1 flex items-center gap-2 font-extrabold" style={{ color: "var(--accent-text)" }}>{s.icon}<span className="text-[14px]" style={{ color: "var(--text)" }}>{s.title}</span></div>
            <p className="text-[13px] leading-snug" style={{ color: "var(--muted)" }}>{s.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className="btn btn-accent" onClick={() => show(false)}>Понятно</button>
        {hasDemo && <button className="btn btn-outline" onClick={() => dispatch({ type: "demo/remove" })}>Убрать примеры</button>}
        {state.tasks.length === 0 && <button className="btn btn-outline" onClick={() => dispatch({ type: "demo/load" })}>Показать на примерах</button>}
      </div>
    </section>
  );
}