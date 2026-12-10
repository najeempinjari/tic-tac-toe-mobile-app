import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";
import App from "../app/index";
import { STATS_KEY, StatsProvider } from "../stats/StatsContext";

jest.mock("../utils/useSounds", () => ({
  useSounds: () => ({
    playTap: jest.fn(),
    playWin: jest.fn(),
    playDraw: jest.fn(),
  }),
}));

const getSquares = () => screen.getAllByRole("button", { name: /square/i });

beforeEach(async () => {
  await AsyncStorage.clear();
});

async function playXTopRowWin() {
  for (const i of [0, 3, 1, 4, 2]) {
    await fireEvent.press(getSquares()[i]);
  }
}

test("a finished game is counted once, even if the screen re-renders", async () => {
  const tree = (
    <StatsProvider>
      <App />
    </StatsProvider>
  );
  const { rerender } = await render(tree);
  await playXTopRowWin();
  expect(screen.getByText(/X 1 · O 0 · Draws 0/)).toBeTruthy();
  await rerender(tree);
  expect(screen.getByText(/X 1 · O 0 · Draws 0/)).toBeTruthy();
});

test("the record is saved to storage", async () => {
  await render(
    <StatsProvider>
      <App />
    </StatsProvider>,
  );
  await playXTopRowWin();
  await waitFor(async () => {
    const raw = await AsyncStorage.getItem(STATS_KEY);
    expect(JSON.parse(raw ?? "{}").twoPlayer.x).toBe(1);
  });
});
