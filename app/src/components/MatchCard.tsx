import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import type { Recommendation } from "../recommend";
import { fonts, theme } from "../theme";
import { usePrefersReducedMotion } from "../motion";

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
      <Animated.View
        accessibilityHint={hint}
        style={[styles.card, animated]}
        testID="match-card"
      >
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>
          {recommendation.title}
        </Text>
        <Text style={styles.reason}>{recommendation.reason}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

export function SummaryCard({ title, reason }: { title: string; reason: string }) {
  return (
    <View style={styles.card}>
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
    borderWidth: 2,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12,
    minHeight: 180,
    justifyContent: "center",
  },
  title: {
    color: theme.text,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
  },
  reason: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
});
