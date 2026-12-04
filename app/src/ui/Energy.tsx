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
import Svg, { Circle, Defs, G, LinearGradient as SvgLinear, Path, RadialGradient, Rect, Stop } from "react-native-svg";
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

const GREEN = { x: 80, y: 40 } as const;

/** One wobbly ring around the green, like a contour on a course map. */
function contour(radius: number, seed: number): string {
  const points = Array.from({ length: 48 }, (_, step) => {
    const angle = (step / 48) * Math.PI * 2;
    const wobble = 1 + 0.09 * Math.sin(angle * 3 + seed) + 0.05 * Math.sin(angle * 5 - seed * 1.7);
    const x = GREEN.x + Math.cos(angle) * radius * wobble;
    const y = GREEN.y + Math.sin(angle) * radius * wobble * 1.15;
    return `${step === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `${points.join(" ")} Z`;
}

const CONTOURS = [6, 11, 17, 24, 32, 41, 51, 62, 74, 87].map((radius, index) => contour(radius, index * 0.9));
const STRIPES = Array.from({ length: 14 }, (_, index) => index);

/** Mown fairway stripes and course-map contours rising to a flagged green, where the ball flight lands. */
function Course({ strong }: { strong: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <RadialGradient id={`green${id}`} cx={`${GREEN.x}%`} cy={`${GREEN.y / 2}%`} r="60%">
          <Stop offset="0" stopColor={color.lime} stopOpacity={strong ? 0.2 : 0.16} />
          <Stop offset="0.35" stopColor="#14D45E" stopOpacity={0.07} />
          <Stop offset="1" stopColor="#14D45E" stopOpacity={0} />
        </RadialGradient>
        <SvgLinear id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#14D45E" stopOpacity={0.07} />
          <Stop offset="1" stopColor="#14D45E" stopOpacity={0.015} />
        </SvgLinear>
      </Defs>
      <G transform="rotate(-24 50 100)">
        {STRIPES.map((index) =>
          index % 2 === 0 ? <Rect key={index} x={-60 + index * 16} y={-80} width={8} height={360} fill={`url(#fade${id})`} /> : null,
        )}
      </G>
      <Rect x={0} y={0} width={100} height={200} fill={`url(#green${id})`} />
      {CONTOURS.map((d, index) => (
        <Path
          key={index}
          d={d}
          fill="none"
          stroke={index < 3 ? color.lime : "#8FB8FF"}
          strokeOpacity={index < 3 ? 0.22 : Math.max(0.05, 0.16 - index * 0.012)}
          strokeWidth={index < 3 ? 0.35 : 0.25}
        />
      ))}
      <Circle cx={GREEN.x} cy={GREEN.y} r={1.1} fill="#020806" fillOpacity={0.9} />
      <Path d={`M ${GREEN.x} ${GREEN.y} L ${GREEN.x} ${GREEN.y - 11}`} stroke={color.ink} strokeOpacity={0.55} strokeWidth={0.35} />
      <Path d={`M ${GREEN.x} ${GREEN.y - 11} L ${GREEN.x + 5.5} ${GREEN.y - 9.2} L ${GREEN.x} ${GREEN.y - 7.4} Z`} fill={color.lime} fillOpacity={0.75} />
    </Svg>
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
        <Path d="M -8 196 C 14 96, 50 22, 80 38" stroke={`url(#trail${id})`} strokeWidth={0.8} fill="none" strokeLinecap="round" />
        <Path
          d="M -8 206 C 26 120, 66 60, 112 78"
          stroke={color.lime}
          strokeOpacity={0.16}
          strokeWidth={0.45}
          strokeDasharray="0.6 2.4"
          fill="none"
          strokeLinecap="round"
        />
        <Circle cx="77.5" cy="38.6" r="1.4" fill={color.ink} fillOpacity={strong ? 0.95 : 0.8} />
      </Svg>
    </Animated.View>
  );
}

/** The lively layer behind every screen: a course map, drifting glow and a ball flight onto the green. */
export function Energy({ strong = false }: { strong?: boolean }) {
  const reduce = usePrefersReducedMotion();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Course strong={strong} />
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
