"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { pagesOf } from "@/features/canvas/model";
import { useBoards } from "@/stores/boards";

const Present = dynamic(() => import("@/features/presentation/Present"), { ssr: false });
const Editor = dynamic(() => import("@/features/canvas/Editor"), { ssr: false });

export default function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const { boards, addPage, removePage } = useBoards();
  const board = boards.find((b) => b.id === id);
  const [index, setIndex] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <p className="p-6">Carregando…</p>;
  if (!board) return <p className="p-6">Quadro não encontrado. <Link href="/dashboard" className="underline">Voltar aos quadros</Link></p>;
  const pages = pagesOf(board);
  const at = Math.min(index, pages.length - 1);
  if (presenting) return <Present page={pages[at]} at={at} total={pages.length} background={board.background} go={setIndex}
    exit={() => { if (document.fullscreenElement) void document.exitFullscreen(); setPresenting(false); }} />;

  return (
    <div className="flex h-dvh flex-col">
      <Editor key={pages[at]} id={id} page={pages[at]} />
      <footer className="flex flex-wrap items-center justify-center gap-2 border-t border-line bg-card p-2 text-sm">
        <button className="btn btn-primary" onClick={() => { document.documentElement.requestFullscreen?.().catch(() => {}); setPresenting(true); }}>Apresentar</button>
        <button className="btn" disabled={at === 0} onClick={() => setIndex(at - 1)}>Anterior</button>
        <span>Página {at + 1} de {pages.length}</span>
        <button className="btn" disabled={at === pages.length - 1} onClick={() => setIndex(at + 1)}>Próxima</button>
        <button className="btn" onClick={() => { addPage(id, at, false); setIndex(at + 1); }}>Nova página</button>
        <button className="btn" onClick={() => { addPage(id, at, true); setIndex(at + 1); }}>Duplicar página</button>
        <button className="btn" disabled={pages.length === 1} onClick={() => confirm("Excluir esta página?") && removePage(id, at)}>Excluir página</button>
      </footer>
    </div>
  );
}
