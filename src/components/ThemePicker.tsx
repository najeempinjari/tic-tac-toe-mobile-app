import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type PickerTheme = {
  id: string;
  name: string;
  background: string;
  boardBg: string;
  squareEmpty: string;
  squareBorder: string;
  winBg: string;
  xColor: string;
  oColor: string;
  titleColor: string;
};

type Props = {
  themes: PickerTheme[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: string; // the active theme's accent colour, used for the selection border and badge
  onAccent: string; // the colour of text drawn on that accent
  label: string; // names the group for screen readers
};

// X wins along the diagonal, with two Os, so every colour of the theme appears in the preview.
const PREVIEW: (string | null)[] = [
  "X",
  "O",
  null,
  null,
  "X",
  "O",
  null,
  null,
  "X",
];
const WINNING = new Set([0, 4, 8]);
const CELL = 26;

export default function ThemePicker({
  themes,
  selectedId,
  onSelect,
  accent,
  onAccent,
  label,
}: Props) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.grid}
    >
      {themes.map((th) => {
        const selected = th.id === selectedId;
        return (
          <Pressable
            key={th.id}
            onPress={() => onSelect(th.id)}
            accessibilityRole="radio"
            accessibilityLabel={th.name}
            accessibilityState={{ selected }}
            style={[
              styles.option,
              {
                backgroundColor: th.background,
                borderColor: selected ? accent : th.squareBorder,
              },
            ]}
          >
            <View style={[styles.preview, { backgroundColor: th.boardBg }]}>
              {PREVIEW.map((mark, i) => (
                <View
                  key={i}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: WINNING.has(i)
                        ? th.winBg
                        : th.squareEmpty,
                      borderColor: th.squareBorder,
                    },
                  ]}
                >
                  {mark ? (
                    <Text
                      style={[
                        styles.mark,
                        { color: mark === "X" ? th.xColor : th.oColor },
                      ]}
                    >
                      {mark}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
            <Text style={[styles.name, { color: th.titleColor }]}>
              {th.name}
            </Text>
            {selected ? (
              <View style={[styles.badge, { backgroundColor: accent }]}>
                <MaterialCommunityIcons
                  name="check"
                  size={14}
                  color={onAccent}
                />
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  option: {
    flexBasis: "47%",
    flexGrow: 1,
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
  },
  preview: {
    width: CELL * 3,
    flexDirection: "row",
    flexWrap: "wrap",
    borderRadius: 6,
    overflow: "hidden",
  },
  cell: {
    width: CELL,
    height: CELL,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
  },
  mark: { fontSize: 15, fontWeight: "800" },
  name: { fontSize: 14, fontWeight: "600" },
  badge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
});
