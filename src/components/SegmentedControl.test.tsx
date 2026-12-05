import { fireEvent, render, screen } from "@testing-library/react-native";
import { THEMES } from "../utils/themes";
import SegmentedControl, { Segment } from "./SegmentedControl";

const theme = THEMES[0];
const segments: Segment<"a" | "b">[] = [
  { value: "a", label: "One", icon: "account" },
  { value: "b", label: "Two", icon: "robot" },
];

test("shows every option and marks the selected one", async () => {
  await render(
    <SegmentedControl
      accessibilityLabel="Mode"
      segments={segments}
      value="a"
      onChange={jest.fn()}
      theme={theme}
    />,
  );
  expect(screen.getByText("One")).toBeTruthy();
  expect(screen.getByText("Two")).toBeTruthy();
  expect(
    screen.getByRole("radio", { name: "One", selected: true }),
  ).toBeTruthy();
  expect(
    screen.getByRole("radio", { name: "Two", selected: false }),
  ).toBeTruthy();
});

test("choosing the other option calls onChange with its value", async () => {
  const onChange = jest.fn();
  await render(
    <SegmentedControl
      accessibilityLabel="Mode"
      segments={segments}
      value="a"
      onChange={onChange}
      theme={theme}
    />,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Two" }));
  expect(onChange).toHaveBeenCalledWith("b");
});

test("choosing the selected option does nothing", async () => {
  const onChange = jest.fn();
  await render(
    <SegmentedControl
      accessibilityLabel="Mode"
      segments={segments}
      value="a"
      onChange={onChange}
      theme={theme}
    />,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "One" }));
  expect(onChange).not.toHaveBeenCalled();
});
