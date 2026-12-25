import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

const sections = [
  ["Funcionalidades", "Quadro infinito, desenho, formas, textos e páginas para montar cada aula."],
  ["Matemática", "Equações, gráficos, geometria, régua, transferidor e compasso."],
  ["Modelos", "Aulas editáveis de Matemática, Ciências, História, Geografia e outras disciplinas."],
  ["Benefícios", "Prepare uma vez, organize seus quadros e reutilize na próxima turma."],
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <header className="flex items-center justify-between py-4"><strong className="text-xl">EduBoard</strong><ThemeToggle /></header>
      <main>
        <section className="grid items-center gap-10 py-12 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">O quadro branco feito para quem ensina</h1>
            <p className="my-5 text-muted">O EduBoard está em construção. Hoje você já pode criar quadros, desenhar e salvar neste navegador.</p>
            <Link href="/dashboard" className="btn btn-primary">Abrir meus quadros</Link>
          </div>
          <figure>
            <svg viewBox="0 0 320 220" className="grid-paper w-full rounded-xl border border-line bg-card" role="img" aria-label="Ilustração de uma parábola desenhada no quadro">
              <path d="M30 190H290M160 20V200" stroke="currentColor" fill="none" />
              <path d="M70 40Q160 320 250 40" stroke="#2563EB" strokeWidth="3" fill="none" />
              <text x="190" y="45" fill="currentColor" fontStyle="italic">y = x² − 4</text>
            </svg>
            <figcaption className="mt-2 text-sm text-muted">Desenhe, escreva e crie formas no editor.</figcaption>
          </figure>
        </section>
        <h2 className="text-2xl font-semibold">O que estamos construindo</h2>
        <dl className="my-6 divide-y divide-line border-y border-line">
          {sections.map(([t, d]) => <div key={t} className="grid gap-1 py-5 md:grid-cols-[14rem_1fr]"><dt className="font-semibold">{t}</dt><dd className="text-muted">{d}</dd></div>)}
        </dl>
      </main>
      <footer className="py-8 text-sm text-muted">EduBoard, quadro branco digital para professores.</footer>
    </div>
  );
}
