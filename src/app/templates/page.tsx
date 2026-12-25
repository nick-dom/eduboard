"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createFromTemplate } from "@/features/templates/create";
import { templates, type Template } from "@/features/templates/data";
import { Preview } from "@/features/templates/Preview";

export default function Templates() {
  const [subject, setSubject] = useState("Todas");
  const router = useRouter();
  const use = async (t: Template) => {
    try { router.push(`/board/${await createFromTemplate(t)}`); } catch { alert("Não foi possível salvar o quadro neste navegador."); }
  };
  return (
    <div className="mx-auto max-w-5xl px-5 py-4">
      <header className="flex items-center justify-between"><Link href="/dashboard" className="btn">Meus quadros</Link><ThemeToggle /></header>
      <main>
        <h1 className="mt-8 mb-4 text-3xl font-bold">Modelos de aula</h1>
        <div className="mb-6 flex flex-wrap gap-2">
          {["Todas", ...new Set(templates.map((t) => t.subject))].map((s) => <button key={s} className={`btn ${s === subject ? "btn-primary" : ""}`} aria-pressed={s === subject} onClick={() => setSubject(s)}>{s}</button>)}
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {templates.filter((t) => subject === "Todas" || t.subject === subject).map((t) => (
            <li key={t.id} className="overflow-hidden rounded-xl border border-line bg-card">
              <Preview els={t.pages[0]} />
              <div className="p-4">
                <h2 className="font-semibold">{t.title}</h2>
                <p className="text-sm text-muted">{t.subject}, {t.level}, {t.pages.length} {t.pages.length > 1 ? "páginas" : "página"}. {t.description}</p>
                <button className="btn btn-primary mt-3" onClick={() => void use(t)}>Usar modelo</button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
