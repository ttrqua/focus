import { useEffect, useState } from "react";
import { invoke } from "../desktop";
import { useStore } from "../store";
import { Toggle, Kbd } from "./ui";

interface Status { autostart: boolean; hotkey_ok: boolean; voice_ready: boolean }

export default function DesktopCard() {
  const { api } = useStore();
  const [status, setStatus] = useState<Status | null>(null);
  const refresh = () => void invoke<Status>("desktop_status").then(setStatus).catch(() => {});
  useEffect(refresh, []);
  if (!status) return null;
  return (
    <div className="card space-y-3 p-5 xl:col-span-2">
      <h3 className="text-[15px] font-extrabold">Приложение Windows</h3>
      <div className="flex items-center gap-3">
        <span className="flex-1 text-[14px]">Запускать вместе с Windows (сразу в трее)</span>
        <Toggle checked={status.autostart} onChange={(enabled) => void invoke("set_autostart", { enabled }).then(refresh).catch(() => api.toast("Не удалось изменить автозапуск", "danger"))} label="Запускать вместе с Windows" />
      </div>
      <div className="text-[14px]">
        Новая задача из любой программы: <Kbd>Ctrl + Alt + N</Kbd>
        {!status.hotkey_ok && <b style={{ color: "var(--danger)" }}> — занято другой программой</b>}
      </div>
      <div className="text-[14px]">Распознавание речи: {status.voice_ready ? "Whisper, без интернета" : "файлы не найдены, переустановите приложение"}</div>
      <div className="text-[14px]" style={{ color: "var(--muted)" }}>Крестик сворачивает окно в трей. Копии задач лежат в «Документы\Fokus».</div>
    </div>
  );
}