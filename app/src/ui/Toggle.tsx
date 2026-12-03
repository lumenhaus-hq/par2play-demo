import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { enterEase } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius } from "./tokens";

const TRACK = 52;
const KNOB = 26;
const INSET = 3;

export function Toggle({
  label,
  body,
  on,
  onChange,
}: {
  label: string;
  body?: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  const reduce = usePrefersReducedMotion();
  const progress = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(on ? 1 : 0, { duration: reduce ? 0 : 180, easing: enterEase });
  }, [on, progress, reduce]);

  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * (TRACK - KNOB - INSET * 2) }],
  }));

  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text kind="label">{label}</Text>
        {body ? (
          <Text kind="body" tone="muted">
            {body}
          </Text>
        ) : null}
      </View>
      <Tap
        accessibilityRole="switch"
        accessibilityLabel={label}
        aria-checked={on}
        accessibilityState={{ checked: on }}
        lift={0}
        onPress={() => {
          selection();
          onChange(!on);
        }}
        style={[styles.track, on && styles.trackOn]}
      >
        <Animated.View style={[styles.knob, on && styles.knobOn, knob]} />
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  track: {
    width: TRACK,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: color.track,
    justifyContent: "center",
    paddingHorizontal: INSET,
  },
  trackOn: { backgroundColor: color.lime },
  knob: { width: KNOB, height: KNOB, borderRadius: 999, backgroundColor: color.ink },
  knobOn: { backgroundColor: color.onLime },
});
