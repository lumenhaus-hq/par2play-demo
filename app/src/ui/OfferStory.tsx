import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import type { Fact, GetItem } from "../booking-content";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { Card } from "./Card";
import { LiveIcon } from "./LiveIcon";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

/** Ported webpage story blocks for a booking subpage. */
export function OfferStory({
  lead,
  factsHeading,
  facts,
  get,
}: {
  lead: string;
  factsHeading: string;
  facts: readonly Fact[];
  get: readonly GetItem[];
}) {
  return (
    <View style={styles.stack}>
      <Card>
        <Text kind="body" tone="muted">
          {lead}
        </Text>
      </Card>
      <Steps heading={factsHeading} facts={facts} />
      <Perks items={get} />
    </View>
  );
}

function Steps({ heading, facts }: { heading: string; facts: readonly Fact[] }) {
  const reduce = usePrefersReducedMotion();
  const [open, setOpen] = useState(0);
  const [tops, setTops] = useState<number[]>([]);
  const fill = useSharedValue(0);

  useEffect(() => {
    const target = (tops[open] ?? 0) + space[2];
    fill.value = withTiming(target, { duration: reduce ? 0 : 420, easing: ease });
  }, [fill, open, reduce, tops]);

  const fillStyle = useAnimatedStyle(() => ({ height: fill.value }));

  return (
    <Card>
      <Text kind="caption" tone="muted" accessibilityRole="header" aria-level={2}>
        {heading}
      </Text>
      <View style={styles.rail}>
        <View style={[styles.track, { height: (tops[facts.length - 1] ?? 0) + space[2] }]} />
        <Animated.View style={[styles.trackFill, fillStyle]} />
        {facts.map((fact, index) => {
          const active = index === open;
          const done = index < open;
          return (
            <Tap
              key={fact.q}
              accessibilityRole="button"
              aria-expanded={active}
              onLayout={(event) => {
                const y = event.nativeEvent.layout.y;
                setTops((current) => {
                  if (current[index] === y) return current;
                  const next = [...current];
                  next[index] = y;
                  return next;
                });
              }}
              onPress={() => {
                selection();
                setOpen(index);
              }}
              style={styles.step}
              hoverStyle={styles.stepHover}
            >
              <View style={[styles.node, (active || done) && styles.nodeOn]}>
                <Text kind="label" tone={active || done ? "onLime" : "muted"} align="center">
                  {`${index + 1}`}
                </Text>
              </View>
              <View style={styles.stepBody}>
                <View style={styles.stepHead}>
                  <Text kind="heading" tone={active ? "ink" : "muted"}>
                    {fact.q}
                  </Text>
                  {active ? <LiveIcon name={fact.icon} size={36} popKey={open + 1} /> : null}
                </View>
                {active ? (
                  <Text kind="body" tone="muted">
                    {fact.a}
                  </Text>
                ) : null}
              </View>
            </Tap>
          );
        })}
      </View>
    </Card>
  );
}

function Perks({ items }: { items: readonly GetItem[] }) {
  const [pops, setPops] = useState<number[]>(() => items.map(() => 0));
  return (
    <View style={styles.perks}>
      <Text kind="caption" tone="muted" accessibilityRole="header" aria-level={2}>
        What you get
      </Text>
      <View style={styles.grid}>
        {items.map((item, index) => (
          <Tap
            key={item.title}
            accessible={false}
            focusable={false}
            lift={2}
            onPress={() => {
              selection();
              setPops((current) => current.map((value, at) => (at === index ? value + 1 : value)));
            }}
            style={styles.tile}
            hoverStyle={styles.tileHover}
            pressedStyle={styles.tilePressed}
          >
            <LiveIcon name={item.icon} popKey={pops[index]} />
            <Text kind="label">{item.title}</Text>
            <Text kind="body" tone="muted">
              {item.line}
            </Text>
          </Tap>
        ))}
      </View>
    </View>
  );
}

const NODE = 32;

const styles = StyleSheet.create({
  stack: { gap: space[3] },
  rail: { marginTop: space[2], position: "relative" },
  track: {
    position: "absolute",
    left: NODE / 2 - 1,
    top: NODE / 2,
    width: 2,
    backgroundColor: color.line,
  },
  trackFill: {
    position: "absolute",
    left: NODE / 2 - 1,
    top: NODE / 2,
    width: 2,
    backgroundColor: color.lime,
  },
  step: {
    flexDirection: "row",
    gap: space[3],
    paddingVertical: space[2],
    borderRadius: radius.control,
  },
  stepHover: { backgroundColor: color.ghostHover },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.card,
    borderWidth: 2,
    borderColor: color.line,
  },
  nodeOn: { backgroundColor: color.lime, borderColor: color.lime },
  stepBody: { flex: 1, gap: space[1], minHeight: NODE, justifyContent: "center" },
  stepHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] },
  perks: { gap: space[2] },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space[3] },
  tile: {
    flexBasis: "45%",
    flexGrow: 1,
    gap: space[2],
    padding: space[4],
    borderRadius: radius.card,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  tileHover: { backgroundColor: color.cardHover, borderColor: "rgba(198,255,26,0.45)" },
  tilePressed: { borderColor: color.lime },
});
