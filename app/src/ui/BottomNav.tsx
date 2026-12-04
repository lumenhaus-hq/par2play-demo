import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { CutoutIcon } from "./CutoutIcon";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, space } from "./tokens";

export type Tab = "home" | "book" | "members" | "settings";
const PAD_X = space[4];
const DOT = 28;

const ITEMS = [
  { id: "home", label: "Home", cutout: "flag", href: "/home" },
  { id: "book", label: "Book", cutout: "tee", href: "/book" },
  { id: "members", label: "Members", cutout: "club", href: "/members" },
  { id: "settings", label: "Settings", cutout: "glove", href: "/settings" },
] as const;

export function BottomNav({ active }: { active: Tab }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduce = usePrefersReducedMotion();
  const [width, setWidth] = useState(0);
  const items = ITEMS;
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
      testID="bottom-nav"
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
              if (on) return;
              selection();
              if (item.id === "settings") router.push(item.href);
              else router.replace(item.href);
            }}
            style={styles.item}
            hoverStyle={styles.hover}
          >
            <CutoutIcon name={item.cutout} size={24} dim={!on} />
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
