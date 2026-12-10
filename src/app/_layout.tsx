import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import i18n, { resolveLanguage } from "../i18n";
import { SettingsProvider, useSettings } from "../settings/SettingsContext";
import { StatsProvider } from "../stats/StatsContext";
import { DEFAULT_THEME, THEMES } from "../utils/themes";

SplashScreen.preventAutoHideAsync();

function AppShell() {
  const { loaded, themeId, language } = useSettings();
  const { t } = useTranslation();
  const theme = THEMES.find((x) => x.id === themeId) ?? DEFAULT_THEME;
  const [fontsLoaded, fontError] = useFonts(MaterialCommunityIcons.font);

  useEffect(() => {
    i18n.changeLanguage(resolveLanguage(language));
  }, [language]);

  useEffect(() => {
    if (loaded && (fontsLoaded || fontError)) SplashScreen.hideAsync();
  }, [loaded, fontsLoaded, fontError]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="settings"
        options={{
          presentation: "modal",
          headerShown: true,
          title: t("settings"),
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.titleColor,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <StatsProvider>
        <AppShell />
      </StatsProvider>
    </SettingsProvider>
  );
}
