import { Clock, MapPin } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { impact } from "../haptics";
import { weekdayShort, type Upcoming } from "../upcoming";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, elevation, radius, space } from "./tokens";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

/** A booked session: date block, topic, coach, time and place, with a two-step cancel. */
export function UpNextCard({
  item,
  noun,
  note,
  onCancel,
}: {
  item: Upcoming;
  noun: string;
  note?: string;
  onCancel: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const day = weekdayShort(item.date);

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.date} accessibilityLabel={`${day} ${MONTHS[item.date.getMonth()]} ${item.date.getDate()}`}>
          <Text kind="caption" tone="onLime" align="center">
            {day.toUpperCase()}
          </Text>
          <Text kind="title" tone="onLime" align="center">
            {`${item.date.getDate()}`}
          </Text>
          <Text kind="caption" tone="onLime" align="center">
            {MONTHS[item.date.getMonth()].toUpperCase()}
          </Text>
        </View>
        <View style={styles.main}>
          <Text kind="caption" tone="lime">
            {item.kind}
          </Text>
          <Text kind="heading" accessibilityRole="header" aria-level={3}>
            {item.title}
          </Text>
          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <Clock size={16} color={color.muted} aria-hidden />
              <Text kind="body" tone="muted">
                {item.time}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <MapPin size={16} color={color.muted} aria-hidden />
              <Text kind="body" tone="muted">
                {item.place}
              </Text>
            </View>
          </View>
          {note ? (
            <Text kind="caption" tone="lime">
              {note}
            </Text>
          ) : null}
        </View>
      </View>

      {item.coach ? (
        <View style={styles.coach}>
          <View style={styles.avatar} aria-hidden>
            <Text kind="label" tone="lime">
              {initials(item.coach)}
            </Text>
          </View>
          <View style={styles.coachText}>
            <Text kind="label">{item.coach}</Text>
            <Text kind="caption" tone="muted">
              PGA coach
            </Text>
          </View>
        </View>
      ) : null}

      {confirming ? (
        <Rise>
          <View style={styles.confirm}>
            <Text kind="label">{`Cancel this ${noun}?`}</Text>
            <View style={styles.actions}>
              <Pill label="Keep it" onPress={() => setConfirming(false)} />
              <Pill
                label={`Yes, cancel`}
                strong
                onPress={() => {
                  impact();
                  onCancel();
                }}
              />
            </View>
          </View>
        </Rise>
      ) : (
        <View style={styles.actions}>
          <Pill label={`Cancel ${noun}`} onPress={() => setConfirming(true)} />
        </View>
      )}
    </View>
  );
}

function Pill({ label, onPress, strong = false }: { label: string; onPress: () => void; strong?: boolean }) {
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      lift={2}
      style={[styles.pill, strong && styles.pillStrong]}
      hoverStyle={strong ? styles.pillStrongHover : styles.pillHover}
    >
      <Text kind="label" tone={strong ? "onLime" : "ink"} align="center">
        {label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    padding: space[4],
    gap: space[4],
    ...elevation.card,
  },
  top: { flexDirection: "row", gap: space[4] },
  date: {
    width: 72,
    paddingVertical: space[2],
    borderRadius: radius.control,
    backgroundColor: color.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  main: { flex: 1, gap: space[1] },
  meta: { flexDirection: "row", alignItems: "center", columnGap: space[4], rowGap: space[1], flexWrap: "wrap" },
  metaItem: { flexDirection: "row", alignItems: "center", gap: space[1] },
  coach: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.line,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.selected,
    borderWidth: 2,
    borderColor: color.lime,
  },
  coachText: { flex: 1 },
  confirm: { gap: space[3] },
  actions: { flexDirection: "row", gap: space[2] },
  pill: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "rgba(245,247,250,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  pillHover: { backgroundColor: color.ghostHover },
  pillStrong: { backgroundColor: color.lime, borderColor: color.lime },
  pillStrongHover: { backgroundColor: color.limeHover },
});
