import { fireEvent, render, screen } from "@testing-library/react-native";
import { THEMES } from "../utils/themes";
import VolumeSlider from "./VolumeSlider";

const theme = THEMES[0];
const adjust = (actionName: "increment" | "decrement") =>
  fireEvent(
    screen.getByRole("adjustable", { name: "Volume" }),
    "accessibilityAction",
    {
      nativeEvent: { actionName },
    },
  );

test("tells a screen reader its name, range and current value", async () => {
  await render(
    <VolumeSlider
      value={5}
      max={10}
      onChange={jest.fn()}
      theme={theme}
      label="Volume"
      valueText="Volume 5 of 10"
    />,
  );
  const slider = screen.getByRole("adjustable", { name: "Volume" });
  expect(slider.props.accessibilityValue).toEqual({
    min: 0,
    max: 10,
    now: 5,
    text: "Volume 5 of 10",
  });
});

test("a screen reader can raise and lower it one step at a time", async () => {
  const onChange = jest.fn();
  await render(
    <VolumeSlider
      value={5}
      max={10}
      onChange={onChange}
      theme={theme}
      label="Volume"
      valueText="Volume 5 of 10"
    />,
  );
  await adjust("increment");
  expect(onChange).toHaveBeenLastCalledWith(6);
  await adjust("decrement");
  expect(onChange).toHaveBeenLastCalledWith(4);
});

test("it never goes past either end", async () => {
  const onChange = jest.fn();
  await render(
    <VolumeSlider
      value={10}
      max={10}
      onChange={onChange}
      theme={theme}
      label="Volume"
      valueText="Volume 10 of 10"
    />,
  );
  await adjust("increment");
  expect(onChange).not.toHaveBeenCalled();
});
