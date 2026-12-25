import { useState } from "react";
import { calculate } from "./calc";

const keys = ["7","8","9","/","sqrt(","4","5","6","*","^","1","2","3","-","%","0",",","(",")","+","sin(","cos(","tan(","log10("," deg"];

export function Calculator({ close }: { close: () => void }) {
  const [expr, setExpr] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState("");
  const run = () => {
    try { setHistory([`${expr} = ${calculate(expr)}`, ...history].slice(0, 6)); setExpr(""); setError(""); } catch { setError("Expressão inválida"); }
  };
  return (
    <section aria-label="Calculadora" className="absolute top-2 right-2 z-10 w-72 rounded-xl border border-line bg-card p-3 text-ink shadow-lg">
      <div className="flex justify-between"><h2 className="font-semibold">Calculadora</h2><button onClick={close} className="cursor-pointer text-sm underline">Fechar</button></div>
      <input autoFocus aria-label="Expressão" value={expr} onChange={(e) => setExpr(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} className="my-2 w-full rounded border border-line bg-bg px-2 py-1" />
      <div className="grid grid-cols-5 gap-1">
        {keys.map((k) => <button key={k} className="btn justify-center !px-0" onClick={() => setExpr(expr + k)}>{k.trim().replace("(", k.length > 1 ? "" : "(")}</button>)}
        <button className="btn col-span-2 justify-center" onClick={() => setExpr(expr.slice(0, -1))}>Apagar</button>
        <button className="btn btn-primary col-span-3 justify-center" onClick={run}>=</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <ul className="mt-2 text-sm text-muted">{history.map((h, i) => <li key={i}>{h}</li>)}</ul>
    </section>
  );
}
