import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSettings } from "../settings/SettingsContext";
import { DEFAULT_THEME, THEMES } from "../utils/themes";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { themeId, update } = useSettings();
  const theme = THEMES.find((x) => x.id === themeId) ?? DEFAULT_THEME;

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: theme.titleColor }]}>
        {t("theme")}
      </Text>
      <View style={styles.swatchRow}>
        {THEMES.map((th) => (
          <Pressable
            key={th.id}
            onPress={() => update({ themeId: th.id })}
            accessibilityRole="button"
            accessibilityLabel={th.name}
            accessibilityState={{ selected: th.id === themeId }}
            style={[
              styles.swatch,
              {
                backgroundColor: th.boardBg,
                borderColor: th.id === themeId ? th.xColor : "transparent",
              },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.themeName, { color: theme.statusColor }]}>
        {theme.name}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 16, fontWeight: "700", marginTop: 24, marginBottom: 10 },
  swatchRow: { flexDirection: "row", flexWrap: "wrap" },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
    margin: 6,
    borderWidth: 3,
  },
  themeName: { fontSize: 13, marginTop: 6, marginLeft: 6 },
});
