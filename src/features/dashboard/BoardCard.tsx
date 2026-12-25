"use client";

import { Copy, Download, Pencil, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { exportBoard } from "@/features/backup/files";
import { pagesOf, sceneKey } from "@/features/canvas/model";
import { Preview } from "@/features/templates/Preview";
import { scenes } from "@/services/scenes";
import { useBoards } from "@/stores/boards";
import type { Board, Folder } from "@/types/board";

function thumbnail(board: Board) {
  try {
    const page = pagesOf(board)[0];
    const value = JSON.parse(scenes.get(sceneKey(page)) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function BoardCard({ board, folders }: { board: Board; folders: Folder[] }) {
  const { rename, duplicate, remove, toggleFavorite, moveBoard } = useBoards();
  const [draft, setDraft] = useState<string | null>(null);
  const elements = thumbnail(board);

  return (
    <li className="overflow-hidden rounded-xl border border-line bg-card">
      <Link href={`/board/${board.id}`} aria-label={`Abrir ${board.name}`}>
        {elements.length ? <Preview els={elements} /> : <div className="grid-paper h-28 border-b border-line" />}
      </Link>
      <div className="p-3">
        {draft === null ? <h3 className="truncate font-medium">{board.name}</h3> : (
          <form onSubmit={(event) => { event.preventDefault(); rename(board.id, draft); setDraft(null); }}>
            <input autoFocus aria-label="Novo nome (Enter para salvar)" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => event.key === "Escape" && setDraft(null)} className="w-full rounded border border-line bg-bg px-2" />
          </form>
        )}
        <p className="text-sm text-muted">{board.pages} {board.pages > 1 ? "páginas" : "página"}, atualizado em {new Date(board.updatedAt).toLocaleDateString("pt-BR")}</p>
        <label className="mt-2 block text-xs text-muted">Pasta
          <select aria-label={`Pasta de ${board.name}`} className="btn mt-1 w-full" value={board.folderId ?? ""} onChange={(event) => moveBoard(board.id, event.target.value || undefined)}>
            <option value="">Sem pasta</option>
            {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
          </select>
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/board/${board.id}`} className="btn btn-primary">Abrir</Link>
          <button className="btn" title="Favoritar" aria-label="Favoritar" aria-pressed={board.favorite} onClick={() => toggleFavorite(board.id)}><Star size={16} fill={board.favorite ? "currentColor" : "none"} /></button>
          <button className="btn" title="Renomear" aria-label="Renomear" onClick={() => setDraft(board.name)}><Pencil size={16} /></button>
          <button className="btn" title="Duplicar" aria-label="Duplicar" onClick={() => duplicate(board.id)}><Copy size={16} /></button>
          <button className="btn" title="Exportar backup" aria-label="Exportar backup" onClick={() => exportBoard(board)}><Download size={16} /></button>
          <button className="btn" title="Excluir" aria-label="Excluir" onClick={() => confirm(`Excluir "${board.name}"?`) && remove(board.id)}><Trash2 size={16} /></button>
        </div>
      </div>
    </li>
  );
}
