import { LinearGradient } from "expo-linear-gradient";
import { PartyPopper } from "lucide-react-native";
import { type ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { success } from "../haptics";
import { etaFor, type Journey, type Stage, type Streak, type StreakTone } from "../journey";
import { usePrefersReducedMotion } from "../motion";
import type { Look, Rhythm } from "../profile";
import { Button } from "./Button";
import { Confetti } from "./Confetti";
import { HeroAvatar } from "./HeroAvatar";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

type State = "done" | "next" | "locked";

function stageState(stage: Stage, unlocked: number): State {
  if (stage.index < unlocked) return "done";
  if (stage.index === unlocked) return "next";
  return "locked";
}

function heroCta(unlocked: number): string {
  return unlocked === 0 ? "Book first lesson" : "Reserve my slot";
}

function badgeLabel(streak: Streak): string {
  const tone: StreakTone = streak.tone;
  const lessons = `${streak.lessons} ${streak.lessons === 1 ? "lesson" : "lessons"}`;
  switch (tone) {
    case "start":
      return "Day one";
    case "warm":
      return `${streak.weeks} wk streak`;
    case "fire":
      return `🔥 ${lessons}`;
    case "cold":
      return "Streak paused";
    default: {
      const exhaustive: never = tone;
      return exhaustive;
    }
  }
}

function StreakBadge({ streak }: { streak: Streak }) {
  return (
    <View style={styles.badge}>
      <Text kind="caption" tone="ink">
        {badgeLabel(streak)}
      </Text>
    </View>
  );
}

/** One sweep of light across the hero, the first time a stage unlocks. */
function Sheen() {
  const x = useSharedValue(-1.2);
  useEffect(() => {
    x.value = withTiming(1.6, { duration: 720, easing: Easing.out(Easing.cubic) });
  }, [x]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 420 }, { rotate: "16deg" }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.sheen, sweep]}>
      <LinearGradient
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.72)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

function Track({
  stages,
  unlocked,
  active,
  rhythm,
  bookLabel,
  onPick,
}: {
  stages: readonly Stage[];
  unlocked: number;
  active: number;
  rhythm: Rhythm | null;
  bookLabel: string;
  onPick: (stage: Stage, state: State) => void;
}) {
  return (
    <View style={styles.track}>
      {stages.map((stage) => {
        const state = stageState(stage, unlocked);
        const eta = etaFor(stage.index, unlocked, rhythm);
        const label =
          state === "done"
            ? `Stage ${stage.index + 1}, ${stage.title}, unlocked`
            : `Stage ${stage.index + 1}, ${stage.title}, ${state === "next" ? "next" : `locked, ${eta}`}. ${bookLabel}`;
        return (
          <Tap
            key={stage.index}
            accessibilityRole="button"
            accessibilityLabel={label}
            aria-pressed={active === stage.index}
            onPress={() => onPick(stage, state)}
            lift={0}
            style={styles.tickHit}
          >
            <View
              style={[
                styles.tick,
                state === "done" ? styles.tickDone : state === "next" ? styles.tickNext : styles.tickLocked,
                active === stage.index && styles.tickActive,
              ]}
            />
          </Tap>
        );
      })}
    </View>
  );
}

/**
 * Home's Progress hero: the stage they are on, a single progress track, and one action.
 * The next or any locked step opens the booking that moves them on; done steps replay the win.
 */
