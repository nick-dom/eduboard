import { expect, test } from "@playwright/test";
import { createBoard, draw, sceneElements } from "./helpers";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

test("páginas, formas, texto, desfazer e refazer", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createBoard(page);
  const canvas = page.getByRole("application", { name: "Área do quadro branco" });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas sem dimensão");
  await page.getByRole("button", { name: "Retângulo", exact: true }).click();
  await draw(page, { x: bounds.x + 60, y: bounds.y + 60 }, { x: bounds.x + 180, y: bounds.y + 150 });
  await page.getByRole("button", { name: "Texto", exact: true }).click();
  await page.mouse.click(bounds.x + 220, bounds.y + 80);
  await page.waitForTimeout(500);
  expect((await sceneElements(page)).map((element) => element.type)).toEqual(expect.arrayContaining(["rect", "text"]));
  await page.getByRole("button", { name: "Desfazer", exact: true }).click();
  await page.getByRole("button", { name: "Refazer", exact: true }).click();
  await page.getByRole("button", { name: "Nova página", exact: true }).click();
  await expect(page.getByText("Página 2 de 2", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Página 1 de 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Próxima", exact: true }).click();
  await expect(page.getByText("Página 2 de 2", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("insere objetos matemáticos, geométricos e de texto sem quebrar o editor", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createBoard(page);
  const insert = page.getByLabel("Inserir forma, nota, tabela ou geometria");
  for (const type of ["note", "balloon", "table", "triangle", "point", "circle", "angle", "parallel", "perpendicular", "bisector"]) {
    await insert.selectOption(type);
  }
  await page.getByRole("button", { name: "Equação", exact: true }).click();
  await page.getByRole("button", { name: "Gráfico", exact: true }).click();
  await page.getByRole("button", { name: "Régua", exact: true }).click();
  await page.getByRole("button", { name: "Transferidor", exact: true }).click();
  await page.getByRole("button", { name: "Compasso", exact: true }).click();
  const canvas = page.getByRole("application", { name: "Área do quadro branco" });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas sem dimensão");
  await draw(page, { x: bounds.x + 300, y: bounds.y + 250 }, { x: bounds.x + 380, y: bounds.y + 320 });
  await page.waitForTimeout(1200);
  const types = (await sceneElements(page)).map((element) => element.type);
  expect(types).toEqual(expect.arrayContaining(["note", "balloon", "table", "equation", "graph", "ruler", "protractor", "compass"]));
  expect(errors).toEqual([]);
});

test("modelos geram cópias editáveis e apresentação navega", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/templates");
  const fractions = page.locator("li").filter({ hasText: "Frações" }).first();
  await fractions.getByRole("button", { name: "Usar modelo" }).click();
  await expect(page).toHaveURL(/\/board\//);
  await expect(page.getByRole("application", { name: "Área do quadro branco" })).toBeVisible();
  await page.getByRole("button", { name: "Nova página", exact: true }).click();
  await page.getByRole("button", { name: "Apresentar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Sair", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Próxima", exact: true }).click();
  await expect(page.getByText("3 / 3", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await expect(page.getByRole("application", { name: "Área do quadro branco" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("biblioteca valida imagem, Insere no quadro e backup restaura", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => void dialog.accept());
  await page.goto("/library");
  await page.locator('input[type="file"]').setInputFiles({ name: "pixel.png", mimeType: "image/png", buffer: png });
  await expect(page.getByText("pixel.png", { exact: true })).toBeVisible();
  await createBoard(page);
  await page.getByRole("button", { name: "Biblioteca", exact: true }).click();
  await page.getByRole("button", { name: "Inserir no quadro", exact: true }).click();
  await page.waitForTimeout(700);
  expect((await sceneElements(page)).some((element) => element.type === "image")).toBe(true);
  await page.getByRole("link", { name: "Voltar", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar backup", exact: true }).click();
  const download = await downloadPromise;
  const backup = testInfo.outputPath("board.eduboard.json");
  await download.saveAs(backup);
  await page.getByRole("button", { name: "Excluir", exact: true }).click();
  await expect(page.getByText("Você ainda não tem quadros. Use “Criar quadro” ou escolha um modelo.", { exact: true })).toBeVisible();
  await page.locator('input[accept=".json"]').setInputFiles(backup);
  await expect(page.getByText("Quadro sem nome", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
