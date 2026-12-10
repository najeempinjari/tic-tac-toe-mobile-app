import "./src/i18n";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));

// Most tests render screens without a navigator.
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));

jest.mock("@expo/vector-icons", () => {
  const MaterialCommunityIcons = () => null;
  MaterialCommunityIcons.font = {};
  return { MaterialCommunityIcons };
});

jest.mock("./src/utils/useReduceMotion", () => ({
  useReduceMotion: () => true,
}));

jest.mock("expo-haptics", () => ({
  performAndroidHapticsAsync: jest.fn(() => Promise.resolve()),
  AndroidHaptics: {
    Clock_Tick: "clock-tick",
    Confirm: "confirm",
    Reject: "reject",
    Long_Press: "long-press",
  },
}));
