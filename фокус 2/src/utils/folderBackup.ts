/* Копии в папку пользователя (File System Access API, Edge/Chrome).
   IndexedDB нужна только чтобы запомнить выбранную папку. */
export type FolderStatus = "unsupported" | "none" | "locked" | "ready" | "error";
export interface Folder { status: FolderStatus; name: string; savedAt: number | null }

import { invoke, isDesktop } from "../desktop";

type Handle = any;
let cached: Handle = null;

const supported = () => typeof window !== "undefined" && "showDirectoryPicker" in window && "indexedDB" in window;

function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("fokus-fs", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const req = fn(open.result.transaction("kv", mode).objectStore("kv"));
      req.onsuccess = () => { resolve(req.result); open.result.close(); };
      req.onerror = () => reject(req.error);
    };
  });
}

async function describe(): Promise<Folder> {
  if (!cached) return { status: "none", name: "", savedAt: null };
  const p = await cached.queryPermission({ mode: "readwrite" });
  return { status: p === "granted" ? "ready" : "locked", name: cached.name, savedAt: null };
}

export async function loadFolder(): Promise<Folder> {
  // в приложении копии пишутся сами, выбирать ничего не нужно
  if (isDesktop) return { status: "ready", name: "Документы\\Fokus", savedAt: null };
  if (!supported()) return { status: "unsupported", name: "", savedAt: null };
  try {
    cached = (await idb("readonly", (s) => s.get("dir"))) ?? null;
    return await describe();
  } catch {
    return { status: "none", name: "", savedAt: null };
  }
}

export async function pickFolder(): Promise<Folder> {
  cached = await (window as any).showDirectoryPicker({ mode: "readwrite" });
  await idb("readwrite", (s) => s.put(cached, "dir"));
  return describe();
}

export async function unlockFolder(): Promise<Folder> {
  if (cached) await cached.requestPermission({ mode: "readwrite" });
  return describe();
}

export async function writeToFolder(file: string, data: string): Promise<void> {
  if (isDesktop) { await invoke("write_backup", { name: file, data }); return; }
  const handle = await cached.getFileHandle(file, { create: true });
  const stream = await handle.createWritable();
  await stream.write(data);
  await stream.close();
}