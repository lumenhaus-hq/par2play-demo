import { LinearGradient } from "expo-linear-gradient";
import { Clock, Flag, Flame, Hand, PartyPopper, Snowflake, ThumbsUp, type LucideIcon } from "lucide-react-native";
import { type ComponentRef, useCallback, useEffect, useId, useRef, useState } from "react";
import { Image, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { success } from "../haptics";
import { BASE_STAGES, etaFor, type Journey, type Stage, type Streak, type StreakTone } from "../journey";
import { usePrefersReducedMotion } from "../motion";
import type { Look, Rhythm } from "../profile";
import { Confetti } from "./Confetti";
import { HeroAvatar } from "./HeroAvatar";
import { GLOW_NEXT, GLOW_WON, PaperCard, type CardItem } from "./PaperCard";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const NODE = 48;
const NODE_GAP = 20;
const LABEL_W = NODE + NODE_GAP - 4;
const GOLD = "#FFD36B";
const grain = require("../../assets/grain.png");

/** Badge fills are bright enough that navy type on them clears 7:1 at both ends. */
const TONE: Record<StreakTone, { icon: LucideIcon; fill: readonly [string, string]; spot: string; label: (streak: Streak) => string }> = {
  start: { icon: Hand, fill: [color.ink, color.lime], spot: "#C6FF1A", label: () => "Day one" },
  warm: { icon: ThumbsUp, fill: [color.lime, "#8FE04A"], spot: "#C6FF1A", label: (streak) => `${streak.weeks} wk streak` },
  fire: {
    icon: Flame,
    fill: ["#FFD36B", "#FF8A3D"],
    spot: "#FF8A3D",
    label: (streak) => `🔥 ${streak.lessons} ${streak.lessons === 1 ? "lesson" : "lessons"}`,
  },
  cold: { icon: Snowflake, fill: ["#E3F2FF", "#8FD3FF"], spot: "#8FD3FF", label: () => "Streak paused" },
};

type State = "done" | "next" | "locked";

function stageState(stage: Stage, unlocked: number): State {
  if (stage.index < unlocked) return "done";
  if (stage.index === unlocked) return "next";
  return "locked";
}

/** Navy base with soft blooms: blue behind the hero, warm on the right edge, lime where the path heads. Capped for AAA text on top. */
function Shell() {
  const id = useId().replace(/:/g, "");
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
      <LinearGradient
        colors={["#0A1F3D", "#071428", "#05080C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={`blue${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#245BFF" stopOpacity={0.42} />
            <Stop offset="1" stopColor="#245BFF" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`warm${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FF8A3D" stopOpacity={0.2} />
            <Stop offset="1" stopColor="#FF8A3D" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`lime${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color.lime} stopOpacity={0.16} />
            <Stop offset="1" stopColor={color.lime} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={8} cy={4} rx={60} ry={30} fill={`url(#blue${id})`} />
        <Ellipse cx={104} cy={10} rx={34} ry={22} fill={`url(#warm${id})`} />
        <Ellipse cx={96} cy={44} rx={50} ry={22} fill={`url(#lime${id})`} />
      </Svg>
      <Image source={grain} resizeMode="repeat" style={styles.grain} accessibilityLabel="" />
      <LinearGradient
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.55)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.highlight}
      />
    </View>
  );
}

