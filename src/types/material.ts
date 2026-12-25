export type MaterialKind = "image" | "pdf" | "document";

export interface Material {
  id: string;
  name: string;
  kind: MaterialKind;
  mime: string;
  size: number;
  dataUrl: string;
  favorite: boolean;
  folderId?: string;
  createdAt: string;
}

export interface MaterialFolder {
  id: string;
  name: string;
  createdAt: string;
}
