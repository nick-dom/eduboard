import { create } from "zustand";
import { pagesOf, sceneKey } from "@/features/canvas/model";
import { scenes } from "@/services/scenes";
import {
  deleteBoard,
  deleteFolder,
  loadBoards,
  loadFolders,
  saveBoard,
  saveFolder,
} from "@/services/database";
import type { Board, Folder } from "@/types/board";

const copyScene = (from: string, to: string) => {
  const value = scenes.get(sceneKey(from));
  if (value !== null) void scenes.set(sceneKey(to), value).catch(() => {});
};

const persist = (board: Board) => {
  void saveBoard(board).catch(() => {});
};

const make = (name: string): Board => {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  return {
    id,
    name: name.trim() || "Quadro sem nome",
    favorite: false,
    pages: 1,
    pageIds: [id],
    background: "branco",
    createdAt: now,
    updatedAt: now,
  };
};

interface State {
  boards: Board[];
  folders: Folder[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  update: (id: string, p: Partial<Board>) => void;
  addPage: (id: string, at: number, copy: boolean) => void;
  removePage: (id: string, at: number) => void;
  add: (name: string) => void;
  rename: (id: string, name: string) => void;
  duplicate: (id: string) => void;
  remove: (id: string) => void;
  toggleFavorite: (id: string) => void;
  replaceBoard: (board: Board) => void;
  moveBoard: (id: string, folderId?: string) => void;
  addFolder: (name: string) => void;
  renameFolder: (id: string, name: string) => void;
  removeFolder: (id: string) => void;
}

export const useBoards = create<State>((set, get) => ({
  boards: [],
  folders: [],
  hydrated: false,
  hydrate: async () => {
    const [boards, folders] = await Promise.all([loadBoards(), loadFolders()]);
    set({
      boards: boards.map((board) => ({ ...board, pages: pagesOf(board).length })),
      folders,
      hydrated: true,
    });
  },
  update: (id, p) => set((state) => ({
    boards: state.boards.map((board) => {
      if (board.id !== id) return board;
      const next = { ...board, ...p, updatedAt: new Date().toISOString() };
      persist(next);
      return next;
    }),
  })),
  addPage: (id, at, copy) => set((state) => ({
    boards: state.boards.map((board) => {
      if (board.id !== id) return board;
      const ids = [...pagesOf(board)];
      const page = crypto.randomUUID();
      if (copy && ids[at]) copyScene(ids[at], page);
      ids.splice(at + 1, 0, page);
      const next = { ...board, pageIds: ids, pages: ids.length, updatedAt: new Date().toISOString() };
      persist(next);
      return next;
    }),
  })),
  removePage: (id, at) => set((state) => ({
    boards: state.boards.map((board) => {
      if (board.id !== id || pagesOf(board).length < 2) return board;
      const oldPage = pagesOf(board)[at];
      if (oldPage) void scenes.remove(sceneKey(oldPage)).catch(() => {});
      const ids = pagesOf(board).filter((_, index) => index !== at);
      const next = { ...board, pageIds: ids, pages: ids.length, updatedAt: new Date().toISOString() };
      persist(next);
      return next;
    }),
  })),
  add: (name) => {
    const board = make(name);
    set((state) => ({ boards: [board, ...state.boards] }));
    void scenes.set(sceneKey(board.id), "[]").catch(() => {});
    persist(board);
  },
  rename: (id, name) => {
    if (!name.trim()) return;
    set((state) => ({
      boards: state.boards.map((board) => {
        if (board.id !== id) return board;
        const next = { ...board, name: name.trim(), updatedAt: new Date().toISOString() };
        persist(next);
        return next;
      }),
    }));
  },
  duplicate: (id) => {
    const source = get().boards.find((board) => board.id === id);
    if (!source) return;
    const base = make(`${source.name} (cópia)`);
    const ids = pagesOf(source).map((_, index) => (index ? crypto.randomUUID() : base.id));
    pagesOf(source).forEach((page, index) => copyScene(page, ids[index]));
    const copy: Board = {
      ...base,
      pageIds: ids,
      pages: ids.length,
      background: source.background,
      folderId: source.folderId,
    };
    set((state) => ({ boards: [copy, ...state.boards] }));
    persist(copy);
  },
  remove: (id) => {
    const board = get().boards.find((item) => item.id === id);
    if (board) pagesOf(board).forEach((page) => void scenes.remove(sceneKey(page)).catch(() => {}));
    set((state) => ({ boards: state.boards.filter((item) => item.id !== id) }));
    void deleteBoard(id).catch(() => {});
  },
  toggleFavorite: (id) => set((state) => ({
    boards: state.boards.map((board) => {
      if (board.id !== id) return board;
      const next = { ...board, favorite: !board.favorite, updatedAt: new Date().toISOString() };
      persist(next);
      return next;
    }),
  })),
  replaceBoard: (board) => {
    set((state) => ({
      boards: [board, ...state.boards.filter((item) => item.id !== board.id)],
    }));
    persist(board);
  },
  moveBoard: (id, folderId) => get().update(id, { folderId }),
  addFolder: (name) => {
    if (!name.trim()) return;
    const folder: Folder = { id: crypto.randomUUID(), name: name.trim(), createdAt: new Date().toISOString() };
    set((state) => ({ folders: [...state.folders, folder] }));
    void saveFolder(folder).catch(() => {});
  },
  renameFolder: (id, name) => {
    if (!name.trim()) return;
    const folder = get().folders.find((item) => item.id === id);
    if (!folder) return;
    const next = { ...folder, name: name.trim() };
    set((state) => ({ folders: state.folders.map((item) => (item.id === id ? next : item)) }));
    void saveFolder(next).catch(() => {});
  },
  removeFolder: (id) => {
    set((state) => ({
      folders: state.folders.filter((folder) => folder.id !== id),
      boards: state.boards.map((board) => {
        if (board.folderId !== id) return board;
        const next = { ...board, folderId: undefined };
        persist(next);
        return next;
      }),
    }));
    void deleteFolder(id).catch(() => {});
  },
}));
