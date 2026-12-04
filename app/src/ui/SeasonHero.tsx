import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { success } from "../haptics";
import { badgeState, type BadgeState, type Journey } from "../journey";
import { usePrefersReducedMotion } from "../motion";
import type { Look } from "../profile";
import { Button } from "./Button";
import { Confetti } from "./Confetti";
import { HeroAvatar } from "./HeroAvatar";
import { MarkerWord } from "./MarkerWord";
import { SkillBadge } from "./SkillBadge";
import { Text } from "./Text";
import { color, font, radius, space } from "./tokens";

function lessonsLabel(lessons: number): string {
  if (lessons <= 0) return "Day one";
  const noun = lessons === 1 ? "lesson" : "lessons";
  return `🔥 ${lessons} ${noun}`;
}

/**
 * Home hero: the skill stage, the badge to earn, the 9-step track, and one button.
 * A check-in flips that badge once and fires a single burst, then the stage advances.
 */
export function SeasonHero({
  journey,
  lessons,
  look,
  skin,
  onBook,
}: {
  journey: Journey;
  lessons: number;
  look: Look;
  skin: number;
  onBook: () => void;
}) {
  const reduce = usePrefersReducedMotion();
  const narrow = useWindowDimensions().width <= 370;
  const [shown, setShown] = useState(journey.unlocked);
  const [announce, setAnnounce] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [face, setFace] = useState<BadgeState>("next");
  const [flipping, setFlipping] = useState(false);
  const spin = useSharedValue(0);
  const seen = useRef(journey.unlocked);

  useEffect(() => {
    if (journey.unlocked <= seen.current) return;
    const earned = journey.stages[Math.min(seen.current, journey.stages.length - 1)];
    seen.current = journey.unlocked;
    setAnnounce(earned ? `${earned.title} badge unlocked` : null);
    success();
    if (reduce) {
      setShown(journey.unlocked);
      setFlipping(false);
      return;
    }
    setFace("next");
    setFlipping(true);
    spin.value = 0;
    spin.value = withTiming(180, { duration: 640, easing: Easing.out(Easing.cubic) });
    setBurst((count) => count + 1);
    const swap = setTimeout(() => setFace("earned"), 300);
    const advance = setTimeout(() => {
      setShown(journey.unlocked);
      setFlipping(false);
      spin.value = 0;
    }, 720);
    return () => {
      clearTimeout(swap);
      clearTimeout(advance);
    };
  }, [journey.stages, journey.unlocked, reduce, spin]);

  useEffect(() => {
    if (!announce) return;
    const timer = setTimeout(() => setAnnounce(null), 4200);
    return () => clearTimeout(timer);
  }, [announce]);

  const turn = useAnimatedStyle(() => ({
    transform: [{ perspective: 800 }, { rotateY: `${spin.value}deg` }],
  }));

  const index = Math.min(shown, journey.stages.length - 1);
  const stage = journey.stages[index] ?? journey.next;
  const earnedAll = shown >= journey.stages.length;
  const state: BadgeState = flipping ? face : earnedAll ? "earned" : badgeState(index, shown);
  const titleSize = narrow ? 40 : 48;
  const markSize = narrow ? 34 : 42;
  const current = Math.min(shown, journey.stages.length - 1) + 1;

  return (
    <View testID="hero-card" style={styles.hero}>
      <View style={styles.top}>
        <Text kind="eyebrow" tone="muted">{`Stage ${current} of 9`}</Text>
        <View
          accessibilityRole="header"
          aria-level={2}
          accessibilityLabel={stage.title}
          style={[styles.title, { paddingRight: narrow ? 96 : 112 }]}
        >
          <Text style={{ fontFamily: font.display, fontSize: titleSize, lineHeight: titleSize * 0.92, letterSpacing: -1, color: color.ink }}>
            {stage.lead}
          </Text>
          <MarkerWord text={stage.mark} size={markSize} />
        </View>
        <Text kind="label" style={[styles.skill, { paddingRight: narrow ? 96 : 112 }]}>
          {stage.learn}
        </Text>
        <View style={styles.pills}>
          {announce ? (
            <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.unlock}>
              <Text kind="caption" tone="onLime">
                {announce}
              </Text>
            </View>
          ) : (
            <View style={styles.chip}>
              <Text kind="caption">{lessonsLabel(lessons)}</Text>
            </View>
          )}
        </View>
        <View pointerEvents="none" style={[styles.figure, narrow && styles.figureNarrow]}>
          <HeroAvatar look={look} skin={skin} size={narrow ? 132 : 156} float={false} crop />
          <LinearGradient
            colors={["rgba(5,8,12,0)", color.bg]}
            locations={[0.45, 1]}
            style={styles.fade}
            pointerEvents="none"
          />
        </View>
      </View>

      <View style={styles.earn}>
        <Animated.View style={flipping && !reduce ? turn : undefined}>
          <SkillBadge stage={stage.index + 1} state={state} width={narrow ? 96 : 108} stars={earnedAll ? journey.legend : 0} />
        </Animated.View>
        <View style={styles.earnCopy}>
          <Text kind="eyebrow" tone="lime">
            {earnedAll ? "Earned" : "Up for grabs"}
          </Text>
          <Text kind="heading" style={styles.earnTitle}>
            {earnedAll ? `${stage.title} badge` : `Earn the ${stage.title} badge`}
          </Text>
          <Text kind="caption" tone="muted">
            {earnedAll ? "Every session after stage 9 adds a star." : `Finish stage ${stage.index + 1} to lock it in.`}
          </Text>
        </View>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`${stage.title}, stage ${current} of 9`}
        accessibilityValue={{ min: 1, max: 9, now: current }}
        style={styles.track}
      >
        {journey.stages.map((item) => {
          const done = item.index < shown;
          const now = item.index === shown;
          return <View key={item.index} style={[styles.seg, done ? styles.segOn : now ? styles.segNow : styles.segOff]} />;
        })}
      </View>
      <View style={styles.trackLabel}>
        <Text kind="label">{stage.title}</Text>
        <Text style={styles.count}>{`${current} / 9`}</Text>
      </View>
      <Button label="Reserve my slot" onPress={onBook} />
      {burst > 0 && !reduce ? <Confetti key={burst} y={210} count={42} spread={200} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { gap: space[3], overflow: "hidden" },
  top: { minHeight: 176, gap: space[2], position: "relative" },
  title: { gap: 0 },
  skill: { fontSize: 17, lineHeight: 22 },
  pills: { flexDirection: "row", marginTop: space[1] },
  chip: {
    paddingHorizontal: space[3],
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  unlock: {
    paddingHorizontal: space[3],
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  figure: { position: "absolute", right: -8, top: 4, width: 156, height: 190 },
  figureNarrow: { width: 132, height: 164, right: -12 },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 72 },
  earn: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[4],
    padding: space[4],
    borderRadius: radius.card,
    backgroundColor: "#0B1A10",
    borderWidth: 1,
    borderColor: "rgba(198,255,26,0.35)",
    zIndex: 2,
  },
  earnCopy: { flex: 1, minWidth: 0, gap: 4 },
  earnTitle: { fontSize: 24, lineHeight: 26 },
  track: { flexDirection: "row", alignItems: "flex-end", gap: 4, height: 18, marginTop: space[2] },
  seg: { flex: 1, height: 8, borderRadius: 4 },
  segOn: { backgroundColor: color.lime },
  segNow: { height: 14, backgroundColor: color.lime },
  segOff: { backgroundColor: "#243044" },
  trackLabel: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  count: {
    fontFamily: font.eyebrow,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 1.2,
    color: color.muted,
  },
});
