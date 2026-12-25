export type BoardBackground = "branco" | "quadriculado" | "pontilhado" | "pautado";

export interface Board {
  id: string;
  name: string;
  favorite: boolean;
  pages: number;
  pageIds?: string[];
  background?: BoardBackground;
  folderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: string;
}
