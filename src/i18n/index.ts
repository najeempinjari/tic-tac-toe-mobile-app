import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import type { Language } from "../settings/settings";
import en from "./locales/en.json";
import hi from "./locales/hi.json";
import mr from "./locales/mr.json";

export const SUPPORTED = ["en", "hi", "mr"] as const;
export type AppLanguage = (typeof SUPPORTED)[number];

export function deviceLanguage(): AppLanguage {
  const code = getLocales()[0]?.languageCode ?? "en";
  return (SUPPORTED as readonly string[]).includes(code)
    ? (code as AppLanguage)
    : "en";
}

export function resolveLanguage(setting: Language): AppLanguage {
  return setting === "system" ? deviceLanguage() : setting;
}

// i18next renamed one option between major versions (initImmediate became initAsync).
// Both are set so initialisation is synchronous on either. The unknown one is ignored.
const options = {
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    mr: { translation: mr },
  },
  lng: deviceLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
  initAsync: false,
  initImmediate: false,
};

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init(options);

export default i18n;
