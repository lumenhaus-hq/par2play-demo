import { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { Cutout } from "../home-content";
import { usePrefersReducedMotion } from "../motion";
import { cutouts } from "../photos";
import { formatPoints } from "../points";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, font, radius, space } from "./tokens";

function Heading({ children }: { children: string }) {
  return (
    <Text kind="heading" accessibilityRole="header" aria-level={2}>
      {children}
    </Text>
  );
}

export function PlanRow({ name, price, line, onPress }: { name: string; price: string; line: string; onPress: () => void }) {
  return (
    <View style={styles.section}>
      <Heading>Your plan</Heading>
      <Tap
        accessibilityRole="link"
        onPress={onPress}
        style={styles.plan}
        hoverStyle={styles.planHover}
      >
        <View style={styles.planText}>
          <Text kind="label">{name}</Text>
          <Text kind="caption" tone="muted">
            {line}
          </Text>
        </View>
        <Text tone="lime" style={styles.planPrice}>
          {price}
        </Text>
      </Tap>
    </View>
  );
}

/** Values the member last saw on home, so gains animate once and only after an action. */
const seen: { points: number | null; done: number | null } = { points: null, done: null };

function useCountUp(target: number, reduce: boolean): number {
  const [shown, setShown] = useState(() => (reduce || seen.points === null ? target : seen.points));
  useEffect(() => {
    const from = seen.points;
    seen.points = target;
    if (reduce || from === null || from === target) {
      setShown(target);
      return;
    }
    const started = Date.now();
    const ms = 700;
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - started) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(from + (target - from) * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [reduce, target]);
  return shown;
}

function Milestone({ label, cutout, done, fresh }: { label: string; cutout: Cutout; done: boolean; fresh: boolean }) {
  const reduce = usePrefersReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!fresh || reduce) return;
    scale.value = withSequence(withTiming(0.6, { duration: 0 }), withSpring(1, { damping: 6, stiffness: 180 }));
  }, [fresh, reduce, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View style={styles.milestone} accessibilityLabel={`${label}, ${done ? "done" : "not yet"}`}>
      <Animated.View style={[styles.medal, done ? styles.medalOn : null, pop]}>
        <Image
          source={cutouts[cutout]}
          style={[styles.medalCut, !done && styles.medalLocked]}
          resizeMode="contain"
          accessibilityLabel=""
        />
      </Animated.View>
      <Text kind="caption" tone={done ? "ink" : "muted"} align="center">
        {label}
      </Text>
    </View>
  );
}

export function Progress({
  streakWeeks,
  milestones,
  points,
  freeHourPoints,
  dollarsOff,
}: {
  streakWeeks: number;
  milestones: readonly { label: string; cutout: Cutout; done: boolean }[];
  points: number;
  freeHourPoints: number;
  dollarsOff: number;
}) {
  const reduce = usePrefersReducedMotion();
  const shown = useCountUp(points, reduce);
  const doneCount = milestones.filter((item) => item.done).length;
  const freshFrom = useRef(seen.done);
  useEffect(() => {
    seen.done = doneCount;
  }, [doneCount]);
  const banked = Math.floor(points / freeHourPoints);
  const toNext = freeHourPoints - (points % freeHourPoints);
  const fill = useSharedValue(reduce ? (points % freeHourPoints) / freeHourPoints : 0);
  useEffect(() => {
    const target = (points % freeHourPoints) / freeHourPoints;
    fill.value = reduce ? target : withTiming(target, { duration: 600, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  }, [fill, freeHourPoints, points, reduce]);
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));

  return (
    <View style={styles.section}>
      <Heading>Your progress</Heading>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text tone="ink" style={styles.statValue}>{`${streakWeeks}`}</Text>
          <Text kind="caption" tone="muted">
            {streakWeeks === 1 ? "week in a row" : "weeks in a row"}
          </Text>
        </View>
        <View style={styles.stat} accessibilityLabel={`${formatPoints(points)} points, worth $${dollarsOff} off`}>
          <Text tone="lime" style={styles.statValue}>
            {formatPoints(shown)}
          </Text>
          <Text kind="caption" tone="muted">{`pts · $${dollarsOff} off`}</Text>
        </View>
      </View>
      <View style={styles.milestones}>
        {milestones.map((item, index) => (
          <Milestone
            key={item.label}
            {...item}
            fresh={item.done && freshFrom.current !== null && index >= freshFrom.current}
          />
        ))}
      </View>
      <View style={styles.free}>
        <Text kind="label">
          {banked > 0
            ? `${banked} free bay hour${banked === 1 ? "" : "s"} banked. ${toNext} pts to the next.`
            : `${toNext} pts to a free bay hour.`}
        </Text>
        <View style={styles.track}>
          <Animated.View style={[styles.trackFill, bar]} />
        </View>
      </View>
    </View>
  );
}

