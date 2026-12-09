// src/__tests__/settings-screen.test.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import SettingsScreen from "../app/settings";
import { SETTINGS_KEY, SettingsProvider } from "../settings/SettingsContext";

beforeEach(async () => {
  await AsyncStorage.clear();
});

test("choosing a theme saves it", async () => {
  await render(
    <SettingsProvider>
      <SettingsScreen />
    </SettingsProvider>,
  );
  await fireEvent.press(screen.getByLabelText("Plum"));
  await waitFor(async () => {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    expect(JSON.parse(raw ?? "{}").themeId).toBe("plum");
  });
});

test("the volume slider adjusts in steps, mute works, and raising the volume unmutes", async () => {
  await render(
    <SettingsProvider>
      <SettingsScreen />
    </SettingsProvider>,
  );
  const adjust = (actionName: "increment" | "decrement") =>
    fireEvent(
      screen.getByRole("adjustable", { name: "Volume" }),
      "accessibilityAction",
      {
        nativeEvent: { actionName },
      },
    );

  expect(screen.getByText("Volume 10 of 10")).toBeTruthy();
  await adjust("decrement");
  expect(screen.getByText("Volume 9 of 10")).toBeTruthy();
  await fireEvent.press(screen.getByRole("switch"));
  expect(screen.getByText("Sound: off")).toBeTruthy();
  await adjust("increment");
  expect(screen.getByText("Sound: on")).toBeTruthy();
  expect(screen.getByText("Volume 10 of 10")).toBeTruthy();
});
