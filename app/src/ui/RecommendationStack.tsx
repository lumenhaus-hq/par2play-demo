import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { CATALOG, type ProductId } from "../catalog";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { photos } from "../photos";
import type { Recommendation } from "../recommend";
import { Chip } from "./Chip";
import { Text } from "./Text";
import { color, radius } from "./tokens";

const heroFor: Record<ProductId, number> = {
  bay: photos.green,
  lessons: photos.iron,
  "swing-evaluation": photos.swing,
  juniors: photos.swing,
  events: photos.green,
};

function chipsFor(item: Recommendation): string[] {
  switch (item.id) {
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
    enter.value = reduceMotion ? 1 : withSpring(1, { damping: 16, stiffness: 160 });
  }, [enter, reduce, reduceMotion, index]);

  const pan = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-20, 20])
    .onUpdate((event) => {
      translateX.value = Math.max(-64, Math.min(64, event.translationX));
    })
    .onEnd((event) => {
      const book = event.translationX > 48;
      const another = event.translationX < -48 && items.length > 1;
      translateX.value = withTiming(0, { duration: reduce.value ? 0 : 180 });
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
      { rotate: `${translateX.value / 20}deg` },
      { translateY: (1 - enter.value) * 28 },
    ],
    opacity: 0.4 + enter.value * 0.6,
  }));

  if (!current) return null;

  return (
    <View style={styles.stack} accessibilityHint="Swipe right to book. Swipe left for another. The buttons below do the same.">
      {after ? <Peek image={heroFor[after.id]} inset={8} /> : null}
      {next ? <Peek image={heroFor[next.id]} inset={20} /> : null}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, front]}>
          <Image source={heroFor[current.id]} style={styles.hero} accessibilityLabel="" />
          <View style={styles.badge}>
            <Chip label={index === 0 ? "Best first move" : "Also a fit"} tone="dark" />
          </View>
          <View style={styles.chips}>
            {chipsFor(current).map((chip) => (
              <Chip key={chip} label={chip} />
            ))}
          </View>
          <View style={styles.pad}>
            <Text kind="title" accessibilityRole="header" aria-level={2}>
              {current.title}
            </Text>
          </View>
          <View style={styles.pad}>
            <Text kind="body" tone="muted">
              {why}
            </Text>
          </View>
          <View style={styles.reason}>
            <Text kind="caption" tone="muted">
              {current.reason}
            </Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function Peek({ image, inset }: { image: number; inset: number }) {
  return (
    <View pointerEvents="none" style={[styles.peek, { left: inset, right: inset }]}>
      <Image source={image} style={styles.hero} accessibilityLabel="" />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { minHeight: 460, marginTop: 8 },
  peek: {
    position: "absolute",
    top: 0,
    height: 72,
    borderRadius: radius.image,
    overflow: "hidden",
    backgroundColor: color.sheet,
  },
  card: {
    marginTop: 36,
    borderRadius: radius.image,
    overflow: "hidden",
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
    minHeight: 440,
  },
  hero: { width: "100%", height: 220 },
  badge: { position: "absolute", top: 16, left: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 16, marginTop: -16 },
  pad: { paddingHorizontal: 16, paddingTop: 12 },
  reason: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
});
