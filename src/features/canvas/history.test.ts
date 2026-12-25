import { expect, test } from "vitest";
import { commit, redo, undo, type El } from "./model";

test("desfazer e refazer", () => {
  const a = [{ id: "a" } as El];
  const h = commit({ past: [], now: [], future: [] }, a);
  expect(undo(h).now).toEqual([]);
  expect(redo(undo(h)).now).toEqual(a);
});