export function CoachTip({ coach, tip, image }: { coach: string; tip: string; image: number }) {
  return (
    <View style={styles.section}>
      <Heading>Tip of the day</Heading>
      <View style={styles.tip}>
        <Image source={image} style={styles.tipPhoto} resizeMode="cover" accessibilityLabel="" />
        <View style={styles.tipText}>
          <Text kind="body">{tip}</Text>
          <Text kind="caption" tone="lime">{`From ${coach}`}</Text>
        </View>
      </View>
    </View>
  );
}

export function WhatsOn({
  items,
  onOpen,
}: {
  items: readonly { id: string; title: string; line: string; image: number }[];
  onOpen: (id: string) => void;
}) {
  return (
    <View style={styles.section}>
      <Heading>What's on at Par2Play</Heading>
      {items.map((item) => (
        <Tap
          key={item.id}
          accessibilityRole="link"
          onPress={() => onOpen(item.id)}
          style={styles.event}
          hoverStyle={styles.planHover}
        >
          <Image source={item.image} style={styles.eventPhoto} resizeMode="cover" accessibilityLabel="" />
          <View style={styles.planText}>
            <Text kind="label">{item.title}</Text>
            <Text kind="caption" tone="muted">
              {item.line}
            </Text>
          </View>
        </Tap>
      ))}
    </View>
  );
}

export function LeaderboardTeaser({ board, empty }: { board: string; empty: string }) {
  return (
    <View style={styles.section}>
      <Heading>Leaderboard</Heading>
      <View style={styles.board}>
        <Image source={cutouts.club} style={styles.boardCut} resizeMode="contain" accessibilityLabel="" aria-hidden />
        <View style={styles.planText}>
          <Text kind="caption" tone="lime">
            {board.toUpperCase()}
          </Text>
          <Text kind="body">{empty}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3], paddingTop: space[6], borderTopWidth: 1, borderTopColor: color.line },
  plan: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingVertical: space[2],
    borderRadius: radius.control,
    minHeight: 56,
  },
  planHover: { backgroundColor: color.ghostHover },
  planText: { flex: 1, gap: 2 },
  planPrice: { fontFamily: font.display, fontSize: 26, lineHeight: 30 },
  stats: { flexDirection: "row", gap: space[4] },
  stat: { flex: 1, gap: 2 },
  statValue: { fontFamily: font.display, fontSize: 48, lineHeight: 50, letterSpacing: -1.5 },
  milestones: { flexDirection: "row", gap: space[2] },
  milestone: { flex: 1, alignItems: "center", gap: space[2] },
  medal: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.card,
    borderWidth: 2,
    borderColor: color.line,
  },
  medalOn: { borderColor: color.lime, backgroundColor: color.selected },
  medalCut: { width: 48, height: 48 },
  medalLocked: { opacity: 0.35 },
  free: { gap: space[2] },
  track: { height: 10, borderRadius: 5, backgroundColor: color.track, overflow: "hidden" },
  trackFill: { height: 10, width: "100%", backgroundColor: color.lime, transformOrigin: "left" },
  tip: { flexDirection: "row", gap: space[4], alignItems: "flex-start" },
  tipPhoto: { width: 84, height: 84, borderRadius: radius.control },
  tipText: { flex: 1, gap: space[2] },
  event: { flexDirection: "row", alignItems: "center", gap: space[4], borderRadius: radius.control, minHeight: 56 },
  eventPhoto: { width: 84, height: 64, borderRadius: radius.control },
  board: { flexDirection: "row", alignItems: "center", gap: space[4] },
  boardCut: { width: 72, height: 72 },
});
