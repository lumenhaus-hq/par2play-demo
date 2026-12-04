import { useEffect, useId } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, RadialGradient, Stop } from "react-native-svg";
import { usePrefersReducedMotion } from "../motion";
import { color } from "./tokens";

/**
 * Peak orb alphas are capped so muted text (#C2CDDC) still clears 7:1 over the
 * brightest blended pixel. Raise them only after rechecking contrast.
 */
const ORBS = [
  { tint: color.lime, alpha: 0.16, size: 1.25, left: "38%", top: "-22%", drift: [-28, 36], ms: 11000 },
  { tint: "#245BFF", alpha: 0.24, size: 1.45, left: "-55%", top: "42%", drift: [40, -30], ms: 14000 },
  { tint: "#14D45E", alpha: 0.12, size: 0.95, left: "45%", top: "62%", drift: [-24, -40], ms: 9000 },
] as const;

const ease = Easing.inOut(Easing.sin);

function Orb({ tint, alpha, size, left, top, drift, ms, reduce }: (typeof ORBS)[number] & { reduce: boolean }) {
  const id = useId().replace(/:/g, "");
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: ms, easing: ease }), -1, true);
    return () => cancelAnimation(t);
  }, [ms, reduce, t]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: drift[0] * t.value }, { translateY: drift[1] * t.value }, { scale: 1 + 0.08 * t.value }],
  }));
  return (
    <Animated.View style={[styles.orb, { left, top, width: `${size * 100}%` }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={`orb${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={tint} stopOpacity={alpha} />
            <Stop offset="0.45" stopColor={tint} stopOpacity={alpha * 0.55} />
            <Stop offset="1" stopColor={tint} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill={`url(#orb${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** Ball flight across the screen, drawn once per mount. */
function Flight({ reduce, strong }: { reduce: boolean; strong: boolean }) {
  const id = useId().replace(/:/g, "");
  const draw = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    draw.value = reduce ? 1 : withTiming(1, { duration: 1400, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  }, [draw, reduce]);
  const style = useAnimatedStyle(() => ({ opacity: draw.value, transform: [{ translateY: (1 - draw.value) * 24 }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinear id={`trail${id}`} x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={color.lime} stopOpacity={0} />
            <Stop offset="0.6" stopColor={color.lime} stopOpacity={strong ? 0.5 : 0.34} />
            <Stop offset="1" stopColor={color.lime} stopOpacity={strong ? 0.85 : 0.6} />
          </SvgLinear>
        </Defs>
        <Path d="M -8 196 C 20 96, 58 28, 112 46" stroke={`url(#trail${id})`} strokeWidth={0.7} fill="none" strokeLinecap="round" />
        <Path
          d="M -8 206 C 26 120, 66 60, 112 78"
          stroke={color.lime}
          strokeOpacity={0.16}
          strokeWidth={0.45}
          strokeDasharray="0.6 2.4"
          fill="none"
          strokeLinecap="round"
        />
        <Circle cx="93" cy="41" r="1.6" fill={color.lime} fillOpacity={strong ? 0.9 : 0.7} />
      </Svg>
    </Animated.View>
  );
}

/** The lively layer behind every screen: drifting glow plus a ball-flight arc. */
export function Energy({ strong = false }: { strong?: boolean }) {
  const reduce = usePrefersReducedMotion();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {ORBS.map((orb) => (
        <Orb key={orb.tint} {...orb} reduce={reduce} />
      ))}
      <Flight reduce={reduce} strong={strong} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: { position: "absolute", aspectRatio: 1 },
});
