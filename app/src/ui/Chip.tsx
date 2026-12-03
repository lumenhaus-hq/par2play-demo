import { StyleSheet, View } from "react-native";
import { Text } from "./Text";
import { color, radius } from "./tokens";

export function Chip({ label, tone = "light" }: { label: string; tone?: "light" | "dark" }) {
  return (
    <View style={[styles.chip, tone === "dark" ? styles.dark : styles.light]}>
      <Text kind="caption" tone={tone === "dark" ? "onSheet" : "ink"}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    overflow: "hidden",
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  light: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  dark: { backgroundColor: color.sheet },
});
