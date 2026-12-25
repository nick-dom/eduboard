"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MaterialCard } from "@/features/library/MaterialCard";
import { useMaterials } from "@/stores/materials";

export default function Library() {
  const { materials, folders, hydrated, add, addFolder, removeFolder } = useMaterials();
  const [query, setQuery] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [folderFilter, setFolderFilter] = useState("all");
  const [folderName, setFolderName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const shown = materials.filter((material) =>
    (!onlyFav || material.favorite) &&
    (folderFilter === "all" || (folderFilter === "none" ? !material.folderId : material.folderId === folderFilter)) &&
    material.name.toLowerCase().includes(query.toLowerCase()),
  );

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setMessage("");
    try {
      for (const file of Array.from(files)) await add(file);
      setMessage(`${files.length} arquivo(s) adicionado(s) à biblioteca.`);
    } catch (error) {
      setMessage((error as Error).message || "Não foi possível adicionar o arquivo.");
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/dashboard" className="btn">Meus quadros</Link>
        <div className="flex gap-2"><Link href="/templates" className="btn">Modelos</Link><ThemeToggle /></div>
      </header>
      <main>
        <h1 className="mt-8 text-3xl font-bold">Biblioteca de materiais</h1>
        <p className="mt-2 text-muted">Imagens, PDFs e documentos ficam salvos neste navegador. Você também pode arrastar um arquivo para dentro do editor.</p>
        <section className="my-6 rounded-xl border border-line bg-card p-3" aria-label="Adicionar materiais">
          <div className="flex flex-wrap items-end gap-2">
            <label className="btn btn-primary">{busy ? "Adicionando…" : "Enviar arquivos"}
              <input type="file" multiple className="sr-only" disabled={busy} accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv,text/markdown,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(event) => { void upload(event.target.files); event.target.value = ""; }} />
            </label>
            <input type="search" aria-label="Pesquisar materiais" placeholder="Pesquisar materiais" className="min-w-48 flex-1 rounded-lg border border-line bg-bg px-3 py-2" value={query} onChange={(event) => setQuery(event.target.value)} />
            <button className="btn" aria-pressed={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>{onlyFav ? "Todos" : "Favoritos"}</button>
            <select aria-label="Filtrar materiais por pasta" className="btn" value={folderFilter} onChange={(event) => setFolderFilter(event.target.value)}>
              <option value="all">Todas as pastas</option><option value="none">Sem pasta</option>
              {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <label className="min-w-48 flex-1 text-sm">Nova pasta de materiais
              <input aria-label="Nome da nova pasta de materiais" className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2" value={folderName} onChange={(event) => setFolderName(event.target.value)} />
            </label>
            <button className="btn" disabled={!folderName.trim()} onClick={() => { addFolder(folderName); setFolderName(""); }}>Criar pasta</button>
          </div>
          {folders.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{folders.map((folder) => <li key={folder.id} className="flex items-center rounded-lg bg-soft px-2 py-1 text-sm">
            <button onClick={() => setFolderFilter(folder.id)}>{folder.name}</button>
            <button className="px-2 text-muted" aria-label={`Excluir pasta ${folder.name}`} onClick={() => confirm(`Excluir a pasta “${folder.name}”? Os arquivos ficarão sem pasta.`) && removeFolder(folder.id)}>×</button>
          </li>)}</ul>}
          {message && <p role="status" className="mt-3 text-sm">{message}</p>}
        </section>

        {!hydrated ? <p>Carregando biblioteca…</p> : shown.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((material) => <MaterialCard key={material.id} material={material} folders={folders} />)}</ul> : (
          <div className="rounded-xl border border-dashed border-line p-10 text-center text-muted">
            <p>{materials.length ? "Nenhum material corresponde ao filtro." : "Sua biblioteca está vazia. Envie uma imagem, um PDF ou um documento."}</p>
          </div>
        )}
      </main>
    </div>
  );
}
