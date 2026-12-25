"use client";

import Link from "next/link";
import { useMaterials } from "@/stores/materials";
import type { Material } from "@/types/material";

interface Props {
  open: boolean;
  onClose: () => void;
  onInsert: (material: Material) => void;
}

export function MaterialPicker({ open, onClose, onInsert }: Props) {
  const materials = useMaterials((state) => state.materials);
  if (!open) return null;
  const insertable = materials.filter((material) => material.kind !== "document");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-label="Biblioteca de materiais">
      <section className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-line bg-card p-4 text-ink shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Inserir da biblioteca</h2>
          <button className="btn" onClick={onClose}>Fechar</button>
        </div>
        <Link href="/library" className="mt-2 inline-block text-sm text-brand underline">Gerenciar biblioteca</Link>
        {!insertable.length ? <p className="mt-6 text-muted">Envie uma imagem ou PDF na biblioteca para inseri-lo aqui.</p> : <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {insertable.map((material) => <li key={material.id} className="rounded-lg border border-line p-3">
            {material.kind === "image" ? <img src={material.dataUrl} alt="" className="h-28 w-full rounded bg-white object-contain" /> : <div className="flex h-28 items-center justify-center rounded bg-soft text-sm">PDF · {material.name}</div>}
            <p className="mt-2 truncate text-sm" title={material.name}>{material.name}</p>
            <button className="btn btn-primary mt-2" onClick={() => onInsert(material)}>Inserir no quadro</button>
          </li>)}
        </ul>}
      </section>
    </div>
  );
}
