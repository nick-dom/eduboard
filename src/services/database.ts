import type { Board, Folder } from "@/types/board";
import type { Material, MaterialFolder } from "@/types/material";

/** IndexedDB é a fonte única de verdade; o cache torna as leituras do editor síncronas. */
export const SCENE_PREFIX = "eduboard:scene:";
const DB_NAME = "eduboard";
const DB_VERSION = 3;
const STORES = ["scenes", "boards", "folders", "materials", "materialFolders"] as const;
type StoreName = (typeof STORES)[number];

const caches: Record<StoreName, Map<string, unknown>> = {
  scenes: new Map(), boards: new Map(), folders: new Map(), materials: new Map(), materialFolders: new Map(),
};
let database: Promise<IDBDatabase> | undefined;
let starting: Promise<void> | undefined;
const browser = () => typeof window !== "undefined";

function open(): Promise<IDBDatabase> {
  if (!browser()) return Promise.reject(new Error("IndexedDB está disponível apenas no navegador."));
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("Este navegador não oferece IndexedDB."));
  if (database) return database;
  database = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      STORES.forEach((name) => { if (!db.objectStoreNames.contains(name)) db.createObjectStore(name); });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Falha ao abrir o IndexedDB."));
    request.onblocked = () => reject(new Error("Feche outras abas do EduBoard e recarregue a página."));
  }).catch((error) => { database = undefined; throw error; });
  return database;
}

async function readAll(name: StoreName): Promise<[string, unknown][]> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = db.transaction(name, "readonly").objectStore(name).openCursor();
    const entries: [string, unknown][] = [];
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return resolve(entries);
      entries.push([String(cursor.key), cursor.value]);
      cursor.continue();
    };
  });
}

async function write(name: StoreName, key: string, value: unknown): Promise<void> {
  const db = await open();
  const transaction = db.transaction(name, "readwrite");
  transaction.objectStore(name).put(value, key);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error);
  });
}

async function remove(name: StoreName, key: string): Promise<void> {
  const db = await open();
  const transaction = db.transaction(name, "readwrite");
  transaction.objectStore(name).delete(key);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error);
  });
}

function legacyBoards(): Board[] {
  if (!browser()) return [];
  try {
    const raw = localStorage.getItem("eduboard:boards");
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { state?: { boards?: Board[] } } | Board[];
    return Array.isArray(parsed) ? parsed : parsed.state?.boards ?? [];
  } catch { return []; }
}

async function migrateLegacy() {
  if (!browser()) return;
  try {
    const oldScenes = Object.keys(localStorage).filter((key) => key.startsWith(SCENE_PREFIX));
    for (const key of oldScenes) {
      const value = localStorage.getItem(key);
      if (value !== null && !caches.scenes.has(key)) await write("scenes", key, value);
      caches.scenes.set(key, value ?? "[]");
    }
    for (const board of legacyBoards()) {
      if (board.id && !caches.boards.has(board.id)) {
        await write("boards", board.id, board);
        caches.boards.set(board.id, board);
      }
    }
    // Remove as cópias antigas somente depois de todas as gravações terem
    // terminado; assim um quadro excluído não é recriado na próxima carga.
    oldScenes.forEach((key) => localStorage.removeItem(key));
    localStorage.removeItem("eduboard:boards");
  } catch {
    // Se o localStorage estiver bloqueado, o IndexedDB ainda pode funcionar.
  }
}

export function initialize(): Promise<void> {
  if (!browser()) return Promise.resolve();
  if (starting) return starting;
  starting = (async () => {
    const entries = await Promise.all(STORES.map((name) => readAll(name)));
    STORES.forEach((name, index) => {
      caches[name].clear();
      entries[index].forEach(([key, value]) => caches[name].set(key, value));
    });
    await migrateLegacy();
    void navigator.storage?.persist?.().catch(() => {});
  })().catch((error) => { starting = undefined; throw error; });
  return starting;
}

export function cached<T>(name: StoreName, key: string): T | null {
  return (caches[name].get(key) as T | undefined) ?? null;
}
export function cachePut<T>(name: StoreName, key: string, value: T): void { caches[name].set(key, value); }
export function cacheDelete(name: StoreName, key: string): void { caches[name].delete(key); }

export async function saveBoard(board: Board): Promise<void> {
  cachePut("boards", board.id, board); if (browser()) await write("boards", board.id, board);
}
export async function deleteBoard(id: string): Promise<void> {
  cacheDelete("boards", id); if (browser()) await remove("boards", id);
}
export async function loadBoards(): Promise<Board[]> {
  await initialize(); return [...caches.boards.values()] as Board[];
}
export async function saveFolder(folder: Folder): Promise<void> {
  cachePut("folders", folder.id, folder); if (browser()) await write("folders", folder.id, folder);
}
export async function deleteFolder(id: string): Promise<void> {
  cacheDelete("folders", id); if (browser()) await remove("folders", id);
}
export async function loadFolders(): Promise<Folder[]> {
  await initialize(); return [...caches.folders.values()] as Folder[];
}
export async function writeScene(key: string, value: string): Promise<void> {
  cachePut("scenes", key, value); if (browser()) await write("scenes", key, value);
}
export async function deleteScene(key: string): Promise<void> {
  cacheDelete("scenes", key); if (browser()) await remove("scenes", key);
}

export async function saveMaterial(material: Material): Promise<void> {
  cachePut("materials", material.id, material); if (browser()) await write("materials", material.id, material);
}
export async function deleteMaterial(id: string): Promise<void> {
  cacheDelete("materials", id); if (browser()) await remove("materials", id);
}
export async function loadMaterials(): Promise<Material[]> {
  await initialize(); return [...caches.materials.values()] as Material[];
}
export async function saveMaterialFolder(folder: MaterialFolder): Promise<void> {
  cachePut("materialFolders", folder.id, folder); if (browser()) await write("materialFolders", folder.id, folder);
}
export async function deleteMaterialFolder(id: string): Promise<void> {
  cacheDelete("materialFolders", id); if (browser()) await remove("materialFolders", id);
}
export async function loadMaterialFolders(): Promise<MaterialFolder[]> {
  await initialize(); return [...caches.materialFolders.values()] as MaterialFolder[];
}
