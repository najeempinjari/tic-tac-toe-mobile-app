import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ComponentProps, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type CardTheme = {
  boardBg: string;
  squareBorder: string;
  titleColor: string;
  buttonBg: string;
};

type Props = {
  icon: IconName;
  title: string;
  theme: CardTheme;
  children: ReactNode;
};

export default function SettingsCard({ icon, title, theme, children }: Props) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.boardBg, borderColor: theme.squareBorder },
      ]}
    >
      <View style={styles.header}>
        <MaterialCommunityIcons name={icon} size={20} color={theme.buttonBg} />
        <Text
          accessibilityRole="header"
          style={[styles.title, { color: theme.titleColor }]}
        >
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16, marginTop: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: "700" },
});
