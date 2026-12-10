import { fireEvent, render, screen } from "@testing-library/react-native";
import { THEMES } from "../utils/themes";
import SettingSwitchRow from "./SettingSwitchRow";

test("shows its label and reports a change", async () => {
  const onValueChange = jest.fn();
  await render(
    <SettingSwitchRow
      label="Sound"
      value
      onValueChange={onValueChange}
      theme={THEMES[0]}
    />,
  );
  expect(screen.getByText("Sound")).toBeTruthy();
  await fireEvent(
    screen.getByRole("switch", { name: "Sound" }),
    "valueChange",
    false,
  );
  expect(onValueChange).toHaveBeenCalledWith(false);
});
