import en from "./locales/en.json";
import hi from "./locales/hi.json";
import mr from "./locales/mr.json";

const placeholders = (s: string): string[] =>
  (s.match(/\{\{\w+\}\}/g) ?? []).sort();
const english = en as Record<string, string>;

describe.each([
  ["hi", hi],
  ["mr", mr],
])("%s locale", (_name, locale) => {
  const strings = locale as Record<string, string>;

  test("has exactly the same keys as English", () => {
    expect(Object.keys(strings).sort()).toEqual(Object.keys(english).sort());
  });

  test("uses the same placeholders as English in every string", () => {
    Object.keys(english).forEach((key) => {
      expect(placeholders(strings[key])).toEqual(placeholders(english[key]));
    });
  });

  test("has no empty strings", () => {
    Object.values(strings).forEach((value) =>
      expect(value.trim().length).toBeGreaterThan(0),
    );
  });
});
