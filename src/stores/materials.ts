import { create } from "zustand";
import { materialFromFile } from "@/features/library/files";
import {
  deleteMaterial, deleteMaterialFolder, loadMaterialFolders, loadMaterials,
  saveMaterial, saveMaterialFolder,
} from "@/services/database";
import type { Material, MaterialFolder } from "@/types/material";

interface State {
  materials: Material[];
  folders: MaterialFolder[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  add: (file: File) => Promise<Material>;
  remove: (id: string) => Promise<void>;
  rename: (id: string, name: string) => void;
  toggleFavorite: (id: string) => void;
  move: (id: string, folderId?: string) => void;
  addFolder: (name: string) => void;
  renameFolder: (id: string, name: string) => void;
  removeFolder: (id: string) => void;
}

const persist = (material: Material) => { void saveMaterial(material).catch(() => {}); };

export const useMaterials = create<State>((set, get) => ({
  materials: [], folders: [], hydrated: false,
  hydrate: async () => {
    const [materials, folders] = await Promise.all([loadMaterials(), loadMaterialFolders()]);
    set({ materials, folders, hydrated: true });
  },
  add: async (file) => {
    const material = await materialFromFile(file);
    await saveMaterial(material);
    set((state) => ({ materials: [material, ...state.materials] }));
    return material;
  },
  remove: async (id) => {
    await deleteMaterial(id);
    set((state) => ({ materials: state.materials.filter((material) => material.id !== id) }));
  },
  rename: (id, name) => {
    if (!name.trim()) return;
    const material = get().materials.find((item) => item.id === id);
    if (!material) return;
    const next = { ...material, name: name.trim() };
    set((state) => ({ materials: state.materials.map((item) => item.id === id ? next : item) }));
    persist(next);
  },
  toggleFavorite: (id) => {
    const material = get().materials.find((item) => item.id === id);
    if (!material) return;
    const next = { ...material, favorite: !material.favorite };
    set((state) => ({ materials: state.materials.map((item) => item.id === id ? next : item) }));
    persist(next);
  },
  move: (id, folderId) => {
    const material = get().materials.find((item) => item.id === id);
    if (!material) return;
    const next = { ...material, folderId };
    set((state) => ({ materials: state.materials.map((item) => item.id === id ? next : item) }));
    persist(next);
  },
  addFolder: (name) => {
    if (!name.trim()) return;
    const folder: MaterialFolder = { id: crypto.randomUUID(), name: name.trim(), createdAt: new Date().toISOString() };
    set((state) => ({ folders: [...state.folders, folder] }));
    void saveMaterialFolder(folder).catch(() => {});
  },
  renameFolder: (id, name) => {
    if (!name.trim()) return;
    const folder = get().folders.find((item) => item.id === id);
    if (!folder) return;
    const next = { ...folder, name: name.trim() };
    set((state) => ({ folders: state.folders.map((item) => item.id === id ? next : item) }));
    void saveMaterialFolder(next).catch(() => {});
  },
  removeFolder: (id) => {
    set((state) => ({
      folders: state.folders.filter((folder) => folder.id !== id),
      materials: state.materials.map((material) => {
        if (material.folderId !== id) return material;
        const next = { ...material, folderId: undefined }; persist(next); return next;
      }),
    }));
    void deleteMaterialFolder(id).catch(() => {});
  },
}));
