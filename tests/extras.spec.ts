import { expect, test } from "@playwright/test";
import { createBoard, draw, sceneElements } from "./helpers";

test("exporta a página como PNG", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createBoard(page);
  const canvas = page.getByRole("application", { name: "Área do quadro branco" });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas sem dimensão");
  await page.getByRole("button", { name: "Retângulo", exact: true }).click();
  await draw(page, { x: bounds.x + 60, y: bounds.y + 60 }, { x: bounds.x + 180, y: bounds.y + 150 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar PNG", exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.png$/);
  expect(errors).toEqual([]);
});

test("duplica e exclui página", async ({ page }) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await createBoard(page);
  await page.getByRole("button", { name: "Duplicar página", exact: true }).click();
  await expect(page.getByText("Página 2 de 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Excluir página", exact: true }).click();
  await expect(page.getByText("Página 1 de 1", { exact: true })).toBeVisible();
});

test("calculadora executa uma expressão", async ({ page }) => {
  await createBoard(page);
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  const expression = page.getByLabel("Expressão", { exact: true });
  await expression.fill("0,1+0,2");
  await expression.press("Enter");
  await expect(page.getByText("0,1+0,2 = 0,3", { exact: true })).toBeVisible();
});

test("laser e cronômetro respondem nos controles da apresentação", async ({ page }) => {
  await createBoard(page);
  await page.getByRole("button", { name: "Apresentar", exact: true }).click();
  const laser = page.getByRole("button", { name: "Laser (L)", exact: true });
  await laser.click();
  await expect(laser).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Iniciar", exact: true }).click();
  await page.waitForTimeout(1200);
  await expect(page.getByRole("timer")).not.toHaveText("0:00");
  await page.getByRole("button", { name: "Sair", exact: true }).click();
});

test("agrupa objetos selecionados", async ({ page }) => {
  await createBoard(page);
  const canvas = page.getByRole("application", { name: "Área do quadro branco" });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas sem dimensão");
  await page.getByRole("button", { name: "Retângulo", exact: true }).click();
  await draw(page, { x: bounds.x + 60, y: bounds.y + 60 }, { x: bounds.x + 180, y: bounds.y + 150 });
  await page.getByRole("button", { name: "Elipse", exact: true }).click();
  await draw(page, { x: bounds.x + 220, y: bounds.y + 60 }, { x: bounds.x + 340, y: bounds.y + 150 });
  await page.getByRole("button", { name: "Selecionar", exact: true }).click();
  await draw(page, { x: bounds.x + 30, y: bounds.y + 30 }, { x: bounds.x + 370, y: bounds.y + 180 });
  await page.getByRole("button", { name: "Agrupar", exact: true }).click();
  await page.waitForTimeout(400);
  const elements = await sceneElements(page);
  const group = elements.find((element) => element.type === "rect");
  expect(group && "groupId" in group && !!group.groupId).toBe(true);
});

test("informa quando a sincronização em nuvem não está configurada", async ({ page }) => {
  await page.goto("/cloud");
  await page.getByLabel("Senha da nuvem").fill("uma-senha-local-de-teste");
  await page.getByRole("button", { name: "Conectar", exact: true }).click();
  await expect(page.locator('p[role="status"]')).toContainText("Nuvem não configurada");
});
