import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { CATALOG, type ProductId } from "../catalog";
import { usePrefersReducedMotion } from "../motion";
import { photos } from "../photos";
import type { Recommendation } from "../recommend";
import { fonts, theme } from "../theme";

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
      return [`$${CATALOG.bay.amount}/hour`, item.recurring ? "Weekly hold" : "One hour"];
    case "lessons":
      return [
        `$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`,
        `10-pack $${CATALOG.lessons.packAmount}`,
        CATALOG.lessons.coaches[0],
      ];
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

type Props = {
  recommendation: Recommendation;
  onPrimary: () => void;
  onSecondary: () => void;
  secondaryEnabled: boolean;
};

export function MatchCard({ recommendation, onPrimary, onSecondary, secondaryEnabled }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const translateX = useSharedValue(0);
  const reduce = useSharedValue(reduceMotion);

  useEffect(() => {
    reduce.value = reduceMotion;
  }, [reduce, reduceMotion]);

  const pan = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-18, 18])
    .onUpdate((event) => {
      translateX.value = Math.max(-72, Math.min(72, event.translationX));
    })
    .onEnd((event) => {
      const book = event.translationX > 56;
      const another = event.translationX < -56 && secondaryEnabled;
      translateX.value = withTiming(0, { duration: reduce.value ? 0 : 160 });
      if (book) runOnJS(onPrimary)();
      else if (another) runOnJS(onSecondary)();
    });

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const hint = secondaryEnabled
    ? "Swipe right to book. Swipe left to see another. The buttons below do the same."
    : "Swipe right to book. The button below does the same.";

  return (
    <GestureDetector gesture={pan}>
      <Animated.View accessibilityHint={hint} style={[styles.card, animated]} testID="match-card">
        <Image source={heroFor[recommendation.id]} style={styles.hero} accessibilityIgnoresInvertColors accessibilityLabel="" />
        <View style={styles.chips}>
          {chipsFor(recommendation).map((chip) => (
            <Text key={chip} style={styles.chip}>
              {chip}
            </Text>
          ))}
        </View>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>
          {recommendation.title}
        </Text>
        <Text style={styles.reason}>{recommendation.reason}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

export function SummaryCard({ title, reason, productId }: { title: string; reason: string; productId?: ProductId }) {
  return (
    <View style={styles.card}>
      {productId ? <Image source={heroFor[productId]} style={styles.hero} accessibilityIgnoresInvertColors accessibilityLabel="" /> : null}
      <Text accessibilityRole="header" aria-level={2} style={styles.title}>
        {title}
      </Text>
      <Text style={styles.reason}>{reason}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.card,
    borderColor: theme.line,
    borderWidth: 1.5,
    borderRadius: 28,
    overflow: "hidden",
  },
  hero: {
    width: "100%",
    height: 230,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    marginTop: -18,
  },
  chip: {
    overflow: "hidden",
    backgroundColor: theme.card,
    color: theme.ink,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.line,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 16,
  },
  title: {
    color: theme.text,
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  reason: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 18,
  },
});
