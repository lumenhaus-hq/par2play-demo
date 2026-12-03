import { CalendarDays, Home, Settings } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selection } from "../haptics";
import { Text } from "./Text";
import { color, space } from "./tokens";

type Tab = "home" | "match" | "settings";

export function BottomNav({
  active,
  onHome,
  onMatch,
  onSettings,
}: {
  active: Tab;
  onHome: () => void;
  onMatch: () => void;
  onSettings: () => void;
}) {
  const insets = useSafeAreaInsets();
  const items = [
    { id: "home" as const, label: "Home", Icon: Home, onPress: onHome },
    { id: "match" as const, label: "Book", Icon: CalendarDays, onPress: onMatch },
    { id: "settings" as const, label: "Settings", Icon: Settings, onPress: onSettings },
  ];
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space[3]) }]}>
      {items.map((item) => {
        const on = item.id === active;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: on }}
            onPress={() => {
              selection();
              item.onPress();
            }}
            style={styles.item}
          >
            <item.Icon color={on ? color.lime : color.muted} size={22} strokeWidth={2.2} />
            <Text kind="caption" tone={on ? "ink" : "muted"}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: color.line,
    backgroundColor: color.sheet,
    paddingTop: space[2],
    paddingHorizontal: space[4],
  },
  item: { flex: 1, alignItems: "center", gap: 4, paddingVertical: space[1] },
});
