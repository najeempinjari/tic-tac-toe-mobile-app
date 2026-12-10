import { MaterialCommunityIcons } from "@expo/vector-icons";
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
import SettingsCard from "../components/SettingsCard";
import SettingSwitchRow from "../components/SettingSwitchRow";
import ThemePicker from "../components/ThemePicker";
import VolumeSlider from "../components/VolumeSlider";
import { LANGUAGES, MAX_VOLUME } from "../settings/settings";
import { useSettings } from "../settings/SettingsContext";
import { useStats } from "../stats/StatsContext";
import { DEFAULT_THEME, THEMES } from "../utils/themes";
import { useHaptics } from "../utils/useHaptics";

// Language names are shown in their own language on purpose.
const LANGUAGE_NAMES = { en: "English", hi: "हिन्दी", mr: "मराठी" } as const;

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { themeId, soundOn, volume, language, update, hapticsOn } =
    useSettings();
  const { step: hapticStep } = useHaptics();
  const { stats, reset } = useStats();
  const theme = THEMES.find((x) => x.id === themeId) ?? DEFAULT_THEME;

  const volumeIcon =
    !soundOn || volume === 0
      ? "volume-off"
      : volume <= 3
        ? "volume-low"
        : volume <= 7
          ? "volume-medium"
          : "volume-high";
  const volumeText = t("volumeValue", { level: volume, max: MAX_VOLUME });

  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsCard icon="palette-outline" title={t("theme")} theme={theme}>
          <ThemePicker
            themes={THEMES}
            selectedId={themeId}
            onSelect={(id) => {
              if (id !== themeId) hapticStep();
              update({ themeId: id });
            }}
            accent={theme.buttonBg}
            onAccent={theme.buttonText}
            label={t("theme")}
          />
        </SettingsCard>

        <SettingsCard
          icon="volume-high"
          title={t("soundAndFeedback")}
          theme={theme}
        >
          <SettingSwitchRow
            label={t("sound")}
            value={soundOn}
            onValueChange={(value) => update({ soundOn: value })}
            theme={theme}
          />
          <View style={styles.volumeBlock}>
            <View style={styles.volumeHeader}>
              <MaterialCommunityIcons
                name={volumeIcon}
                size={22}
                color={theme.titleColor}
              />
              <Text style={[styles.rowText, { color: theme.titleColor }]}>
                {volumeText}
              </Text>
            </View>
            <VolumeSlider
              value={volume}
              max={MAX_VOLUME}
              // raising the volume while muted unmutes; dragging to 0 leaves the sound setting alone
              onChange={(level) =>
                update(
                  level > 0 ? { volume: level, soundOn: true } : { volume: 0 },
                )
              }
              theme={theme}
              label={t("volume")}
              valueText={volumeText}
              dimmed={!soundOn}
              onStep={hapticStep}
            />
          </View>
          <SettingSwitchRow
            label={t("haptics")}
            value={hapticsOn}
            onValueChange={(value) => update({ hapticsOn: value })}
            theme={theme}
          />
        </SettingsCard>

        <SettingsCard icon="translate" title={t("language")} theme={theme}>
          <View style={styles.choices}>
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
                    styles.choice,
                    selected && { backgroundColor: theme.buttonBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.rowText,
                      { color: selected ? theme.buttonText : theme.titleColor },
                    ]}
                  >
                    {label}
                  </Text>
                  {selected ? (
                    <MaterialCommunityIcons
                      name="check"
                      size={20}
                      color={theme.buttonText}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </SettingsCard>

        <SettingsCard
          icon="chart-box-outline"
          title={t("statsTitle")}
          theme={theme}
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
          <Pressable
            onPress={() =>
              Alert.alert(t("resetStatsTitle"), t("resetStatsMessage"), [
                { text: t("cancel"), style: "cancel" },
                { text: t("reset"), style: "destructive", onPress: reset },
              ])
            }
            accessibilityRole="button"
            style={[styles.resetButton, { borderColor: theme.squareBorder }]}
          >
            <MaterialCommunityIcons
              name="delete-outline"
              size={20}
              color={theme.titleColor}
            />
            <Text style={[styles.rowText, { color: theme.titleColor }]}>
              {t("resetStats")}
            </Text>
          </Pressable>
        </SettingsCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  rowText: { fontSize: 16, flexShrink: 1 },
  volumeBlock: { marginTop: 8 },
  volumeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  choices: { gap: 6 },
  choice: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  resetButton: {
    marginTop: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
  },
});
