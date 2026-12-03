import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { BOOK_TABS, type BookTabId } from "../booking-content";
import { selection } from "../haptics";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

/** Subtabs that each open a booking subpage. Wraps on narrow widths. */
export function BookTabs({ active }: { active: BookTabId | "hub" }) {
  const router = useRouter();
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {BOOK_TABS.map((tab) => {
        const on = tab.id === active;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (on) return;
              selection();
              router.push(tab.href);
            }}
            style={[styles.tab, on ? styles.on : styles.off]}
          >
            <Text kind="caption" tone={on ? "onLime" : "ink"} align="center">
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space[2],
  },
  tab: {
    minHeight: 44,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  on: { backgroundColor: color.lime, borderColor: color.lime },
  off: { backgroundColor: color.card, borderColor: color.line },
});
