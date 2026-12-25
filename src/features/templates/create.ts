import { pagesOf, sceneKey } from "@/features/canvas/model";
import { scenes } from "@/services/scenes";
import { useBoards } from "@/stores/boards";
import type { Template } from "./data";

// Grava uma cópia com ids novos; o modelo original nunca é alterado.
export async function createFromTemplate(t: Template) {
  const { add, update } = useBoards.getState();
  add(t.title);
  const id = useBoards.getState().boards[0].id;
  const pageIds = t.pages.map((_, i) => (i ? crypto.randomUUID() : id));
  await Promise.all(t.pages.map((els, i) => scenes.set(sceneKey(pageIds[i]), JSON.stringify(els.map((e) => ({ ...e, id: crypto.randomUUID(), x: e.x + 40, y: e.y + 30 }))))));
  update(id, { pageIds, pages: pagesOf({ id, pageIds }).length });
  return id;
}
