// src/__tests__/settings-context.test.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";
import { Pressable, Text } from "react-native";
import {
    SETTINGS_KEY,
    SettingsProvider,
    useSettings,
} from "../settings/SettingsContext";

function Probe() {
  const { volume, soundOn, volumeDown, update } = useSettings();
  return (
    <>
      <Text>{`volume:${volume} sound:${soundOn}`}</Text>
      <Pressable onPress={volumeDown}>
        <Text>down</Text>
      </Pressable>
      <Pressable onPress={() => update({ soundOn: false })}>
        <Text>mute</Text>
      </Pressable>
    </>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

test("settings are saved, then restored on the next start", async () => {
  const first = await render(
    <SettingsProvider>
      <Probe />
    </SettingsProvider>,
  );
  await fireEvent.press(screen.getByText("down"));
  await fireEvent.press(screen.getByText("mute"));
  await waitFor(async () => {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    expect(JSON.parse(raw ?? "{}")).toMatchObject({
      volume: 9,
      soundOn: false,
    });
  });
  await first.unmount();

  await render(
    <SettingsProvider>
      <Probe />
    </SettingsProvider>,
  );
  await waitFor(() =>
    expect(screen.getByText("volume:9 sound:false")).toBeTruthy(),
  );
});

test("corrupt saved data falls back to the defaults", async () => {
  await AsyncStorage.setItem(SETTINGS_KEY, "{not json");
  await render(
    <SettingsProvider>
      <Probe />
    </SettingsProvider>,
  );
  await waitFor(() =>
    expect(screen.getByText("volume:10 sound:true")).toBeTruthy(),
  );
});
