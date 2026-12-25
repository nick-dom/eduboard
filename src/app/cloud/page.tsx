"use client";
import Link from "next/link";
import { useState } from "react";
import { restore, toBackup } from "@/features/backup/files";
import { useBoards } from "@/stores/boards";
import type { Board } from "@/types/board";

interface Remote { id: string; name: string; savedAt: string }
const date = (v: string) => new Date(v).toLocaleString("pt-BR");

export default function Cloud() {
  const boards = useBoards((s) => s.boards);
  const [password, setPassword] = useState("");
  const [remote, setRemote] = useState<Remote[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(method: string, id?: string, body?: string) {
    const r = await fetch(`/api/cloud${id ? `?id=${id}` : ""}`, { method, body, headers: { "x-senha": encodeURIComponent(password) } });
    if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? "O servidor recusou o envio.");
    return r.text();
  }
  async function run(action: () => Promise<string>) {
    setBusy(true); setMessage("Aguarde…");
    try {
      const done = await action();
      setRemote(JSON.parse(await call("GET")));
      setMessage(done);
    } catch (e) { setMessage((e as Error).message); }
    setBusy(false);
  }
  const send = (b: Board) => run(async () => {
    const old = remote?.find((r) => r.id === b.id);
    if (old && !confirm(`Substituir a versão da nuvem, enviada em ${date(old.savedAt)}?`)) return "Envio cancelado.";
    const body = toBackup(b);
    if (new Blob([body]).size > 4e6) throw new Error("Quadro grande demais para a nuvem (limite de 4 MB). Use Exportar backup.");
    await call("PUT", b.id, body);
    return `“${b.name}” enviado.`;
  });
  const fetchBoard = (r: Remote) => run(async () => {
    if (boards.some((b) => b.id === r.id) && !confirm("Substituir o quadro deste navegador pela versão da nuvem?")) return "Download cancelado.";
    await restore(await call("GET", r.id), r.id);
    return `“${r.name}” baixado. Ele está em Meus quadros.`;
  });

  return (
    <main className="mx-auto max-w-3xl px-5 py-6">
      <Link href="/dashboard" className="btn">Meus quadros</Link>
      <h1 className="my-4 text-3xl font-bold">Nuvem</h1>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void run(async () => "Conectado."); }}>
        <input type="password" aria-label="Senha da nuvem" placeholder="Senha da nuvem" value={password} onChange={(e) => setPassword(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-card px-3" />
        <button className="btn btn-primary" disabled={busy}>Conectar</button>
      </form>
      <p role="status" className="my-3 text-sm">{message}</p>
      {remote && <>
        <h2 className="mt-4 font-semibold">Neste navegador</h2>
        <ul>{boards.map((b) => <li key={b.id} className="my-2 flex items-center justify-between gap-2"><span>{b.name}</span><button className="btn" disabled={busy} onClick={() => send(b)}>Enviar</button></li>)}</ul>
        <h2 className="mt-6 font-semibold">Na nuvem</h2>
        {!remote.length && <p className="text-muted">Nenhum quadro enviado ainda.</p>}
        <ul>{remote.map((r) => <li key={r.id} className="my-2 flex items-center justify-between gap-2"><span>{r.name} <small className="text-muted">{date(r.savedAt)}</small></span><span className="flex gap-2">
          <button className="btn" disabled={busy} onClick={() => fetchBoard(r)}>Baixar</button>
          <button className="btn" disabled={busy} onClick={() => confirm(`Excluir "${r.name}" da nuvem?`) && run(async () => { await call("DELETE", r.id); return "Excluído da nuvem."; })}>Excluir</button>
        </span></li>)}</ul>
      </>}
    </main>
  );
}
