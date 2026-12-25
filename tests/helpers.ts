import { expect, type Page } from "@playwright/test";

export async function readScenes(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("eduboard");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const store = db.transaction("scenes", "readonly").objectStore("scenes");
    const keys = await new Promise<string[]>((resolve, reject) => {
      const request = store.getAllKeys();
      request.onsuccess = () => resolve(request.result.map(String));
      request.onerror = () => reject(request.error);
    });
    const result: Record<string, unknown> = {};
    for (const key of keys) {
      result[key] = await new Promise((resolve, reject) => {
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    db.close();
    return result;
  });
}

export async function sceneElements(page: Page) {
  const scenes = await readScenes(page);
  return Object.values(scenes).flatMap((value) => {
    try { return JSON.parse(String(value)) as { id: string; type: string }[]; } catch { return []; }
  });
}

export async function createBoard(page: Page) {
  await page.goto("/dashboard");
  const create = page.getByRole("button", { name: "Criar quadro" });
  await expect(create).toBeEnabled();
  await create.click();
  await page.getByRole("link", { name: "Abrir", exact: true }).first().click();
  await expect(page.getByRole("application", { name: "Área do quadro branco" })).toBeVisible();
}

export async function draw(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
}