function Spotlight({ tint }: { tint: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <Svg pointerEvents="none" style={styles.spot} width="100%" height="100%" viewBox="0 0 100 100" aria-hidden>
      <Defs>
        <RadialGradient id={`spot${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={tint} stopOpacity={0.55} />
          <Stop offset="0.55" stopColor={tint} stopOpacity={0.16} />
          <Stop offset="1" stopColor={tint} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={50} cy={58} rx={50} ry={44} fill={`url(#spot${id})`} />
    </Svg>
  );
}

function StreakBadge({ streak }: { streak: Streak }) {
  const tone = TONE[streak.tone];
  const Icon = tone.icon;
  return (
    <LinearGradient colors={tone.fill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.badge}>
      {streak.tone === "fire" ? null : <Icon color={color.onLime} size={16} strokeWidth={2.6} />}
      <Text kind="label" tone="onLime">
        {tone.label(streak)}
      </Text>
    </LinearGradient>
  );
}

function NextRing({ reduce }: { reduce: boolean }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      cancelAnimation(pulse);
      pulse.value = 0;
      return;
    }
    pulse.value = withSequence(
      withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) }),
      withTiming(0.35, { duration: 500, easing: Easing.out(Easing.cubic) }),
    );
    return () => cancelAnimation(pulse);
  }, [pulse, reduce]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.7 * (1 - pulse.value), transform: [{ scale: 1 + pulse.value * 0.45 }] }));
  return <Animated.View pointerEvents="none" style={[styles.ring, ring]} />;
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
        {state === "done" ? (
          <>
            <LinearGradient colors={[color.lime, "#14D45E"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.nodeFill} />
            <View style={styles.shine} />
          </>
        ) : null}
        {state === "next" ? (
          <>
            <View style={[styles.nodeFill, styles.nodeGreen]} />
            <NextRing reduce={reduce} />
          </>
        ) : null}
        <Flag
          color={state === "next" ? color.ink : state === "locked" && !finale ? color.muted : finale ? GOLD : color.onLime}
          size={18}
          strokeWidth={2.4}
        />
      </Tap>
      {hovered && eta ? (
        <View style={styles.eta}>
          <Clock color={color.onLime} size={11} strokeWidth={2.8} />
          <Text kind="caption" tone="onLime" style={styles.etaText}>
            {eta}
          </Text>
        </View>
      ) : (
        <Text kind="caption" tone={state === "locked" ? "muted" : "ink"} align="center" numberOfLines={2} style={styles.nodeLabel}>
          {stage.title}
        </Text>
      )}
    </View>
  );
}

/** The paper card under the path: price, one button and three lines. Done stages show what they won. */
function StageCard({
  journey,
  stage,
  state,
  tight,
  onBook,
}: {
  journey: Journey;
  stage: Stage;
  state: State;
  tight: boolean;
  onBook: () => void;
}) {
  const gear = stage.gearLabel.toLowerCase();
  if (state === "done") {
    const items: CardItem[] = [
      { icon: "gear", text: `You won the ${gear}` },
      { icon: "learn", text: stage.learn },
    ];
    return (
      <PaperCard
        compact
        level={3}
        title={stage.title}
        titleIcon={<PartyPopper color={color.onLime} size={18} strokeWidth={2.4} />}
        glow={GLOW_WON}
        items={items}
      />
    );
  }
  const items: CardItem[] =
    state === "next"
      ? journey.nextPerks
      : [
          { icon: "learn", text: stage.learn },
          { icon: "gear", text: `Unlocks the ${gear}` },
        ];
  const shown = tight ? items.slice(0, 1) : items;
  const cta = journey.unlocked === 0 ? "Get started with your first lesson" : "Reserve your preferred member timing";
  return (
    <PaperCard
      compact
      level={3}
      title={stage.title}
      glow={GLOW_NEXT}
      cta={{ label: cta, accessibilityLabel: cta, onPress: onBook }}
      items={shown}
    />
  );
}

