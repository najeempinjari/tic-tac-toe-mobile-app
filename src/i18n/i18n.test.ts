// src/i18n/i18n.test.ts
import i18n from "./index";

test("English strings keep their wording", () => {
  expect(i18n.t("turn", { player: "X" })).toBe("X's turn");
  expect(i18n.t("wins", { player: "O" })).toBe("O wins!");
  expect(i18n.t("draw")).toBe("It's a draw!");
  expect(i18n.t("markedSquare", { mark: "X" })).toBe("Square marked X");
});
