import { render, screen } from "@testing-library/react-native";
import App from "../app/index";
import i18n, { resolveLanguage } from "../i18n";

jest.mock("../utils/useSounds", () => ({
  useSounds: () => ({
    playTap: jest.fn(),
    playWin: jest.fn(),
    playDraw: jest.fn(),
  }),
}));

afterEach(async () => {
  await i18n.changeLanguage("en");
});

test("the game screen follows the selected language", async () => {
  await i18n.changeLanguage("hi");
  await render(<App />);
  expect(screen.getByText("X की बारी")).toBeTruthy();
  expect(screen.getAllByLabelText("खाली खाना")).toHaveLength(9);
});

test("the language setting resolves to a supported language", () => {
  expect(resolveLanguage("hi")).toBe("hi");
  expect(resolveLanguage("mr")).toBe("mr");
  expect(resolveLanguage("system")).toBe("en"); // the mocked device language
});
