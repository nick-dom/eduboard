import { expect, test } from "@playwright/test";
import path from "node:path";
import { createBoard, draw, sceneElements } from "./helpers";

test("insere um PDF real como páginas bloqueadas", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createBoard(page);
  await page.locator('input[accept="application/pdf"]').setInputFiles(path.join(process.cwd(), "tests/fixtures/simple.pdf"));
  await page.waitForTimeout(1500);
  const images = (await sceneElements(page)).filter((element) => element.type === "image");
  expect(images.length).toBeGreaterThan(0);
  expect(images.every((element) => "locked" in element && element.locked === true)).toBe(true);
  expect(errors).toEqual([]);
});

test("recusa conteúdo falsificado como imagem", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/library");
  await page.locator('input[type="file"]').setInputFiles({ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
  await expect(page.locator('p[role="status"]')).toBeVisible();
  expect(await page.locator("li").count()).toBe(0);
  expect(errors).toEqual([]);
});

test("organiza por pasta e favoritos", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByLabel("Nome da nova pasta").fill("Aulas");
  await page.getByRole("button", { name: "Criar pasta", exact: true }).click();
  await page.getByRole("button", { name: "Criar quadro", exact: true }).click();
  await page.getByLabel("Pasta de Quadro sem nome").selectOption({ label: "Aulas" });
  await page.getByLabel("Filtrar por pasta").selectOption({ label: "Aulas" });
  await expect(page.getByText("Quadro sem nome", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Favoritar", exact: true }).click();
  await page.getByRole("button", { name: "Só favoritos", exact: true }).click();
  await expect(page.getByText("Quadro sem nome", { exact: true })).toBeVisible();
});

test("duplica e remove por área", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createBoard(page);
  const canvas = page.getByRole("application", { name: "Área do quadro branco" });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas sem dimensão");
  await page.getByRole("button", { name: "Retângulo", exact: true }).click();
  await draw(page, { x: bounds.x + 60, y: bounds.y + 60 }, { x: bounds.x + 180, y: bounds.y + 150 });
  await page.getByRole("button", { name: "Selecionar", exact: true }).click();
  await page.mouse.click(bounds.x + 120, bounds.y + 100);
  await page.getByRole("button", { name: "Duplicar", exact: true }).click();
  await page.waitForTimeout(400);
  expect((await sceneElements(page)).filter((element) => element.type === "rect")).toHaveLength(2);
  await page.getByRole("button", { name: "Borracha por área", exact: true }).click();
  await draw(page, { x: bounds.x + 30, y: bounds.y + 30 }, { x: bounds.x + 250, y: bounds.y + 200 });
  await page.waitForTimeout(400);
  expect((await sceneElements(page)).filter((element) => element.type === "rect")).toHaveLength(0);
  expect(errors).toEqual([]);
});

test("mantém ferramentas essenciais utilizáveis em viewport de celular", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await createBoard(page);
  await expect(page.getByRole("application", { name: "Área do quadro branco" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Caneta", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Nova página", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
