import { useTranslation } from "react-i18next";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LANGUAGES, MAX_VOLUME } from "../settings/settings";
import { useSettings } from "../settings/SettingsContext";
import { useStats } from "../stats/StatsContext";
import { DEFAULT_THEME, THEMES } from "../utils/themes";

// Language names are shown in their own language on purpose.
const LANGUAGE_NAMES = { en: "English", hi: "हिन्दी", mr: "मराठी" } as const;

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { themeId, soundOn, volume, language, update, volumeUp, volumeDown } =
    useSettings();
  const { stats, reset } = useStats();
  const theme = THEMES.find((x) => x.id === themeId) ?? DEFAULT_THEME;

  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <ScrollView contentContainerStyle={styles.content}>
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

          <Text style={[styles.heading, { color: theme.titleColor }]}>
            {t("sound")}
          </Text>
          <Pressable
            onPress={() => update({ soundOn: !soundOn })}
            accessibilityRole="switch"
            accessibilityLabel={t("sound")}
            accessibilityState={{ checked: soundOn }}
            style={[styles.row, { backgroundColor: theme.boardBg }]}
          >
            <Text style={[styles.rowText, { color: theme.titleColor }]}>
              {soundOn ? t("soundOn") : t("soundOff")}
            </Text>
          </Pressable>
          <View style={[styles.row, { backgroundColor: theme.boardBg }]}>
            <Pressable
              onPress={volumeDown}
              disabled={volume <= 0}
              accessibilityRole="button"
              accessibilityLabel={t("volumeDown")}
              accessibilityState={{ disabled: volume <= 0 }}
              style={[
                styles.stepper,
                {
                  backgroundColor: theme.buttonBg,
                  opacity: volume <= 0 ? 0.4 : 1,
                },
              ]}
            >
              <Text style={[styles.stepperText, { color: theme.buttonText }]}>
                −
              </Text>
            </Pressable>
            <Text style={[styles.rowText, { color: theme.titleColor }]}>
              {t("volumeValue", { level: volume, max: MAX_VOLUME })}
            </Text>
            <Pressable
              onPress={volumeUp}
              disabled={volume >= MAX_VOLUME}
              accessibilityRole="button"
              accessibilityLabel={t("volumeUp")}
              accessibilityState={{ disabled: volume >= MAX_VOLUME }}
              style={[
                styles.stepper,
                {
                  backgroundColor: theme.buttonBg,
                  opacity: volume >= MAX_VOLUME ? 0.4 : 1,
                },
              ]}
            >
              <Text style={[styles.stepperText, { color: theme.buttonText }]}>
                +
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.heading, { color: theme.titleColor }]}>
            {t("language")}
          </Text>
          {LANGUAGES.map((code) => {
            const selected = language === code;
            const label =
              code === "system" ? t("languageSystem") : LANGUAGE_NAMES[code];
            return (
              <Pressable
                key={code}
                onPress={() => update({ language: code })}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ selected }}
                style={[
                  styles.row,
                  {
                    backgroundColor: theme.boardBg,
                    borderWidth: 2,
                    borderColor: selected ? theme.xColor : "transparent",
                  },
                ]}
              >
                <Text style={[styles.rowText, { color: theme.titleColor }]}>
                  {label}
                </Text>
                {selected ? (
                  <Text style={[styles.rowText, { color: theme.xColor }]}>
                    ✓
                  </Text>
                ) : null}
              </Pressable>
            );
          })}

          <Text style={[styles.heading, { color: theme.titleColor }]}>
            {t("statsTitle")}
          </Text>
          <View
            style={[
              styles.row,
              {
                backgroundColor: theme.boardBg,
                flexDirection: "column",
                alignItems: "flex-start",
              },
            ]}
          >
            <Text
              style={[
                styles.rowText,
                { color: theme.titleColor, marginBottom: 6 },
              ]}
            >
              {t("statsTwoPlayer", {
                x: stats.twoPlayer.x,
                o: stats.twoPlayer.o,
                draws: stats.twoPlayer.draws,
              })}
            </Text>
            <Text style={[styles.rowText, { color: theme.titleColor }]}>
              {t("statsVsComputer", {
                wins: stats.vsComputer.wins,
                losses: stats.vsComputer.losses,
                draws: stats.vsComputer.draws,
              })}
            </Text>
          </View>
          <Pressable
            onPress={() =>
              Alert.alert(t("resetStatsTitle"), t("resetStatsMessage"), [
                { text: t("cancel"), style: "cancel" },
                { text: t("reset"), style: "destructive", onPress: reset },
              ])
            }
            accessibilityRole="button"
            style={[
              styles.row,
              { backgroundColor: theme.buttonBg, justifyContent: "center" },
            ]}
          >
            <Text style={[styles.rowText, { color: theme.buttonText }]}>
              {t("resetStats")}
            </Text>
          </Pressable>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  rowText: { fontSize: 16, flexShrink: 1 },
  stepper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperText: { fontSize: 24, fontWeight: "700" },
});
