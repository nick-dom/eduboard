import { expect, test } from "vitest";
import { parseGraphPoints, sample } from "./plot";

test("amostra funções e quebra descontinuidades", () => {
  expect(sample("x", 5)).toHaveLength(1);
  expect(sample("1/x", 5)).toHaveLength(2);
  expect(() => sample("x +", 5)).toThrow();
});

test("lê pontos do gráfico nos dois formatos aceitos", () => {
  expect(parseGraphPoints("1, 2; -1, 3")).toEqual([1, 2, -1, 3]);
  expect(parseGraphPoints("(0.5, 2); (3, 4)")).toEqual([0.5, 2, 3, 4]);
  expect(parseGraphPoints("")).toEqual([]);
});
