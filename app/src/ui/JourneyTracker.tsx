import { LinearGradient } from "expo-linear-gradient";
import { Clock, Coins, Gauge, Gift, GraduationCap, Lock, PartyPopper, Target, Trophy, Users, type LucideIcon } from "lucide-react-native";
import { type ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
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
import { success } from "../haptics";
import { BASE_STAGES, etaFor, type Journey, type Perk, type PerkIcon, type Stage } from "../journey";
import { usePrefersReducedMotion } from "../motion";
import type { Look, Rhythm } from "../profile";
import { Confetti } from "./Confetti";
import { HeroAvatar } from "./HeroAvatar";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, layout, radius, space } from "./tokens";

const NODE = 56;
const NODE_GAP = 22;
/** Secondary text on the light card; 9:1 on its white. */
const PAPER_MUTED = "#3A4658";

const PERK_ICON: Record<PerkIcon, LucideIcon> = {
  coach: GraduationCap,
  time: Clock,
  learn: Target,
  data: Gauge,
  points: Coins,
  gear: Gift,
  crew: Users,
};

type State = "done" | "next" | "locked";

function stageState(stage: Stage, unlocked: number): State {
  if (stage.index < unlocked) return "done";
  if (stage.index === unlocked) return "next";
  return "locked";
}

function NextRing({ reduce }: { reduce: boolean }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      cancelAnimation(pulse);
      pulse.value = 0;
      return;
    }
    pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(pulse);
  }, [pulse, reduce]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.7 * (1 - pulse.value), transform: [{ scale: 1 + pulse.value * 0.45 }] }));
  return <Animated.View pointerEvents="none" style={[styles.ring, ring]} />;
}

