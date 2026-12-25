"use client";

import { useEffect, useState } from "react";
import { initialize } from "@/services/database";
import { useBoards } from "@/stores/boards";
import { useMaterials } from "@/stores/materials";

export function StorageGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    let active = true;
    initialize()
      .then(() => Promise.all([useBoards.getState().hydrate(), useMaterials.getState().hydrate()]))
      .then(() => { if (active) setState("ok"); })
      .catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, []);

  if (state === "ok") return children;
  return (
    <main className="mx-auto max-w-xl p-6" role="status">
      <h1 className="text-xl font-semibold">EduBoard</h1>
      <p className="mt-3 text-muted">
        {state === "loading"
          ? "Abrindo seu armazenamento local…"
          : "Não foi possível abrir o armazenamento deste navegador. Seus dados antigos não foram apagados. Feche outras abas do EduBoard e recarregue a página."}
      </p>
    </main>
  );
}
