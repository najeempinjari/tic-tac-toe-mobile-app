import { fireEvent, render, screen } from "@testing-library/react-native";
import { showHint } from "../utils/hint";
import { THEMES } from "../utils/themes";
import ActionButton from "./ActionButton";

jest.mock("../utils/hint", () => ({ showHint: jest.fn() }));

const theme = THEMES[0];

beforeEach(() => {
  jest.clearAllMocks();
});

test("shows its label and calls onPress when tapped", async () => {
  const onPress = jest.fn();
  await render(
    <ActionButton
      icon="restart"
      label="New Game"
      hint="Start a new game"
      onPress={onPress}
      theme={theme}
    />,
  );
  expect(screen.getByText("New Game")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("New Game"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a long press shows the hint and does not press the button", async () => {
  const onPress = jest.fn();
  await render(
    <ActionButton
      icon="restart"
      label="New Game"
      hint="Start a new game"
      onPress={onPress}
      theme={theme}
    />,
  );
  await fireEvent(screen.getByLabelText("New Game"), "longPress");
  expect(showHint).toHaveBeenCalledWith("Start a new game");
  expect(onPress).not.toHaveBeenCalled();
});

test("an explicit accessibility label is what a screen reader hears", async () => {
  await render(
    <ActionButton
      icon="cog-outline"
      label="Settings"
      accessibilityLabel="Open settings"
      hint="Theme, sound, language and statistics"
      onPress={jest.fn()}
      theme={theme}
    />,
  );
  expect(screen.getByLabelText("Open settings")).toBeTruthy();
  expect(screen.getByText("Settings")).toBeTruthy();
});
