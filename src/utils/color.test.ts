import { blendHex, contrastRatio, isLightColor } from "./color";

describe("contrastRatio", () => {
  test("black on white is 21 to 1", () => {
    expect(Math.round(contrastRatio("#000000", "#ffffff"))).toBe(21);
  });

  test("a colour against itself is 1 to 1, in either order", () => {
    expect(contrastRatio("#336699", "#336699")).toBe(1);
    expect(contrastRatio("#000000", "#ffffff")).toBe(
      contrastRatio("#ffffff", "#000000"),
    );
  });
});

describe("blendHex", () => {
  test("full opacity gives the foreground, zero gives the background", () => {
    expect(blendHex("#102030", "#ffffff", 1)).toBe("#102030");
    expect(blendHex("#102030", "#ffffff", 0)).toBe("#ffffff");
  });

  test("half black over white is mid grey", () => {
    expect(blendHex("#000000", "#ffffff", 0.5)).toBe("#808080");
  });
});

describe("isLightColor", () => {
  test("tells light backgrounds from dark ones", () => {
    expect(isLightColor("#ffffff")).toBe(true);
    expect(isLightColor("#f0f4e8")).toBe(true);
    expect(isLightColor("#0b2545")).toBe(false);
  });
});
