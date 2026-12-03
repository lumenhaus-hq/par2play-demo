import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { CATALOG } from "../catalog";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { photos } from "../photos";
import type { Recommendation, RecommendationId } from "../recommend";
import { Chip } from "./Chip";
import { Text } from "./Text";
import { color, elevation, radius, space } from "./tokens";

export const heroFor: Record<RecommendationId, number> = {
  membership: photos.lounge,
  bay: photos.bays,
  lessons: photos.coach,
  "swing-evaluation": photos.launch,
  juniors: photos.juniors,
  events: photos.group,
  "members-day": photos.lounge,
};

function chipsFor(item: Recommendation): string[] {
  switch (item.id) {
    case "membership":
      return [`$${CATALOG.membership.amount}/mo`, CATALOG.membership.access];
    case "bay":
      return [`$${CATALOG.bay.amount}/hour`, item.recurring ? "Weekly hold" : "1 hour"];
    case "lessons":
      return [`$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`, CATALOG.lessons.coaches[0]];
    case "swing-evaluation":
      return [`$${CATALOG.swingEvaluation.amount}`, `${CATALOG.swingEvaluation.minutes} min`];
    case "juniors":
      return [`$${CATALOG.juniors.amount}/mo`];
    case "events":
      return [CATALOG.events.priceLabel];
    case "members-day":
      return [CATALOG.membersDay.priceLabel, "1 hour"];
    default: {
      const exhaustive: never = item.id;
      return exhaustive;
    }
  }
}

export function RecommendationStack({
  items,
  index,
  why,
  onSwipeNext,
  onSwipeBook,
}: {
  items: readonly Recommendation[];
  index: number;
  why: string;
  onSwipeNext: () => void;
  onSwipeBook: () => void;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const translateX = useSharedValue(0);
  const enter = useSharedValue(reduceMotion ? 1 : 0);
  const reduce = useSharedValue(reduceMotion);
  const current = items[index % Math.max(items.length, 1)];
  const next = items.length > 1 ? items[(index + 1) % items.length] : null;
  const after = items.length > 2 ? items[(index + 2) % items.length] : null;

  useEffect(() => {
    reduce.value = reduceMotion;
    enter.value = reduceMotion ? 1 : 0;
    if (!reduceMotion) enter.value = withSpring(1, { damping: 14, stiffness: 180 });
  }, [enter, reduce, reduceMotion, index]);

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-24, 24])
    .onUpdate((event) => {
      translateX.value = Math.max(-88, Math.min(88, event.translationX));
    })
    .onEnd((event) => {
      const book = event.translationX > 56 || event.velocityX > 700;
      const another = (event.translationX < -56 || event.velocityX < -700) && items.length > 1;
      translateX.value = withTiming(0, { duration: reduce.value ? 0 : 160 });
      if (book) {
        runOnJS(selection)();
        runOnJS(onSwipeBook)();
      } else if (another) {
        runOnJS(selection)();
        runOnJS(onSwipeNext)();
      }
    });

  const front = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${translateX.value / 18}deg` },
      { translateY: (1 - enter.value) * 36 },
      { scale: 0.94 + enter.value * 0.06 },
    ],
    opacity: 0.35 + enter.value * 0.65,
  }));

  if (!current) return null;

  return (
    <View style={styles.stack} accessibilityHint="Swipe right to book. Swipe left for another. The buttons below do the same.">
      {after ? <Peek image={heroFor[after.id]} inset={24} rotate="-2.5deg" /> : null}
      {next ? <Peek image={heroFor[next.id]} inset={14} rotate="2deg" /> : null}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, front]}>
          <Image source={heroFor[current.id]} style={styles.hero} accessibilityLabel="" />
          <LinearGradient colors={["transparent", "rgba(7,20,40,0.88)"]} style={styles.shade} />
          <View style={styles.badge}>
            <Text kind="mark" tone="lime">
              {index === 0 ? "Top pick" : `Option ${index + 1}`}
            </Text>
          </View>
          <View style={styles.overlay}>
            <View style={styles.chips}>
              {chipsFor(current).map((chip) => (
                <Chip key={chip} label={chip} />
              ))}
            </View>
            <Text kind="title" tone="onSheet" accessibilityRole="header" aria-level={2}>
              {current.title}
            </Text>
            <Text kind="body" tone="onSheet">
              {why}
            </Text>
            <Text kind="caption" tone="onSheet">
              {current.reason}
            </Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function Peek({ image, inset, rotate }: { image: number; inset: number; rotate: string }) {
  return (
    <View
      pointerEvents="none"
      style={[styles.peek, { left: inset, right: inset, transform: [{ rotate }] }]}
    >
      <Image source={image} style={styles.hero} accessibilityLabel="" />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { minHeight: 520, marginTop: space[2] },
  peek: {
    position: "absolute",
    top: 8,
    height: 92,
    borderRadius: radius.image,
    overflow: "hidden",
    backgroundColor: color.sheet,
    opacity: 0.9,
  },
  card: {
    marginTop: 42,
    borderRadius: radius.image,
    overflow: "hidden",
    backgroundColor: color.sheet,
    minHeight: 480,
    ...elevation.card,
  },
  hero: { width: "100%", height: 480 },
  shade: { ...StyleSheet.absoluteFill },
  badge: { position: "absolute", top: space[5], left: space[5] },
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: space[5],
    gap: space[2],
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2], marginBottom: space[2] },
});
