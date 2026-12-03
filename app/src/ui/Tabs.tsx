import { Pressable, StyleSheet, View } from "react-native";
import { selection } from "../haptics";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

export function Tabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {options.map((option) => {
        const on = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              selection();
              onChange(option.id);
            }}
            style={[styles.tab, on ? styles.on : styles.off]}
          >
            <Text kind="label" tone={on ? "onLime" : "ink"} align="center">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space[2], backgroundColor: color.card, borderRadius: radius.pill, padding: 4 },
  tab: { flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  on: { backgroundColor: color.lime },
  off: { backgroundColor: "transparent" },
});
