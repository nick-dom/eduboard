import { expect, test } from "vitest";
import { calculate } from "./calc";

test("calculadora", () => {
  expect(calculate("0,1+0,2")).toBe("0,3");
  expect(calculate("200*10%")).toBe("20");
  expect(calculate("sin(30 deg)")).toBe("0,5");
  expect(() => calculate("1/0")).toThrow();
});
