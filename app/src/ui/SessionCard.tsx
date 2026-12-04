import { LinearGradient } from "expo-linear-gradient";
import { useState, type ReactNode } from "react";
import { Image, StyleSheet, View } from "react-native";
import { impact } from "../haptics";
import type { Feature } from "../features";
import { weekdayShort, type Upcoming } from "../upcoming";
import { CutoutIcon } from "./CutoutIcon";
import { FeatureGrid, FlipCard } from "./FlipCard";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, elevation, radius, space } from "./tokens";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Big photo card with a pill on top and the title over a dark fade. The photo flips to `features`. */
export function PhotoCard({
  image,
  pill,
  eyebrow,
  title,
  meta,
  features,
  children,
}: {
  image: number;
  pill: string;
  eyebrow: string;
  title: string;
  meta?: string;
  features: readonly Feature[];
  children?: ReactNode;
}) {
  return (
    <View style={styles.card}>
      <FlipCard
        label={`Show ${title} details`}
        radius={0}
        back={<FeatureGrid title={title} features={features} size="medium" />}
        front={
          <View style={styles.photo}>
            <Image source={image} style={styles.image} resizeMode="cover" accessibilityLabel="" aria-hidden />
            <LinearGradient
              pointerEvents="none"
              colors={["rgba(5,8,12,0)", "rgba(5,8,12,0.55)", "rgba(5,8,12,0.94)"]}
              locations={[0.25, 0.6, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.pill}>
              <Text kind="caption" tone="onLime">
                {pill}
              </Text>
            </View>
            <View style={styles.caption}>
              <Text kind="caption" tone="lime">
                {eyebrow}
              </Text>
              <Text kind="title" accessibilityRole="header" aria-level={2}>
                {title}
              </Text>
              {meta ? (
                <Text kind="body" style={styles.meta}>
                  {meta}
                </Text>
              ) : null}
            </View>
          </View>
        }
      />
      {children ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

export function sessionPill(item: Upcoming): string {
  return `${weekdayShort(item.date)} ${item.date.getDate()} ${MONTHS[item.date.getMonth()]} · ${item.time}`;
}

/** Today's (or the next) session, with a two-step cancel. */
export function SessionCard({
  item,
  image,
  noun,
  note,
  features,
  onCancel,
  onCheckIn,
}: {
  item: Upcoming;
  image: number;
  noun: string;
  note?: string;
  features: readonly Feature[];
  onCancel: () => void;
  /** Marks the session attended, which moves the hero journey on a stage. */
  onCheckIn?: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const meta = [item.coach ? `with ${item.coach}` : null, `${item.minutes} min`, item.place].filter(Boolean).join(" · ");
  return (
    <PhotoCard image={image} pill={sessionPill(item)} eyebrow={item.kind} title={item.title} meta={meta} features={features}>
      {note ? (
        <View style={styles.note}>
          <CutoutIcon name="ball" size={18} />
          <Text kind="caption" tone="lime">
            {note}
          </Text>
        </View>
      ) : null}
      {confirming ? (
        <Rise>
          <View style={styles.confirm}>
            <Text kind="label">{`Cancel this ${noun}?`}</Text>
            <View style={styles.actions}>
              <Pill label="Keep it" onPress={() => setConfirming(false)} />
              <Pill
                label="Yes, cancel"
                strong
                onPress={() => {
                  impact();
                  onCancel();
                }}
              />
            </View>
          </View>
        </Rise>
      ) : onCheckIn ? (
        <View style={styles.actions}>
          <Pill label="Check in" strong onPress={onCheckIn} />
          <Pill label={`Cancel ${noun}`} onPress={() => setConfirming(true)} />
        </View>
      ) : (
        <Pill label={`Cancel ${noun}`} onPress={() => setConfirming(true)} />
      )}
    </PhotoCard>
  );
}

function Pill({ label, onPress, strong = false }: { label: string; onPress: () => void; strong?: boolean }) {
  return (
    <Tap
      accessibilityRole="button"
      onPress={onPress}
      lift={2}
      style={[styles.button, strong && styles.buttonStrong]}
      hoverStyle={strong ? styles.buttonStrongHover : styles.buttonHover}
    >
      <Text kind="button" tone={strong ? "onLime" : "ink"} align="center">
        {label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.card,
    borderRadius: radius.image,
    borderWidth: 1,
    borderColor: color.line,
    overflow: "hidden",
    ...elevation.card,
  },
  photo: { height: 260, justifyContent: "space-between", padding: space[4], overflow: "hidden" },
  image: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: space[3],
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  caption: { gap: 2 },
  meta: { color: color.ink },
  body: { padding: space[4], gap: space[3] },
  note: { flexDirection: "row", alignItems: "center", gap: space[2] },
  confirm: { gap: space[3] },
  actions: { flexDirection: "row", gap: space[2] },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[4],
  },
  buttonHover: { backgroundColor: color.ghostHover },
  buttonStrong: { backgroundColor: color.lime, borderColor: color.lime },
  buttonStrongHover: { backgroundColor: color.limeHover, borderColor: color.limeHover },
});
