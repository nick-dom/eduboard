import { evaluate, format } from "mathjs";

// Aceita vírgula decimal. Separe argumentos de funções com ";".
export function calculate(expr: string) {
  const v: unknown = evaluate(expr.replace(/,/g, ".").replace(/;/g, ","));
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error("sem resultado");
  return format(v, { precision: 12 }).replace(".", ",");
}
