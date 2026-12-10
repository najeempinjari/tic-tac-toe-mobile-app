import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { Linking } from "react-native";
import App from "../app/index";
import { APP_CONFIG } from "../utils/config";

// expo-audio needs native code, which doesn't exist under Jest
const mockPlayTap = jest.fn();
const mockPlayWin = jest.fn();
const mockPlayDraw = jest.fn();

jest.mock("../utils/useSounds", () => ({
  useSounds: () => ({
    playTap: mockPlayTap,
    playWin: mockPlayWin,
    playDraw: mockPlayDraw,
  }),
}));

jest.setTimeout(15000);

beforeEach(() => jest.clearAllMocks());

const getSquares = () => screen.getAllByRole("button", { name: /square/i });

describe("Tic Tac Toe screen", () => {
  test("starts with X to move and nine empty squares", async () => {
    await render(<App />);
    expect(screen.getByText("X's turn")).toBeTruthy();
    expect(getSquares()).toHaveLength(9);
    expect(screen.getAllByLabelText("Empty square")).toHaveLength(9);
  });

  test("tapping a filled square does not change whose turn it is (regression)", async () => {
    await render(<App />);
    await fireEvent.press(getSquares()[0]); // X plays
    expect(screen.getByText("O's turn")).toBeTruthy();
    await fireEvent.press(getSquares()[0]); // tap the filled square again
    expect(screen.getByText("O's turn")).toBeTruthy();
    expect(screen.getAllByLabelText("Empty square")).toHaveLength(8);
  });

  test("X wins with the top row", async () => {
    await render(<App />);
    for (const i of [0, 3, 1, 4, 2]) {
      // X:0,1,2  O:3,4
      await fireEvent.press(getSquares()[i]);
    }
    expect(screen.getByText("X wins!")).toBeTruthy();
  });

  test("New Game clears the board", async () => {
    await render(<App />);
    await fireEvent.press(getSquares()[4]);
    await fireEvent.press(screen.getByText("New Game"));
    expect(screen.getByText("X's turn")).toBeTruthy();
    expect(screen.getAllByLabelText("Empty square")).toHaveLength(9);
  });

  test("the mode control shows both options and switches to vs Computer", async () => {
    await render(<App />);
    expect(screen.getByText("2 Player")).toBeTruthy();
    expect(screen.getByText("vs Computer")).toBeTruthy();
    expect(
      screen.getByRole("radio", { name: "2 Player", selected: true }),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole("radio", { name: "vs Computer" }));
    expect(
      screen.getByRole("radio", { name: "vs Computer", selected: true }),
    ).toBeTruthy();
  });

  test("choosing the mode that is already selected does not reset the game", async () => {
    await render(<App />);
    await fireEvent.press(getSquares()[4]);
    await fireEvent.press(screen.getByRole("radio", { name: "2 Player" }));
    expect(screen.getAllByLabelText("Empty square")).toHaveLength(8);
  });

  test("win sound plays once, even if the screen re-renders afterwards", async () => {
    const { rerender } = await render(<App />);
    for (const i of [0, 3, 1, 4, 2]) {
      await fireEvent.press(getSquares()[i]);
    }
    expect(mockPlayWin).toHaveBeenCalledTimes(1);
    await rerender(<App />);
    expect(mockPlayWin).toHaveBeenCalledTimes(1);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("in vs Computer mode, a tap during the computer turn is ignored", async () => {
    jest.useFakeTimers({
      doNotFake: ["nextTick", "queueMicrotask", "setImmediate"],
    });
    await render(<App />);
    await fireEvent.press(screen.getByRole("radio", { name: "vs Computer" })); // switch to vs Computer
    await fireEvent.press(getSquares()[0]); // X plays square 0
    await fireEvent.press(getSquares()[8]); // human taps again during the computer's turn
    expect(screen.getAllByLabelText("Empty square")).toHaveLength(8); // second tap must be ignored
  });

  test("in vs Computer mode, the computer still replies after a rejected tap", async () => {
    await render(<App />);
    await fireEvent.press(screen.getByRole("radio", { name: "vs Computer" }));
    await fireEvent.press(getSquares()[0]); // X plays
    await fireEvent.press(getSquares()[8]); // ignored: computer's turn
    await waitFor(
      () => expect(screen.getAllByLabelText("Square marked O")).toHaveLength(1),
      { timeout: 3000 },
    );
    expect(screen.getByText("X's turn")).toBeTruthy();
  });

  test("in 2 Player mode, the second tap places an O", async () => {
    await render(<App />);
    await fireEvent.press(getSquares()[0]);
    await fireEvent.press(getSquares()[1]);
    expect(screen.getAllByLabelText("Square marked O")).toHaveLength(1);
    expect(screen.getByText("X's turn")).toBeTruthy();
  });

  test("renders Privacy Policy and Third-Party Licenses links and opens URLs on press", async () => {
    const openUrlSpy = jest
      .spyOn(Linking, "openURL")
      .mockResolvedValue(undefined);

    await render(<App />);

    const privacyLink = screen.getByText("Privacy Policy");
    const licensesLink = screen.getByText("Third-Party Licenses");

    expect(privacyLink).toBeTruthy();
    expect(licensesLink).toBeTruthy();

    await fireEvent.press(privacyLink);
    expect(openUrlSpy).toHaveBeenCalledWith(APP_CONFIG.links.privacyPolicy);

    await fireEvent.press(licensesLink);
    expect(openUrlSpy).toHaveBeenCalledWith(APP_CONFIG.links.thirdPartyNotices);

    openUrlSpy.mockRestore();
  });
});
