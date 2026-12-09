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

// fragment: replace the volume test in src/__tests__/settings-screen.test.tsx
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
  const soundSwitch = () => screen.getByRole("switch", { name: "Sound" });

  expect(screen.getByText("Volume 10 of 10")).toBeTruthy();
  await adjust("decrement");
  expect(screen.getByText("Volume 9 of 10")).toBeTruthy();
  expect(soundSwitch().props.value).toBe(true);
  await fireEvent(soundSwitch(), "valueChange", false);
  expect(soundSwitch().props.value).toBe(false);
  await adjust("increment");
  expect(soundSwitch().props.value).toBe(true);
  expect(screen.getByText("Volume 10 of 10")).toBeTruthy();
});
