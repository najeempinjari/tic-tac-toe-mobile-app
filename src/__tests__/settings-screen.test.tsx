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
