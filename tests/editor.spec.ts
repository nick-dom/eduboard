import { expect, test } from "@playwright/test";
import { createBoard, draw, sceneElements } from "./helpers";

test("cria, desenha, salva e recarrega um quadro", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createBoard(page);
  const canvas = page.getByRole("application", { name: "Área do quadro branco" });
  await page.getByRole("button", { name: "Caneta", exact: true }).click();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas sem dimensão");
  await draw(page, { x: bounds.x + 80, y: bounds.y + 80 }, { x: bounds.x + 180, y: bounds.y + 140 });
  await page.waitForTimeout(700);
  expect((await sceneElements(page)).some((element) => element.type === "pen")).toBe(true);
  await page.reload();
  await expect(page.getByRole("application", { name: "Área do quadro branco" })).toBeVisible();
  expect(errors).toEqual([]);
});
