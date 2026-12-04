import {
  Armchair,
  Award,
  Calendar,
  Camera,
  Clock,
  Flag,
  Flame,
  Footprints,
  Layers,
  Lightbulb,
  Radar,
  Repeat,
  Route,
  Smile,
  Sparkles,
  Timer,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { StoryIcon } from "../booking-content";
import { usePrefersReducedMotion } from "../motion";
import { color } from "./tokens";

type Loop = "spin" | "sway" | "bob" | "pulse" | "step";

const ICONS: Record<StoryIcon, { Icon: LucideIcon; loop: Loop }> = {
  footprints: { Icon: Footprints, loop: "step" },
  armchair: { Icon: Armchair, loop: "bob" },
  sparkles: { Icon: Sparkles, loop: "pulse" },
  flame: { Icon: Flame, loop: "pulse" },
  lightbulb: { Icon: Lightbulb, loop: "pulse" },
  camera: { Icon: Camera, loop: "bob" },
  award: { Icon: Award, loop: "sway" },
  route: { Icon: Route, loop: "step" },
  wallet: { Icon: Wallet, loop: "bob" },
  clock: { Icon: Clock, loop: "spin" },
  flag: { Icon: Flag, loop: "sway" },
  radar: { Icon: Radar, loop: "spin" },
  timer: { Icon: Timer, loop: "sway" },
  layers: { Icon: Layers, loop: "bob" },
  calendar: { Icon: Calendar, loop: "bob" },
  repeat: { Icon: Repeat, loop: "spin" },
  smile: { Icon: Smile, loop: "sway" },
};

/** One loop is 3 s, inside the 2.5–4 s card-loop band. */
const CYCLE = 3000;
const ease = Easing.inOut(Easing.sin);

/** A story icon on a lime-tinted disc that idles in a loop and pops when `popKey` changes. */
export function LiveIcon({
  name,
  popKey = 0,
  size = 44,
  lit = false,
}: {
  name: StoryIcon;
  popKey?: number;
  size?: number;
  lit?: boolean;
}) {
  const { Icon, loop } = ICONS[name];
  const reduce = usePrefersReducedMotion();
  const t = useSharedValue(0);
  const pop = useSharedValue(1);

  useEffect(() => {
    if (reduce) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    const half = loop === "spin" ? CYCLE * 2 : CYCLE / 2;
    t.value = loop === "spin"
      ? withRepeat(withTiming(1, { duration: half, easing: Easing.linear }), -1, false)
      : withRepeat(withTiming(1, { duration: half, easing: ease }), -1, true);
    return () => cancelAnimation(t);
  }, [loop, reduce, t]);

  useEffect(() => {
    if (popKey === 0 || reduce) return;
    pop.value = withSequence(withTiming(1.32, { duration: 110 }), withSpring(1, { damping: 7, stiffness: 260 }));
  }, [popKey, pop, reduce]);

  const motion = useAnimatedStyle(() => {
    const v = t.value;
    switch (loop) {
      case "spin":
        return { transform: [{ scale: pop.value }, { rotate: `${v * 360}deg` }] };
      case "sway":
        return { transform: [{ scale: pop.value }, { rotate: `${(v - 0.5) * 18}deg` }] };
      case "bob":
        return { transform: [{ scale: pop.value }, { translateY: -3 * v }] };
      case "pulse":
        return { transform: [{ scale: pop.value * (1 + 0.12 * v) }], opacity: 0.8 + 0.2 * v };
      case "step":
        return { transform: [{ scale: pop.value }, { translateX: (v - 0.5) * 5 }] };
      default: {
        const unhandled: never = loop;
        return unhandled;
      }
    }
  });

  return (
    <View
      style={[
        styles.disc,
        { width: size, height: size, borderRadius: size / 2 },
        lit ? styles.discLit : null,
      ]}
      aria-hidden
    >
      <Animated.View style={motion}>
        <Icon size={Math.round(size * 0.5)} color={lit ? color.onLime : color.lime} strokeWidth={2.2} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(198,255,26,0.12)",
    borderWidth: 1,
    borderColor: "rgba(198,255,26,0.35)",
  },
  discLit: { backgroundColor: color.lime, borderColor: color.lime },
});
