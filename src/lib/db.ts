import type { AppData } from "./types";

const DB_NAME = "purchase-log";
const STORE = "state";
const KEY = "app-data";
const LS_KEY = "purchase-log:app-data";

const EMPTY: AppData = { products: [], purchases: [] };

function hasIDB() {
  return typeof indexedDB !== "undefined";
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function sanitize(raw: unknown): AppData {
  const data = raw as Partial<AppData> | null | undefined;
  if (!data || !Array.isArray(data.products) || !Array.isArray(data.purchases)) return EMPTY;
  return { products: data.products, purchases: data.purchases };
}

export async function loadData(): Promise<AppData> {
  if (typeof window === "undefined") return EMPTY;
  if (hasIDB()) {
    try {
      const db = await openDB();
      const value = await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(STORE, "readonly");
        const req = tx.objectStore(STORE).get(KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (value) return sanitize(value);
    } catch {
      /* fall through to localStorage */
    }
  }
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? sanitize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

export async function saveData(data: AppData): Promise<void> {
  if (typeof window === "undefined") return;
  if (hasIDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(data, KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      return;
    } catch {
      /* fall through */
    }
  }
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch {
    /* storage full — ignore */
  }
}
