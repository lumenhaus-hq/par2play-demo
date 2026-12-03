import { StyleSheet, View } from "react-native";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius } from "./tokens";

export function Chip({ label, tone = "light" }: { label: string; tone?: "light" | "dark" }) {
  return (
    <View style={[styles.chip, tone === "dark" ? styles.dark : styles.light]}>
      <Text kind="caption" tone={tone === "dark" ? "onLime" : "ink"}>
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
  light: { backgroundColor: color.track, borderWidth: 1, borderColor: color.line },
  dark: { backgroundColor: color.lime },
  choice: {
    minHeight: 44,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    justifyContent: "center",
    borderWidth: 1,
  },
  choiceOff: { backgroundColor: color.card, borderColor: color.line },
  choiceOffHover: { backgroundColor: color.cardHover },
  choiceOn: { backgroundColor: color.lime, borderColor: color.lime },
  choiceOnHover: { backgroundColor: color.limeHover },
});

export function ChoiceChip({
  label,
  selected,
  onPress,
  role = "checkbox",
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: "checkbox" | "radio";
}) {
  return (
    <Tap
      accessibilityRole={role}
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      lift={0}
      style={[styles.choice, selected ? styles.choiceOn : styles.choiceOff]}
      hoverStyle={selected ? styles.choiceOnHover : styles.choiceOffHover}
    >
      <Text kind="label" tone={selected ? "onLime" : "ink"}>
        {label}
      </Text>
    </Tap>
  );
}
