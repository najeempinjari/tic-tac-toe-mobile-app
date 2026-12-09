import { StyleSheet, Switch, Text, View } from "react-native";

type SwitchTheme = {
  titleColor: string;
  buttonBg: string;
  buttonText: string;
  squareBorder: string;
};

type Props = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  theme: SwitchTheme;
};

export default function SettingSwitchRow({
  label,
  value,
  onValueChange,
  theme,
}: Props) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.titleColor }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={label}
        trackColor={{ false: theme.squareBorder, true: theme.buttonBg }}
        thumbColor={value ? theme.buttonText : theme.titleColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { flexShrink: 1, fontSize: 16 },
});
