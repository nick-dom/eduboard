import { expect, test } from "vitest";
import { useBoards } from "./boards";

test("cria, renomeia, favorita, duplica e exclui", () => {
  const s = () => useBoards.getState();
  s().add("  ");
  const { id, name } = s().boards[0];
  expect(name).toBe("Quadro sem nome");
  s().rename(id, "Frações"); s().rename(id, " "); s().toggleFavorite(id); s().duplicate(id);
  expect(s().boards.map((b) => [b.name, b.favorite])).toEqual([["Frações (cópia)", false], ["Frações", true]]);
  s().remove(id);
  expect(s().boards).toHaveLength(1);
});