export function JourneyTracker({
  journey,
  streak,
  look,
  skin,
  rhythm,
  fresh = false,
  notice = false,
  onCelebrated,
  onBook,
}: {
  journey: Journey;
  streak: Streak;
  look: Look;
  skin: number;
  rhythm: Rhythm | null;
  /** Set when a check-in happened on another tab, so the card celebrates as it mounts. */
  fresh?: boolean;
  /** A reservation just landed, so the card throws a short burst under the toast. */
  notice?: boolean;
  onCelebrated?: () => void;
  onBook: () => void;
}) {
  const reduce = usePrefersReducedMotion();
  const tight = useWindowDimensions().height < 800;
  const [picked, setPicked] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<Stage | null>(null);
  const [burst, setBurst] = useState(0);
  const seen = useRef(fresh ? journey.unlocked - 1 : journey.unlocked);
  const noticed = useRef(false);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const pop = useSharedValue(1);
  const shown = journey.stages[picked ?? journey.unlocked] ?? journey.next;
  const shownState = stageState(shown, journey.unlocked);

  const party = useCallback(() => {
    success();
    if (reduce) return;
    setBurst((count) => count + 1);
    pop.value = withSequence(withTiming(1.06, { duration: 180 }), withSpring(1, { damping: 8, stiffness: 180 }));
  }, [pop, reduce]);

  useEffect(() => {
    if (journey.unlocked > seen.current) {
      setCelebrate(journey.stages[journey.unlocked - 1] ?? null);
      setPicked(null);
      party();
      if (Platform.OS === "web" && cardRef.current) {
        (cardRef.current as unknown as HTMLElement).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      }
      seen.current = journey.unlocked;
      onCelebrated?.();
    }
    seen.current = journey.unlocked;
  }, [journey.stages, journey.unlocked, onCelebrated, party, reduce]);

  useEffect(() => {
    if (!notice || noticed.current) return;
    noticed.current = true;
    party();
  }, [notice, party]);

  useEffect(() => {
    if (!celebrate) return;
    const timer = setTimeout(() => setCelebrate(null), 4200);
    return () => clearTimeout(timer);
  }, [celebrate]);

  const hero = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const cta = heroCta(journey.unlocked);

  return (
    <View ref={cardRef} style={styles.card} testID="hero-card">
      <Text kind="heading" accessibilityRole="header" aria-level={2} style={styles.srOnly}>
        {journey.title}
      </Text>
      <View style={[styles.hero, tight && styles.heroTight]}>
        <View style={styles.copy}>
          <Text kind="eyebrow" tone="muted">{`Stage ${shown.index + 1}`}</Text>
          <Text kind={tight ? "title" : "display"} accessibilityRole="header" aria-level={3} numberOfLines={2}>
            {shown.title}
          </Text>
          {celebrate ? (
            <Rise style={styles.unlock}>
              <PartyPopper color={color.onLime} size={14} strokeWidth={2.6} />
              <Text kind="caption" tone="onLime">{`${celebrate.title} unlocked!`}</Text>
            </Rise>
          ) : (
            <StreakBadge streak={streak} />
          )}
        </View>
        <Animated.View pointerEvents="none" style={[styles.figure, tight && styles.figureTight, hero]}>
          <HeroAvatar
            look={look}
            skin={skin}
            gear={journey.gear}
            legend={journey.legend}
            size={tight ? 168 : 196}
            float={false}
            crop
            style={[styles.figureArt, { marginLeft: tight ? -84 : -98 }]}
          />
        </Animated.View>
      </View>

      <Track
        stages={journey.stages}
        unlocked={journey.unlocked}
        active={shown.index}
        rhythm={rhythm}
        bookLabel={journey.nextBooking.label}
        onPick={(stage, state) => {
          setPicked(stage.index);
          if (state === "done") party();
          else onBook();
        }}
      />

      <Text kind="label" numberOfLines={1}>
        {shownState === "done" ? `Won the ${shown.gearLabel.toLowerCase()}` : shown.learn}
      </Text>

      {shownState === "done" ? null : <Button label={cta} onPress={onBook} />}

      {burst > 0 ? (
        <Confetti key={burst} y={56} count={celebrate?.index === 0 ? 78 : 36} spread={celebrate?.index === 0 ? 260 : 170} depth={celebrate?.index === 0} />
      ) : null}
      {celebrate?.index === 0 && !reduce ? <Sheen key={`sheen-${burst}`} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#071428",
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.card,
    overflow: "hidden",
    padding: space[4],
    gap: space[4],
  },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
  hero: { flexDirection: "row", alignItems: "flex-end", minHeight: 156 },
  heroTight: { minHeight: 132 },
  copy: { flex: 1, gap: space[2], paddingBottom: space[1], zIndex: 1 },
  figure: { width: 146, height: 156, marginRight: -space[4], overflow: "hidden" },
  figureTight: { width: 118, height: 132 },
  figureArt: { position: "absolute", left: "50%", top: 0 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: space[3],
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: "#101820",
  },
  unlock: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[3],
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  track: { flexDirection: "row", alignItems: "flex-end", gap: 4, height: 44 },
  tickHit: { flex: 1, height: 44, justifyContent: "flex-end" },
  tick: { height: 8, borderRadius: 4 },
  tickDone: { backgroundColor: color.lime },
  tickNext: { height: 14, backgroundColor: color.lime },
  tickLocked: { backgroundColor: "#1C2A38" },
  tickActive: { height: 14 },
  sheen: { position: "absolute", top: -40, width: 72, height: "140%" },
});
