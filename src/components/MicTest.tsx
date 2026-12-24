import { useCallback, useEffect, useRef, useState } from "react";

export default function MicTest() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>("");
  const [level, setLevel] = useState(0);
  const [monitoring, setMonitoring] = useState(false);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopMonitor = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    setLevel(0);
    setMonitoring(false);
  }, []);

  // 1. Список микрофонов — один раз при монтировании
  useEffect(() => {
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

  // 2. Запуск мониторинга уровня
  const startMonitor = useCallback(async (id: string) => {
    try {
      stopMonitor();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: id ? { deviceId: { exact: id } } : true,
      });
      streamRef.current = stream;

      const ctx = new AudioContext();
      if (ctx.state === "suspended") await ctx.resume().catch(() => {});
      ctxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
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

  // 3. Запись 5 секунд
  const startRecording = useCallback(() => {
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
    }, 5000);
  }, [audioUrl]);

  // 4. Остановка при размонтировании
  useEffect(() => {
    return () => stopMonitor();
  }, [stopMonitor]);

  // 5. Отзыв blob-URL при смене/размонтировании
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  return (
    <div className="space-y-3">
      <select
        className="input"
        value={deviceId}
        onChange={(e) => {
          setDeviceId(e.target.value);
          void startMonitor(e.target.value);
        }}
      >
        {devices.length === 0 && <option value="">Микрофоны не найдены</option>}
        {devices.map((d) => (
          <option key={d.deviceId} value={d.deviceId}>
            {d.label || `Микрофон ${d.deviceId.slice(0, 4)}`}
          </option>
        ))}
      </select>

      <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--bg-3)" }}>
        <div
          className="h-full transition-[width] duration-75"
          style={{
            width: `${Math.min(100, level * 100)}%`,
            background: level > 0.05 ? "var(--ok)" : "var(--accent)",
          }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn btn-outline" onClick={() => void startMonitor(deviceId)}>
          {monitoring ? "Перезапустить" : "Включить мониторинг"}
        </button>
        <button
          className="btn btn-accent"
          onClick={startRecording}
          disabled={recording || !monitoring}
        >
          {recording ? "Запись…" : "Записать 5 сек"}
        </button>
      </div>

      {audioUrl && (
        <audio controls src={audioUrl} className="w-full">
          Ваш браузер не поддерживает аудио.
        </audio>
      )}
    </div>
  );
}