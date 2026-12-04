import { LinearGradient } from "expo-linear-gradient";
import { Check, Lock, Sparkles } from "lucide-react-native";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { success } from "../haptics";
import { BASE_STAGES, type Journey, type Stage } from "../journey";
import { usePrefersReducedMotion } from "../motion";
import type { Look } from "../profile";
import { HeroAvatar } from "./HeroAvatar";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, layout, radius, space } from "./tokens";

const NODE = 56;
const NODE_GAP = 22;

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

function stageState(stage: Stage, unlocked: number): "done" | "next" | "locked" {
  if (stage.index < unlocked) return "done";
  if (stage.index === unlocked) return "next";
  return "locked";
}

/**
 * Home's top card: the hero, the story so far, and a path of milestones.
 * Done milestones retell their chapter; the next or any locked one opens the booking that moves the hero on.
 */
export function JourneyTracker({
  journey,
  look,
  skin,
  onBook,
}: {
  journey: Journey;
  look: Look;
  skin: number;
  onBook: () => void;
}) {
  const reduce = usePrefersReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<Stage | null>(null);
  const seen = useRef(journey.unlocked);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const shown = journey.stages[picked ?? journey.unlocked] ?? journey.next;
  const shownState = stageState(shown, journey.unlocked);
  const progress = Math.min(1, journey.unlocked / BASE_STAGES);

  useEffect(() => {
    if (journey.unlocked > seen.current) {
      const fresh = journey.stages[journey.unlocked - 1] ?? null;
      setCelebrate(fresh);
      setPicked(null);
      success();
      if (Platform.OS === "web" && cardRef.current) {
        (cardRef.current as unknown as HTMLElement).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
      const timer = setTimeout(() => setCelebrate(null), 5200);
      seen.current = journey.unlocked;
      return () => clearTimeout(timer);
    }
    seen.current = journey.unlocked;
  }, [journey.stages, journey.unlocked, reduce]);

  useEffect(() => {
    const x = Math.max(0, (journey.unlocked - 1) * (NODE + NODE_GAP));
    scroller.current?.scrollTo({ x, animated: !reduce });
  }, [journey.unlocked, reduce]);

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
        <HeroAvatar look={look} skin={skin} gear={journey.gear} legend={journey.legend} size={112} />
        <View style={styles.headCopy}>
          <Text kind="eyebrow" tone="lime">{`Hero journey · ${journey.level}`}</Text>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            {journey.title}
          </Text>
          <View
            style={styles.meter}
            accessibilityRole="progressbar"
            accessibilityLabel="Stages unlocked"
            accessibilityValue={{ min: 0, max: BASE_STAGES, now: Math.min(journey.unlocked, BASE_STAGES) }}
          >
            <View style={[styles.meterFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text kind="caption" tone="muted">
            {journey.unlocked >= BASE_STAGES
              ? `All ${BASE_STAGES} stages done. Every session now adds a Legend level.`
              : `${journey.unlocked} of ${BASE_STAGES} stages · ${journey.tagline}`}
          </Text>
        </View>
      </View>

      {celebrate ? (
        <Rise style={styles.unlock}>
          <Sparkles color={color.onLime} size={18} strokeWidth={2.4} />
          <Text kind="label" tone="onLime">{`Stage unlocked: ${celebrate.title}. New gear: ${celebrate.gearLabel}.`}</Text>
        </Rise>
      ) : null}

      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pathScroller}
        contentContainerStyle={styles.path}
      >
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
          const active = shown.index === stage.index;
          const label =
            state === "done"
              ? `Stage ${stage.index + 1}, ${stage.title}, unlocked`
              : state === "next"
                ? `Stage ${stage.index + 1}, ${stage.title}, next. ${journey.nextBooking.label}`
                : `Stage ${stage.index + 1}, ${stage.title}, locked. ${journey.nextBooking.label}`;
          return (
            <View key={stage.index} style={styles.nodeWrap}>
              <Tap
                accessibilityRole="button"
                accessibilityLabel={label}
                aria-pressed={active}
                onPress={() => {
                  setPicked(stage.index);
                  if (state !== "done") onBook();
                }}
                lift={2}
                style={[
                  styles.node,
                  state === "done" ? styles.nodeDone : state === "next" ? styles.nodeNext : styles.nodeLocked,
                  active && styles.nodeActive,
                ]}
              >
                {state === "next" ? <NextRing reduce={reduce} /> : null}
                {state === "done" ? (
                  <Check color={color.onLime} size={22} strokeWidth={3} />
                ) : state === "next" ? (
                  <Text kind="heading" tone="lime">{`${stage.index + 1}`}</Text>
                ) : (
                  <Lock color={color.muted} size={18} strokeWidth={2.2} />
                )}
              </Tap>
              <Text kind="caption" tone={state === "locked" ? "muted" : "ink"} align="center" style={styles.nodeLabel}>
                {stage.title}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.detail} aria-live="polite">
        <View style={styles.detailHead}>
          <Text kind="caption" tone="lime">
            {shownState === "done" ? `Stage ${shown.index + 1} · Unlocked` : shownState === "next" ? `Stage ${shown.index + 1} · Up next` : `Stage ${shown.index + 1} · ${shown.index - journey.unlocked + 1} sessions away`}
          </Text>
          <Text kind="caption" tone="muted">{`Gear: ${shown.gearLabel}`}</Text>
        </View>
        <Text kind="title">{shown.title}</Text>
        <Text kind="body" tone="muted">
          {shown.story}
        </Text>
        {shownState !== "done" ? (
          <Tap accessibilityRole="button" onPress={onBook} lift={2} style={styles.cta} hoverStyle={styles.ctaHover}>
            <View style={styles.ctaCopy}>
              <Text kind="button" tone="onLime">
                {journey.nextBooking.label}
              </Text>
              <Text kind="caption" tone="onLime">
                {journey.nextBooking.detail}
              </Text>
            </View>
          </Tap>
        ) : null}
      </View>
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
    paddingBottom: space[4],
    gap: space[3],
  },
  head: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4] },
  headCopy: { flex: 1, gap: space[1] },
  meter: { height: 8, borderRadius: radius.pill, backgroundColor: color.track, overflow: "hidden", marginTop: 2 },
  meterFill: { height: "100%", borderRadius: radius.pill, backgroundColor: color.lime },
  unlock: {
    marginHorizontal: space[4],
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    padding: space[3],
    borderRadius: radius.control,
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
  nodeActive: { borderColor: color.ink },
  ring: { position: "absolute", width: NODE, height: NODE, borderRadius: NODE / 2, borderWidth: 3, borderColor: color.lime },
  nodeLabel: { width: NODE + NODE_GAP - 4 },
  detail: { marginHorizontal: space[4], gap: space[1], paddingTop: space[1] },
  detailHead: { flexDirection: "row", justifyContent: "space-between", gap: space[2] },
  cta: {
    marginTop: space[2],
    minHeight: layout.control,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[4],
    paddingVertical: space[2],
  },
  ctaHover: { backgroundColor: color.limeHover },
  ctaCopy: { alignItems: "center" },
});
