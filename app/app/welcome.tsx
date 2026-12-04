import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Star } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BAY_COUNT, HOURS_LABEL } from "../src/catalog";
import { MILESTONES, WELCOME_LINES, WELCOME_TITLE } from "../src/copy";
import { usePrefersReducedMotion } from "../src/motion";
import { films } from "../src/photos";
import { RATING } from "../src/proof";
import { BackgroundFilm, Button, Rise, Tap, Text } from "../src/ui";
import { enterEase } from "../src/ui/Rise";
import { accentInk, color, layout, space, type } from "../src/ui/tokens";

const LINE_MS = 700;
const LINE_GAP_MS = 80;
const TRACK_START_MS = 900;
const TRACK_STEP_MS = 520;

function HeadlineLine({ text, index, reduce }: { text: string; index: number; reduce: boolean }) {
  const shown = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    shown.value = reduce ? 1 : withDelay(150 + index * LINE_GAP_MS, withTiming(1, { duration: LINE_MS, easing: enterEase }));
  }, [index, reduce, shown]);
  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: (1 - shown.value) * 28 }],
  }));
  return (
    <View style={styles.lineMask}>
      <Animated.Text style={[styles.headline, index === WELCOME_LINES.length - 1 && styles.headlineMark, style]}>{text}</Animated.Text>
    </View>
  );
}

function MilestoneTrack({ reduce }: { reduce: boolean }) {
  const fill = useSharedValue(reduce ? 1 : 0);
  const [reached, setReached] = useState(reduce ? MILESTONES.length : 0);

  useEffect(() => {
    if (reduce) {
      fill.value = 1;
      setReached(MILESTONES.length);
      return;
    }
    fill.value = withDelay(TRACK_START_MS, withTiming(1, { duration: TRACK_STEP_MS * (MILESTONES.length - 1), easing: enterEase }));
    const timers = MILESTONES.map((_, index) =>
      setTimeout(() => setReached(index + 1), TRACK_START_MS + index * TRACK_STEP_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [fill, reduce]);

  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));

  return (
    <View>
      <View style={styles.trackRow} aria-hidden>
        <View style={styles.trackLine}>
          <Animated.View style={[styles.trackFill, bar]} />
        </View>
        {MILESTONES.map((label, index) => (
          <View key={label} style={[styles.dot, index < reached && styles.dotOn]} />
        ))}
      </View>
      <View style={styles.labels}>
        {MILESTONES.map((label, index) => (
          <Text key={label} kind="caption" tone={index < reached ? "ink" : "muted"} align={index === 0 ? "left" : index === MILESTONES.length - 1 ? "right" : "center"}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduce = usePrefersReducedMotion();

  return (
    <View style={styles.root}>
      <View style={styles.column}>
        <BackgroundFilm source={films.welcome} poster={films.welcomePoster} />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(5,8,12,0.55)", "rgba(5,8,12,0.15)", "rgba(5,8,12,0.88)", color.bg]}
          locations={[0, 0.3, 0.62, 0.86]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.top, { paddingTop: Math.max(insets.top, space[4]) }]}>
          <Text kind="mark" tone="lime">
            Par2Play
          </Text>
          <Tap accessibilityRole="link" accessibilityLabel="See membership plans" onPress={() => router.push("/plans")} style={styles.planLink} hoverStyle={styles.planLinkHover}>
            <Text kind="caption">Plans</Text>
          </Tap>
        </View>

        <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, space[5]) }]}>
          <View accessibilityRole="header" aria-level={1} accessibilityLabel={WELCOME_TITLE} style={styles.headlineBlock}>
            {WELCOME_LINES.map((line, index) => (
              <HeadlineLine key={line} text={line} index={index} reduce={reduce} />
            ))}
          </View>

          <Rise delay={TRACK_START_MS - 200}>
            <MilestoneTrack reduce={reduce} />
          </Rise>

          <Rise delay={TRACK_START_MS} style={styles.copy}>
            <Text kind="body" tone="muted">
              {`${BAY_COUNT} Full Swing simulator bays on Hamilton Street, Somerset. Open ${HOURS_LABEL}.`}
            </Text>
            <View style={styles.rating}>
              <Star color={color.lime} fill={color.lime} size={16} />
              <Text kind="caption">{`${RATING.score} on ${RATING.source} · ${RATING.count} reviews`}</Text>
            </View>
          </Rise>

          <Rise delay={TRACK_START_MS + 120} style={styles.actions}>
            <Button label="Watch the tour" onPress={() => router.push("/tour")} />
            <Button label="Sign in" variant="secondary" onPress={() => router.push("/sign-in")} />
          </Rise>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: layout.maxWidth, overflow: "hidden", justifyContent: "space-between" },
  top: {
    paddingHorizontal: layout.pad,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  planLink: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: "rgba(5,8,12,0.72)",
    borderWidth: 1,
    borderColor: color.line,
  },
  planLinkHover: { backgroundColor: "rgba(24,35,46,0.92)" },
  bottom: { paddingHorizontal: layout.pad, gap: space[5] },
  headlineBlock: { gap: 0 },
  lineMask: { overflow: "hidden" },
  headline: { ...type.display, color: color.ink },
  headlineMark: {
    ...type.mark,
    fontSize: 40,
    lineHeight: 46,
    color: accentInk,
    textShadowColor: "#06110B",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  trackRow: { height: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  trackLine: {
    position: "absolute",
    left: 6,
    right: 6,
    height: 3,
    borderRadius: 2,
    backgroundColor: color.track,
    overflow: "hidden",
  },
  trackFill: { width: "100%", height: "100%", backgroundColor: color.lime, transformOrigin: "left" },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: color.bg,
    borderWidth: 2,
    borderColor: color.track,
  },
  dotOn: { backgroundColor: color.lime, borderColor: color.lime },
  labels: { flexDirection: "row", justifyContent: "space-between", marginTop: space[2] },
  copy: { gap: space[3] },
  rating: { flexDirection: "row", alignItems: "center", gap: space[2] },
  actions: { gap: space[3] },
});
