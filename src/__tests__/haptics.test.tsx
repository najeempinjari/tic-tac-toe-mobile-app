import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";
import { performAndroidHapticsAsync } from "expo-haptics";
import App from "../app/index";
import { SETTINGS_KEY, SettingsProvider } from "../settings/SettingsContext";

jest.mock("../utils/useSounds", () => ({
  useSounds: () => ({
    playTap: jest.fn(),
    playWin: jest.fn(),
    playDraw: jest.fn(),
  }),
}));

const getSquares = () => screen.getAllByRole("button", { name: /square/i });

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});

test("a tap gives a light tick and a win gives a confirm", async () => {
  await render(<App />);
  await fireEvent.press(getSquares()[0]);
  expect(performAndroidHapticsAsync).toHaveBeenCalledWith("clock-tick");
  for (const i of [3, 1, 4, 2]) await fireEvent.press(getSquares()[i]);
  expect(performAndroidHapticsAsync).toHaveBeenLastCalledWith("confirm");
});

test("nothing happens when haptics are switched off", async () => {
  await AsyncStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ hapticsOn: false }),
  );
  await render(
    <SettingsProvider>
      <App />
    </SettingsProvider>,
  );
  // the provider saves the settings once they have loaded, so this waits for the load to finish
  await waitFor(async () => {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    expect(JSON.parse(raw ?? "{}").hapticsOn).toBe(false);
  });
  await fireEvent.press(getSquares()[0]);
  expect(performAndroidHapticsAsync).not.toHaveBeenCalled();
});
