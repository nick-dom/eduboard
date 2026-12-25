import { compile } from "mathjs";

// Devolve os trechos contínuos de f(x), em coordenadas do plano, dentro de [-r, r].
export function sample(expr: string, r: number): number[][] {
  const f = compile(expr);
  const parts: number[][] = [[]];
  for (let i = 0; i <= 600; i++) {
    const x = -r + (2 * r * i) / 600;
    const y: unknown = f.evaluate({ x });
    if (typeof y === "number" && Math.abs(y) <= r) parts[parts.length - 1].push(x, y);
    else if (parts[parts.length - 1].length) parts.push([]);
  }
  return parts.filter((p) => p.length > 2);
}

/** Converte "1, 2; -1, 3" (ou "(1, 2); (-1, 3)") em coordenadas numéricas. */
export function parseGraphPoints(value: string): number[] {
  const points: number[] = [];
  for (const pair of value.split(";")) {
    const match = pair.match(/(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)/);
    if (match) points.push(Number(match[1].replace(",", ".")), Number(match[2].replace(",", ".")));
  }
  return points;
}
