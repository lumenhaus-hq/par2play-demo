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
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import type { StoryIcon } from "../booking-content";
import { usePrefersReducedMotion } from "../motion";
import { color } from "./tokens";

const ICONS: Record<StoryIcon, LucideIcon> = {
  footprints: Footprints,
  armchair: Armchair,
  sparkles: Sparkles,
  flame: Flame,
  lightbulb: Lightbulb,
  camera: Camera,
  award: Award,
  route: Route,
  wallet: Wallet,
  clock: Clock,
  flag: Flag,
  radar: Radar,
  timer: Timer,
  layers: Layers,
  calendar: Calendar,
  repeat: Repeat,
  smile: Smile,
};

/** A story icon on a lime-tinted disc. Still until `popKey` changes, then it pops once. */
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
  const Icon = ICONS[name];
  const reduce = usePrefersReducedMotion();
  const pop = useSharedValue(1);

  useEffect(() => {
    if (popKey === 0 || reduce) return;
    pop.value = withSequence(withTiming(1.32, { duration: 110 }), withSpring(1, { damping: 7, stiffness: 260 }));
  }, [popKey, pop, reduce]);

  const motion = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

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
