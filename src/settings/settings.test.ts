import {
  DEFAULT_SETTINGS,
  MAX_VOLUME,
  effectiveVolume,
  sanitizeSettings,
} from "./settings";

describe("sanitizeSettings", () => {
  test("falls back to the defaults for garbage input", () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings("nope")).toEqual(DEFAULT_SETTINGS);
    expect(
      sanitizeSettings({
        themeId: 42,
        soundOn: "yes",
        volume: "loud",
        language: "xx",
        hapticsOn: "maybe",
      }),
    ).toEqual(DEFAULT_SETTINGS);
  });

  test("keeps valid values", () => {
    const saved = {
      themeId: "plum",
      soundOn: false,
      volume: 4,
      language: "hi",
      hapticsOn: false,
    };
    expect(sanitizeSettings(saved)).toEqual(saved);
  });

  test("haptics are on for settings saved before the option existed", () => {
    expect(
      sanitizeSettings({
        themeId: "plum",
        soundOn: true,
        volume: 7,
        language: "en",
      }).hapticsOn,
    ).toBe(true);
  });

  test("rejects an unknown theme", () => {
    expect(sanitizeSettings({ themeId: "neon" }).themeId).toBe(
      DEFAULT_SETTINGS.themeId,
    );
  });

  test("clamps and rounds the volume", () => {
    expect(sanitizeSettings({ volume: 99 }).volume).toBe(MAX_VOLUME);
    expect(sanitizeSettings({ volume: -3 }).volume).toBe(0);
    expect(sanitizeSettings({ volume: 4.6 }).volume).toBe(5);
  });
});

describe("effectiveVolume", () => {
  test("is 0 when sound is off, whatever the volume", () => {
    expect(effectiveVolume({ soundOn: false, volume: 10 })).toBe(0);
  });

  test("scales the volume steps to a 0 to 1 range", () => {
    expect(effectiveVolume({ soundOn: true, volume: 5 })).toBe(0.5);
    expect(effectiveVolume({ soundOn: true, volume: 10 })).toBe(1);
    expect(effectiveVolume({ soundOn: true, volume: 0 })).toBe(0);
  });
});
