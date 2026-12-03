import { CalendarDays, Home, Settings } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, space } from "./tokens";

type Tab = "home" | "book" | "settings";
const PAD_X = space[4];
const DOT = 28;

export function BottomNav({
  active,
  onHome,
  onBook,
  onSettings,
}: {
  active: Tab;
  onHome: () => void;
  onBook: () => void;
  onSettings: () => void;
}) {
  const insets = useSafeAreaInsets();
  const reduce = usePrefersReducedMotion();
  const [width, setWidth] = useState(0);
  const items = [
    { id: "home" as const, label: "Home", Icon: Home, onPress: onHome },
    { id: "book" as const, label: "Book", Icon: CalendarDays, onPress: onBook },
    { id: "settings" as const, label: "Settings", Icon: Settings, onPress: onSettings },
  ];
  const index = items.findIndex((item) => item.id === active);
  const slot = width > 0 ? (width - PAD_X * 2) / items.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withTiming(PAD_X + slot * index + slot / 2 - DOT / 2, {
      duration: reduce ? 0 : 240,
      easing: Easing.bezier(0.65, 0, 0.35, 1),
    });
  }, [index, reduce, slot, x]);

  const bar = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space[3]) }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {slot > 0 ? <Animated.View pointerEvents="none" style={[styles.indicator, bar]} /> : null}
      {items.map((item) => {
        const on = item.id === active;
        return (
          <Tap
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: on }}
            lift={0}
            onPress={() => {
              selection();
              item.onPress();
            }}
            style={styles.item}
            hoverStyle={styles.hover}
          >
            <item.Icon color={on ? color.lime : color.muted} size={22} strokeWidth={on ? 2.6 : 2.2} />
            <Text kind="caption" tone={on ? "ink" : "muted"}>
              {item.label}
            </Text>
          </Tap>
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
    paddingTop: space[3],
    paddingHorizontal: PAD_X,
  },
  indicator: {
    position: "absolute",
    top: 0,
    left: 0,
    width: DOT,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: color.lime,
  },
  item: { flex: 1, alignItems: "center", gap: 4, paddingVertical: space[1], borderRadius: 14, minHeight: 48 },
  hover: { backgroundColor: color.ghostHover },
});
