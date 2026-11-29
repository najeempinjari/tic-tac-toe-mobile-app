import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";

// i18next renamed one option between major versions (initImmediate became initAsync).
// Both are set so initialisation is synchronous on either. The unknown one is ignored.
const options = {
  resources: { en: { translation: en } },
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
  initAsync: false,
  initImmediate: false,
};

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init(options);

export default i18n;
