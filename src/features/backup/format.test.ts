import { expect, test } from "vitest";
import { parseBackup } from "./format";

const file = { app: "eduboard", version: 1, name: "Aula", pages: [[]] };
test("aceita um backup válido e recusa conteúdo inválido", () => {
  expect(parseBackup(JSON.stringify(file)).name).toBe("Aula");
  expect(() => parseBackup("{}")).toThrow();
  expect(() => parseBackup(JSON.stringify({ ...file, pages: [] }))).toThrow();
});
