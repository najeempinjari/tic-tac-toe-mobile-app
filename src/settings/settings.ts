import { THEMES } from "../utils/themes";

export type Language = "system" | "en" | "hi" | "mr";
export const LANGUAGES: Language[] = ["system", "en", "hi", "mr"];
export const MAX_VOLUME = 10;

export type Settings = {
  themeId: string;
  soundOn: boolean;
  volume: number; // whole steps from 0 to MAX_VOLUME
  language: Language;
  hapticsOn: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  themeId: "harbor",
  soundOn: true,
  volume: MAX_VOLUME,
  language: "system",
  hapticsOn: true,
};

export function sanitizeSettings(input: unknown): Settings {
  const o = (
    typeof input === "object" && input !== null ? input : {}
  ) as Record<string, unknown>;
  const themeId =
    typeof o.themeId === "string" && THEMES.some((t) => t.id === o.themeId)
      ? o.themeId
      : DEFAULT_SETTINGS.themeId;
  const soundOn =
    typeof o.soundOn === "boolean" ? o.soundOn : DEFAULT_SETTINGS.soundOn;
  const rawVolume =
    typeof o.volume === "number" && Number.isFinite(o.volume)
      ? Math.round(o.volume)
      : DEFAULT_SETTINGS.volume;
  const volume = Math.min(MAX_VOLUME, Math.max(0, rawVolume));
  const language = LANGUAGES.includes(o.language as Language)
    ? (o.language as Language)
    : DEFAULT_SETTINGS.language;
  const hapticsOn =
    typeof o.hapticsOn === "boolean" ? o.hapticsOn : DEFAULT_SETTINGS.hapticsOn;
  return { themeId, soundOn, volume, language, hapticsOn };
}

export function effectiveVolume(
  s: Pick<Settings, "soundOn" | "volume">,
): number {
  return s.soundOn ? s.volume / MAX_VOLUME : 0;
}
