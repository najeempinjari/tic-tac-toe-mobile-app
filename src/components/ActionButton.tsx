import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { showHint } from "../utils/hint";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type ButtonTheme = {
  buttonBg: string;
  buttonText: string;
  boardBg: string;
  titleColor: string;
  squareBorder: string;
};

type Props = {
  icon: IconName;
  label: string; // short text shown under the icon
  hint: string; // longer description: shown on long press and read out by screen readers
  onPress: () => void;
  theme: ButtonTheme;
  primary?: boolean; // the main action gets the theme's accent colour
  compact?: boolean; // smaller, for landscape
  accessibilityLabel?: string; // defaults to the visible label
};

export default function ActionButton({
  icon,
  label,
  hint,
  onPress,
  theme,
  primary = false,
  compact = false,
  accessibilityLabel,
}: Props) {
  const background = primary ? theme.buttonBg : theme.boardBg;
  const foreground = primary ? theme.buttonText : theme.titleColor;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => showHint(hint)}
      delayLongPress={350}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={hint}
      android_ripple={{ color: foreground + "33" }}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        { backgroundColor: background, borderColor: theme.squareBorder },
        pressed && styles.pressed,
      ]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={compact ? 22 : 26}
        color={foreground}
      />
      <Text style={[styles.label, { color: foreground }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 72,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    overflow: "hidden", // keeps the ripple inside the rounded corners
  },
  buttonCompact: { minHeight: 56, paddingVertical: 6, gap: 4 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  label: { fontSize: 12, fontWeight: "600", textAlign: "center" },
});
