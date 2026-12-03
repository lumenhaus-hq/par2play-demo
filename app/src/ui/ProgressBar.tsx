import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { usePrefersReducedMotion } from "../motion";
import { enterEase } from "./Rise";
import { color, radius } from "./tokens";

export function ProgressBar({ now, max, label = "Setup progress" }: { now: number; max: number; label?: string }) {
  const reduce = usePrefersReducedMotion();
  const target = max <= 0 ? 0 : Math.max(0, Math.min(1, now / max));
  const previous = max <= 0 ? 0 : Math.max(0, Math.min(1, (now - 1) / max));
  const fill = useSharedValue(reduce ? target : previous);

  useEffect(() => {
    fill.value = withTiming(target, { duration: reduce ? 0 : 600, easing: enterEase });
  }, [fill, reduce, target]);

  const animated = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now }}
      style={styles.track}
    >
      <Animated.View style={[styles.fill, animated]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: radius.pill, backgroundColor: color.track, overflow: "hidden" },
  fill: { height: "100%", width: "100%", backgroundColor: color.lime, transformOrigin: "left" },
});