function Milestone({
  stage,
  state,
  active,
  eta,
  bookLabel,
  reduce,
  onPress,
}: {
  stage: Stage;
  state: State;
  active: boolean;
  eta: string | null;
  bookLabel: string;
  reduce: boolean;
  onPress: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const finale = stage.index === BASE_STAGES - 1;
  const label =
    state === "done"
      ? `Stage ${stage.index + 1}, ${stage.title}, unlocked`
      : `Stage ${stage.index + 1}, ${stage.title}, ${state === "next" ? "next" : `locked, ${eta}`}. ${bookLabel}`;
  return (
    <View style={styles.nodeWrap}>
      <Tap
        accessibilityRole="button"
        accessibilityLabel={label}
        aria-pressed={active}
        onPress={onPress}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        lift={2}
        style={[
          styles.node,
          state === "done" ? styles.nodeDone : state === "next" ? styles.nodeNext : finale ? styles.nodeFinale : styles.nodeLocked,
          active && styles.nodeActive,
        ]}
      >
        {state === "next" ? <NextRing reduce={reduce} /> : null}
        {state === "done" ? (
          <PartyPopper color={color.onLime} size={24} strokeWidth={2.4} />
        ) : state === "next" ? (
          <Text kind="heading" tone="lime">{`${stage.index + 1}`}</Text>
        ) : finale ? (
          <Trophy color={color.lime} size={22} strokeWidth={2.2} />
        ) : (
          <Lock color={color.muted} size={18} strokeWidth={2.2} />
        )}
      </Tap>
      {hovered && eta ? (
        <View style={styles.eta}>
          <Clock color={color.onLime} size={11} strokeWidth={2.8} />
          <Text kind="caption" tone="onLime" style={styles.etaText}>
            {eta}
          </Text>
        </View>
      ) : (
        <Text kind="caption" tone={state === "locked" ? "muted" : "ink"} align="center" style={styles.nodeLabel}>
          {stage.title}
        </Text>
      )}
    </View>
  );
}

function PerkRow({ perk }: { perk: Perk }) {
  const Icon = PERK_ICON[perk.icon];
  return (
    <View style={styles.perk}>
      <Icon color={color.onLime} size={18} strokeWidth={2.2} />
      <Text kind="label" style={styles.paperInk}>
        {perk.text}
      </Text>
    </View>
  );
}

/** The light card under the path: price, one button and what the session gives. Done stages show what they won. */
function StageCard({ journey, stage, state, onBook }: { journey: Journey; stage: Stage; state: State; onBook: () => void }) {
  const booking = journey.nextBooking;
  const done = state === "done";
  const gear = stage.gearLabel.toLowerCase();
  const perks: Perk[] = done
    ? [
        { icon: "gear", text: `You won the ${gear}` },
        { icon: "learn", text: stage.learn },
      ]
    : state === "next"
      ? journey.nextPerks
      : [
          { icon: "learn", text: stage.learn },
          { icon: "gear", text: `Unlocks the ${gear}` },
        ];
  return (
    <View style={styles.paper}>
      <LinearGradient
        pointerEvents="none"
        colors={done ? ["#C6FF1A", "rgba(198,255,26,0.35)", "rgba(245,247,250,0)"] : ["#9DB8FF", "#C6FF1A", "rgba(255,138,61,0.55)", "rgba(245,247,250,0)"]}
        locations={done ? [0, 0.4, 1] : [0, 0.32, 0.62, 1]}
        style={styles.glow}
      />
      <View style={styles.paperHead}>
        <Text kind="heading" tone="onLime">
          {stage.title}
        </Text>
        <View style={styles.chip}>
          {done ? <PartyPopper color={color.lime} size={13} strokeWidth={2.6} /> : null}
          <Text kind="caption" tone="lime">
            {done ? "Unlocked" : state === "next" ? "Up next" : `Stage ${stage.index + 1}`}
          </Text>
        </View>
      </View>

      {done ? null : (
        <>
          <View style={styles.price}>
            <Text kind="display" tone="onLime">
              {booking.price}
            </Text>
            <View>
              {booking.was ? <Text kind="caption" strike style={styles.paperMuted}>{`$${booking.was}`}</Text> : null}
              <Text kind="caption" style={styles.paperInk}>
                {booking.per[0]}
              </Text>
              <Text kind="caption" style={styles.paperMuted}>
                {booking.per[1]}
              </Text>
            </View>
          </View>
          <Tap
            accessibilityRole="button"
            accessibilityLabel={`Get started: ${booking.label}`}
            onPress={onBook}
            lift={2}
            style={styles.start}
            hoverStyle={styles.startHover}
          >
            <Text kind="button" align="center">
              Get started
            </Text>
          </Tap>
        </>
      )}
      <View style={styles.perks}>
        {perks.map((perk) => (
          <PerkRow key={perk.text} perk={perk} />
        ))}
      </View>
    </View>
  );
}

/**
 * Home's top card: the hero, a path of milestones and a card for the next one.
 * The next or any locked milestone opens the booking that moves the hero on; done ones replay their win.
 */
export function JourneyTracker({
  journey,
  look,
  skin,
  rhythm,
  onBook,
}: {
  journey: Journey;
  look: Look;
  skin: number;
  rhythm: Rhythm | null;
  onBook: () => void;
}) {
  const reduce = usePrefersReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<Stage | null>(null);
  const [burst, setBurst] = useState(0);
  const seen = useRef(journey.unlocked);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const pop = useSharedValue(1);
  const shown = journey.stages[picked ?? journey.unlocked] ?? journey.next;
  const shownState = stageState(shown, journey.unlocked);

  const party = useCallback(() => {
    success();
    if (reduce) return;
    setBurst((count) => count + 1);
    pop.value = withSequence(withTiming(1.18, { duration: 180 }), withSpring(1, { damping: 7, stiffness: 180 }));
  }, [pop, reduce]);

  useEffect(() => {
    if (journey.unlocked > seen.current) {
      setCelebrate(journey.stages[journey.unlocked - 1] ?? null);
      setPicked(null);
      party();
      if (Platform.OS === "web" && cardRef.current) {
        (cardRef.current as unknown as HTMLElement).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
      const timer = setTimeout(() => setCelebrate(null), 4200);
      seen.current = journey.unlocked;
      return () => clearTimeout(timer);
    }
    seen.current = journey.unlocked;
  }, [journey.stages, journey.unlocked, party, reduce]);

  useEffect(() => {
    const x = Math.max(0, (journey.unlocked - 1) * (NODE + NODE_GAP));
    scroller.current?.scrollTo({ x, animated: !reduce });
  }, [journey.unlocked, reduce]);

  const hero = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <View ref={cardRef} style={styles.card}>
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(198,255,26,0.20)", "rgba(16,24,32,0)", "rgba(36,91,255,0.20)"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.head}>
        <Animated.View style={hero}>
          <HeroAvatar look={look} skin={skin} gear={journey.gear} legend={journey.legend} size={104} />
        </Animated.View>
        <View style={styles.headCopy}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            {journey.title}
          </Text>
          {celebrate ? (
            <Rise style={styles.unlock}>
              <PartyPopper color={color.onLime} size={16} strokeWidth={2.6} />
              <Text kind="label" tone="onLime">{`${celebrate.title} unlocked!`}</Text>
            </Rise>
          ) : null}
        </View>
      </View>

      <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false} style={styles.pathScroller} contentContainerStyle={styles.path}>
        <View style={styles.trail} pointerEvents="none">
          <View style={[styles.trailDone, { width: journey.unlocked * (NODE + NODE_GAP) + NODE / 2 }]} />
        </View>
        <View style={styles.nodeWrap}>
          <View style={[styles.node, styles.nodeStart]}>
            <Text kind="caption" tone="onLime">
              Start
            </Text>
          </View>
          <Text kind="caption" tone="muted" align="center" style={styles.nodeLabel}>
            You joined
          </Text>
        </View>
        {journey.stages.map((stage) => {
          const state = stageState(stage, journey.unlocked);
          return (
            <Milestone
              key={stage.index}
              stage={stage}
              state={state}
              active={shown.index === stage.index}
              eta={etaFor(stage.index, journey.unlocked, rhythm)}
              bookLabel={journey.nextBooking.label}
              reduce={reduce}
              onPress={() => {
                setPicked(stage.index);
                if (state === "done") party();
                else onBook();
              }}
            />
          );
        })}
      </ScrollView>

      <StageCard journey={journey} stage={shown} state={shownState} onBook={onBook} />

      {burst > 0 ? <Confetti key={burst} y={70} count={42} spread={190} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.image,
    borderWidth: 1,
    borderColor: "rgba(198,255,26,0.35)",
    backgroundColor: color.card,
    overflow: "hidden",
    paddingTop: space[4],
    paddingBottom: space[3],
    gap: space[3],
  },
  head: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4] },
  headCopy: { flex: 1, gap: space[2] },
  unlock: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[3],
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  pathScroller: { flexGrow: 0 },
  path: { paddingHorizontal: space[4], paddingVertical: space[2], gap: NODE_GAP, alignItems: "flex-start" },
  trail: {
    position: "absolute",
    left: space[4] + NODE / 2,
    right: space[4] + NODE / 2,
    top: space[2] + NODE / 2 - 2,
    height: 4,
    borderRadius: 2,
    backgroundColor: color.track,
  },
  trailDone: { height: "100%", borderRadius: 2, backgroundColor: color.lime },
  nodeWrap: { width: NODE, alignItems: "center", gap: space[1] },
  node: { width: NODE, height: NODE, borderRadius: NODE / 2, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  nodeStart: { backgroundColor: color.ink, borderColor: color.ink },
  nodeDone: { backgroundColor: color.lime, borderColor: color.lime },
  nodeNext: { backgroundColor: color.onLime, borderColor: color.lime },
  nodeLocked: { backgroundColor: color.bg, borderColor: color.line },
  nodeFinale: { backgroundColor: color.bg, borderColor: "rgba(198,255,26,0.55)", borderStyle: "dashed" },
  nodeActive: { borderColor: color.ink },
  ring: { position: "absolute", width: NODE, height: NODE, borderRadius: NODE / 2, borderWidth: 3, borderColor: color.lime },
  nodeLabel: { width: NODE + NODE_GAP - 4 },
  eta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    width: NODE + NODE_GAP - 4,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  etaText: { fontSize: 11, lineHeight: 16 },
  paper: {
    marginHorizontal: space[3],
    borderRadius: radius.card,
    backgroundColor: color.ink,
    overflow: "hidden",
    padding: space[4],
    gap: space[3],
  },
  glow: { position: "absolute", top: 0, left: 0, right: 0, height: 190 },
  paperHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: space[2],
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: color.onLime,
  },
  price: { flexDirection: "row", alignItems: "center", gap: space[3] },
  paperInk: { color: color.onLime },
  paperMuted: { color: PAPER_MUTED },
  start: {
    minHeight: layout.control,
    borderRadius: radius.control,
    backgroundColor: color.onLime,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[4],
  },
  startHover: { backgroundColor: "#12233D" },
  perks: { gap: space[3], paddingTop: space[1] },
  perk: { flexDirection: "row", alignItems: "center", gap: space[3] },
});
