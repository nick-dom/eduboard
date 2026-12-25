"use client";

import { Download, Pencil, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { useMaterials } from "@/stores/materials";
import type { Material, MaterialFolder } from "@/types/material";

export function MaterialCard({ material, folders }: { material: Material; folders: MaterialFolder[] }) {
  const { rename, remove, toggleFavorite, move } = useMaterials();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(material.name);
  const [busy, setBusy] = useState(false);

  return (
    <li className="overflow-hidden rounded-xl border border-line bg-card">
      {material.kind === "image" && <img src={material.dataUrl} alt={`Pré-visualização de ${material.name}`} className="h-40 w-full bg-white object-contain" />}
      {material.kind === "pdf" && <iframe src={material.dataUrl} title={`Pré-visualização de ${material.name}`} className="h-40 w-full border-0 bg-white" />}
      {material.kind === "document" && <div className="flex h-40 items-center justify-center bg-soft p-4 text-center text-sm text-muted">Documento: {material.name}</div>}
      <div className="p-3">
        {editing ? <form onSubmit={(event) => { event.preventDefault(); rename(material.id, name); setEditing(false); }} className="flex gap-1">
          <input autoFocus aria-label="Novo nome do material" className="min-w-0 flex-1 rounded border border-line bg-bg px-2" value={name} onChange={(event) => setName(event.target.value)} />
          <button className="btn" type="submit">Salvar</button>
        </form> : <h3 className="truncate font-medium" title={material.name}>{material.name}</h3>}
        <p className="mt-1 text-xs text-muted">{material.kind === "image" ? "Imagem" : material.kind === "pdf" ? "PDF" : "Documento"} · {(material.size / 1024).toFixed(0)} KB</p>
        <label className="mt-2 block text-xs text-muted">Pasta
          <select aria-label={`Pasta de ${material.name}`} className="btn mt-1 w-full" value={material.folderId ?? ""} onChange={(event) => move(material.id, event.target.value || undefined)}>
            <option value="">Sem pasta</option>{folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
          </select>
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <a className="btn" href={material.dataUrl} download={material.name}><Download size={16} />Baixar</a>
          <button className="btn" aria-label="Favoritar material" aria-pressed={material.favorite} onClick={() => toggleFavorite(material.id)}><Star size={16} fill={material.favorite ? "currentColor" : "none"} /></button>
          <button className="btn" aria-label="Renomear material" onClick={() => { setName(material.name); setEditing(true); }}><Pencil size={16} /></button>
          <button className="btn" disabled={busy} aria-label="Excluir material" onClick={async () => {
            if (!confirm(`Excluir “${material.name}”?`)) return;
            setBusy(true); try { await remove(material.id); } catch { alert("Não foi possível excluir o material."); } finally { setBusy(false); }
          }}><Trash2 size={16} /></button>
        </div>
      </div>
    </li>
  );
}
