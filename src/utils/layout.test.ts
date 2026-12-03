import { computeLayout } from "./layout";

describe("computeLayout", () => {
  test("a portrait phone uses most of the width", () => {
    expect(computeLayout(360, 740)).toEqual({
      landscape: false,
      boardSize: 324,
    });
  });

  test("a landscape phone fits the board inside the height", () => {
    expect(computeLayout(800, 360)).toEqual({
      landscape: true,
      boardSize: 336,
    });
  });

  test("the board never grows past 420", () => {
    expect(computeLayout(1200, 800).boardSize).toBe(420);
    expect(computeLayout(900, 1400).boardSize).toBe(420);
  });

  test("a very small area still gets a usable board", () => {
    expect(computeLayout(200, 100).boardSize).toBe(76);
    expect(computeLayout(100, 50).boardSize).toBe(60);
  });
});
