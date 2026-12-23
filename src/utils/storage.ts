/* localStorage может быть запрещён (песочница предпросмотра, политика браузера):
   само обращение к нему бросает исключение. Тогда работаем в памяти и предупреждаем. */
function probe(): Storage | null {
  try {
    const s = window.localStorage;
    s.getItem("fokus-probe");
    return s;
  } catch {
    return null;
  }
}

const real = () => probe();
const memory = new Map<string, string>();

export const storageAvailable = (): boolean => real() !== null;
export const storage = {
  getItem(key: string): string | null {
    const s = real();
    return s ? s.getItem(key) : memory.get(key) ?? null;
  },
  setItem(key: string, value: string): void {
    const s = real();
    if (s) s.setItem(key, value);
    else memory.set(key, value);
  },
};