/**
 * Home's Progress tab: the hero and their streak, the path of milestones, and a card for the next one.
 * The next or any locked milestone opens the booking that moves the hero on; done ones replay their win.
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
  // Below this height three perks push the card under the tab bar, so it keeps one.
  const tight = useWindowDimensions().height < 800;
  const [picked, setPicked] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<Stage | null>(null);
  const [burst, setBurst] = useState(0);
  const seen = useRef(fresh ? journey.unlocked - 1 : journey.unlocked);
  const noticed = useRef(false);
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

  useEffect(() => {
    const x = Math.max(0, (journey.unlocked - 1) * (NODE + NODE_GAP));
    scroller.current?.scrollTo({ x, animated: !reduce });
  }, [journey.unlocked, reduce]);

  const hero = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const trailWidth = journey.unlocked * (NODE + NODE_GAP) + NODE / 2;

  return (
    <LinearGradient colors={["rgba(198,255,26,0.7)", "rgba(36,91,255,0.7)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.rim}>
      <View ref={cardRef} style={styles.card} testID="hero-card">
        <Shell />
        <Text kind="heading" accessibilityRole="header" aria-level={2} style={styles.srOnly}>
          {journey.title}
        </Text>
        <View style={styles.head}>
          <View style={[styles.stage, tight && styles.stageTight]}>
            <Spotlight tint={TONE[streak.tone].spot} />
            <Animated.View style={hero}>
              <HeroAvatar look={look} skin={skin} gear={journey.gear} legend={journey.legend} size={tight ? 60 : 72} />
            </Animated.View>
          </View>
          <View style={styles.headCopy}>
            {celebrate ? (
              <Rise style={styles.unlock}>
                <PartyPopper color={color.onLime} size={16} strokeWidth={2.6} />
                <Text kind="label" tone="onLime">{`${celebrate.title} unlocked!`}</Text>
              </Rise>
            ) : (
              <StreakBadge streak={streak} />
            )}
            <Text kind="heading" style={tight && styles.messageTight}>
              {streak.message}
            </Text>
          </View>
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pathScroller}
          contentContainerStyle={[styles.path, tight && styles.pathTight]}
        >
          <View style={styles.trail} pointerEvents="none">
            <LinearGradient
              colors={[color.lime, "#14D45E"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.trailDone, { width: trailWidth }]}
            />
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

        <View style={styles.paperWrap}>
          <StageCard journey={journey} stage={shown} state={shownState} tight={tight} onBook={onBook} />
        </View>

        {burst > 0 ? (
          <Confetti
            key={burst}
            y={56}
            count={celebrate?.index === 0 ? 78 : 36}
            spread={celebrate?.index === 0 ? 260 : 170}
            depth={celebrate?.index === 0}
          />
        ) : null}
        {celebrate?.index === 0 && !reduce ? <Sheen key={`sheen-${burst}`} /> : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  rim: { borderRadius: radius.image, padding: 1.5 },
  card: {
    borderRadius: radius.image - 1.5,
    backgroundColor: "#071428",
    overflow: "hidden",
    paddingTop: space[3],
    paddingBottom: space[3],
    gap: space[2],
  },
  grain: { ...StyleSheet.absoluteFill, width: "100%", height: "100%", opacity: 0.12 },
  highlight: { position: "absolute", top: 0, left: space[5], right: space[5], height: 1 },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
  head: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4] },
  stage: { width: 84, height: 96, alignItems: "center", justifyContent: "flex-end" },
  stageTight: { width: 70, height: 80 },
  messageTight: { fontSize: 18, lineHeight: 22 },
  spot: { position: "absolute", left: -8, right: -8, top: 0, bottom: -6 },
  headCopy: { flex: 1, gap: space[2], alignItems: "flex-start" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: space[3],
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  unlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[3],
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  pathScroller: { flexGrow: 0 },
  path: { paddingHorizontal: space[4], paddingTop: space[2], paddingBottom: space[1], gap: NODE_GAP, alignItems: "flex-start" },
  pathTight: { paddingTop: space[1], paddingBottom: 0 },
  trail: {
    position: "absolute",
    left: space[4] + NODE / 2,
    right: space[4] + NODE / 2,
    top: space[2] + NODE / 2 - 2,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  trailDone: {
    height: "100%",
    borderRadius: 2,
    shadowColor: color.lime,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  nodeWrap: { width: NODE, alignItems: "center", gap: 4 },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    overflow: "visible",
  },
  nodeFill: { ...StyleSheet.absoluteFill, borderRadius: NODE / 2 },
  shine: {
    position: "absolute",
    top: 6,
    left: 10,
    width: 14,
    height: 7,
    borderRadius: 7,
    backgroundColor: "rgba(255,255,255,0.55)",
    transform: [{ rotate: "-20deg" }],
  },
  nodeStart: { backgroundColor: color.ink, borderColor: color.ink },
  nodeGreen: { backgroundColor: "#146C43" },
  sheen: { position: "absolute", top: -40, width: 72, height: "140%" },
  nodeDone: {
    borderColor: color.lime,
    shadowColor: color.lime,
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  nodeNext: {
    backgroundColor: color.onLime,
    borderColor: color.lime,
    shadowColor: color.lime,
    shadowOpacity: 0.7,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  nodeLocked: { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.16)" },
  nodeFinale: { backgroundColor: "rgba(255,211,107,0.08)", borderColor: GOLD, borderStyle: "dashed" },
  nodeActive: { borderColor: color.ink },
  ring: { position: "absolute", width: NODE, height: NODE, borderRadius: NODE / 2, borderWidth: 3, borderColor: color.lime },
  nodeLabel: { width: LABEL_W },
  eta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    width: LABEL_W,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  etaText: { fontSize: 11, lineHeight: 16 },
  paperWrap: { paddingHorizontal: space[3] },
});
