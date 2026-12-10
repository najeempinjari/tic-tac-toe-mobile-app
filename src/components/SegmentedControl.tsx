import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

export type Segment<T extends string> = {
  value: T;
  label: string;
  icon: IconName;
};

type SegmentTheme = {
  boardBg: string;
  squareBorder: string;
  titleColor: string;
  buttonBg: string;
  buttonText: string;
};

type Props<T extends string> = {
  segments: Segment<T>[];
  // NoInfer ties the type to the segments, so a value that matches none of them is a type error.
  value: NoInfer<T>;
  onChange: (value: T) => void;
  theme: SegmentTheme;
  accessibilityLabel: string; // names the whole group for screen readers, e.g. "Mode"
  compact?: boolean;
};

export default function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  theme,
  accessibilityLabel,
  compact = false,
}: Props<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.track,
        { backgroundColor: theme.boardBg, borderColor: theme.squareBorder },
      ]}
    >
      {segments.map((segment) => {
        const selected = segment.value === value;
        const foreground = selected ? theme.buttonText : theme.titleColor;
        return (
          <Pressable
            key={segment.value}
            // choosing the option that is already selected does nothing
            onPress={() => {
              if (!selected) onChange(segment.value);
            }}
            accessibilityRole="radio"
            accessibilityLabel={segment.label}
            accessibilityState={{ selected }}
            android_ripple={{ color: foreground + "33" }}
            style={[
              styles.segment,
              compact && styles.segmentCompact,
              selected && { backgroundColor: theme.buttonBg },
            ]}
          >
            <MaterialCommunityIcons
              name={segment.icon}
              size={compact ? 18 : 20}
              color={foreground}
            />
            <Text
              style={[
                styles.label,
                { color: foreground },
                selected && styles.labelSelected,
              ]}
              numberOfLines={2}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
  segment: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 12,
    overflow: "hidden", // keeps the ripple inside the rounded corners
  },
  segmentCompact: { minHeight: 40, paddingVertical: 4 },
  label: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  labelSelected: { fontWeight: "700" },
});
