import { pagesOf, sceneKey } from "@/features/canvas/model";
import { scenes } from "@/services/scenes";
import { useBoards } from "@/stores/boards";
import type { Board } from "@/types/board";
import { parseBackup } from "./format";

export function toBackup(b: Board) {
  const pages = pagesOf(b).map((page) => {
    try {
      return JSON.parse(scenes.get(sceneKey(page)) ?? "[]");
    } catch {
      return [];
    }
  });
  return JSON.stringify({
    app: "eduboard",
    version: 1,
    name: b.name,
    background: b.background,
    folderId: b.folderId,
    pages,
  });
}

export function exportBoard(b: Board) {
  const url = URL.createObjectURL(new Blob([toBackup(b)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${b.name.replace(/[\\/:*?"<>|]/g, "-")}.eduboard.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Cria um quadro novo ou substitui o local de mesmo id, sem perder o original em caso de falha. */
export async function restore(text: string, id: string = crypto.randomUUID()) {
  const data = parseBackup(text);
  const ids = data.pages.map(() => crypto.randomUUID());
  try {
    await Promise.all(data.pages.map((els, index) => scenes.set(sceneKey(ids[index]), JSON.stringify(els))));
  } catch (error) {
    ids.forEach((page) => void scenes.remove(sceneKey(page)).catch(() => {}));
    throw error;
  }
  const old = useBoards.getState().boards.find((board) => board.id === id);
  if (old) pagesOf(old).forEach((page) => void scenes.remove(sceneKey(page)).catch(() => {}));
  const now = new Date().toISOString();
  const board: Board = {
    id,
    name: data.name,
    background: data.background,
    folderId: data.folderId,
    favorite: old?.favorite ?? false,
    pages: ids.length,
    pageIds: ids,
    createdAt: old?.createdAt ?? now,
    updatedAt: now,
  };
  useBoards.getState().replaceBoard(board);
}

export const importBoard = async (file: File) => restore(await file.text());
