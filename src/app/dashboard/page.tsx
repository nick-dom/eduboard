"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BoardCard } from "@/features/dashboard/BoardCard";
import { importBoard } from "@/features/backup/files";
import { useBoards } from "@/stores/boards";

export default function Dashboard() {
  const {
    boards, folders, hydrated, add, addFolder, removeFolder,
  } = useBoards();
  const [query, setQuery] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [folderFilter, setFolderFilter] = useState("all");
  const [folderName, setFolderName] = useState("");

  const shown = boards.filter((board) =>
    (!onlyFav || board.favorite) &&
    (folderFilter === "all" || (folderFilter === "none" ? !board.folderId : board.folderId === folderFilter)) &&
    board.name.toLowerCase().includes(query.toLowerCase()),
  ).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="mx-auto max-w-6xl px-5 py-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/" className="text-xl font-bold">EduBoard</Link>
        <nav aria-label="Atalhos" className="flex flex-wrap gap-2">
          <Link href="/templates" className="btn">Modelos</Link>
          <Link href="/library" className="btn">Biblioteca</Link>
          <Link href="/cloud" className="btn">Nuvem</Link>
          <ThemeToggle />
        </nav>
      </header>
      <main>
        <h1 className="mt-8 text-3xl font-bold">Olá, professor(a)</h1>
        <p className="text-muted">Seus quadros e páginas ficam salvos neste navegador no IndexedDB.</p>
        <div className="my-6 flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={!hydrated} onClick={() => { setQuery(""); setOnlyFav(false); setFolderFilter("all"); add(""); }}>Criar quadro</button>
          <Link href="/templates" className="btn">Usar modelo</Link>
          <label className="btn">Importar backup
            <input type="file" accept=".json" className="sr-only" disabled={!hydrated} onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) importBoard(file).then(() => { setQuery(""); setOnlyFav(false); setFolderFilter("all"); }, () => alert("Não foi possível importar. Verifique se é um backup do EduBoard e se há espaço no navegador."));
            }} />
          </label>
          <input type="search" aria-label="Pesquisar quadros" placeholder="Pesquisar quadros" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-card px-3" />
          <button className="btn" aria-pressed={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>{onlyFav ? "Mostrar todos" : "Só favoritos"}</button>
        </div>

        <section aria-label="Pastas" className="mb-6 rounded-xl border border-line bg-card p-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="min-w-48 flex-1 text-sm">Nova pasta
              <input aria-label="Nome da nova pasta" className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2" value={folderName} onChange={(event) => setFolderName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { addFolder(folderName); setFolderName(""); } }} />
            </label>
            <button className="btn" disabled={!folderName.trim()} onClick={() => { addFolder(folderName); setFolderName(""); }}>Criar pasta</button>
            <label className="text-sm">Filtrar
              <select aria-label="Filtrar por pasta" className="btn mt-1" value={folderFilter} onChange={(event) => setFolderFilter(event.target.value)}>
                <option value="all">Todas as pastas</option>
                <option value="none">Sem pasta</option>
                {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
              </select>
            </label>
          </div>
          {folders.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">
            {folders.map((folder) => <li key={folder.id} className="flex items-center gap-1 rounded-lg bg-soft px-2 py-1 text-sm">
              <button className="text-left" onClick={() => setFolderFilter(folder.id)}>{folder.name} ({boards.filter((board) => board.folderId === folder.id).length})</button>
              <button aria-label={`Excluir pasta ${folder.name}`} className="px-1 text-muted hover:text-red-600" onClick={() => confirm(`Excluir a pasta “${folder.name}”? Os quadros ficarão sem pasta.`) && removeFolder(folder.id)}>×</button>
            </li>)}
          </ul>}
        </section>

        {!hydrated ? <p>Carregando quadros…</p> : shown.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((board) => <BoardCard key={board.id} board={board} folders={folders} />)}</ul>
        ) : (
          <div className="rounded-xl border border-dashed border-line p-10 text-center text-muted">
            <p>{boards.length ? "Nenhum quadro corresponde ao filtro." : "Você ainda não tem quadros. Use “Criar quadro” ou escolha um modelo."}</p>
            {!boards.length && <Link href="/templates" className="btn btn-primary mt-4">Explorar modelos</Link>}
          </div>
        )}
      </main>
    </div>
  );
}
