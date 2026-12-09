import { levelFromPosition, ratioFromLevel } from "./slider";

describe("levelFromPosition", () => {
  test("maps the two ends of the track to 0 and the maximum", () => {
    expect(levelFromPosition(0, 200, 10)).toBe(0);
    expect(levelFromPosition(200, 200, 10)).toBe(10);
  });

  test("maps the middle to the middle", () => {
    expect(levelFromPosition(100, 200, 10)).toBe(5);
  });

  test("rounds to the nearest step", () => {
    expect(levelFromPosition(48, 200, 10)).toBe(2);
    expect(levelFromPosition(52, 200, 10)).toBe(3);
  });

  test("a finger that leaves the track stays at the nearest end", () => {
    expect(levelFromPosition(-50, 200, 10)).toBe(0);
    expect(levelFromPosition(400, 200, 10)).toBe(10);
  });

  test("an unmeasured track gives 0", () => {
    expect(levelFromPosition(50, 0, 10)).toBe(0);
  });
});

describe("ratioFromLevel", () => {
  test("converts a level to a position between 0 and 1", () => {
    expect(ratioFromLevel(0, 10)).toBe(0);
    expect(ratioFromLevel(5, 10)).toBe(0.5);
    expect(ratioFromLevel(10, 10)).toBe(1);
  });

  test("clamps values outside the range", () => {
    expect(ratioFromLevel(-3, 10)).toBe(0);
    expect(ratioFromLevel(14, 10)).toBe(1);
    expect(ratioFromLevel(5, 0)).toBe(0);
  });
});
