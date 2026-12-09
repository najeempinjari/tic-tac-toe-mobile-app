import { fireEvent, render, screen } from "@testing-library/react-native";
import { THEMES } from "../utils/themes";
import ThemePicker from "./ThemePicker";

const accent = THEMES[0].buttonBg;
const onAccent = THEMES[0].buttonText;

test("shows every theme by name and marks the selected one", async () => {
  await render(
    <ThemePicker
      themes={THEMES}
      selectedId="plum"
      onSelect={jest.fn()}
      accent={accent}
      onAccent={onAccent}
      label="Theme"
    />,
  );
  THEMES.forEach((th) => expect(screen.getByText(th.name)).toBeTruthy());
  expect(
    screen.getByRole("radio", { name: "Plum", selected: true }),
  ).toBeTruthy();
  expect(
    screen.getByRole("radio", { name: "Clay", selected: false }),
  ).toBeTruthy();
});

test("choosing a theme reports its id", async () => {
  const onSelect = jest.fn();
  await render(
    <ThemePicker
      themes={THEMES}
      selectedId="harbor"
      onSelect={onSelect}
      accent={accent}
      onAccent={onAccent}
      label="Theme"
    />,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Clay" }));
  expect(onSelect).toHaveBeenCalledWith("clay");
});
