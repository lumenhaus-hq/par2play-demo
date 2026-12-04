import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const PAD = 4;
const GAP = space[2];
const travel = Easing.bezier(0.65, 0, 0.35, 1);

export function Tabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  const reduce = usePrefersReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.id === value));
  const tabWidth = options.length > 0 && width > 0 ? (width - PAD * 2 - GAP * (options.length - 1)) / options.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withTiming(index * (tabWidth + GAP), { duration: reduce ? 0 : 240, easing: travel });
  }, [index, reduce, tabWidth, x]);

  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={styles.row} accessibilityRole="tablist" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {tabWidth > 0 ? <Animated.View pointerEvents="none" style={[styles.indicator, { width: tabWidth }, indicator]} /> : null}
      {options.map((option) => {
        const on = option.id === value;
        return (
          <Tap
            key={option.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            aria-selected={on}
            lift={0}
            onPress={() => {
              selection();
              onChange(option.id);
            }}
            style={[styles.tab, on && tabWidth === 0 ? styles.onFallback : null]}
            hoverStyle={on ? null : styles.hover}
          >
            <Text kind="label" tone={on ? "onLime" : "ink"} align="center">
              {option.label}
            </Text>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: GAP, backgroundColor: color.card, borderRadius: radius.pill, padding: PAD },
  indicator: {
    position: "absolute",
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  tab: { flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  onFallback: { backgroundColor: color.lime },
  hover: { backgroundColor: color.ghostHover },
});
