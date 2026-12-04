import { StyleSheet, View } from "react-native";
import type { DayMinutes, HomeStats } from "../dashboard";
import type { Feature } from "../features";
import { formatPoints } from "../points";
import { weekdayShort, type Upcoming } from "../upcoming";
import { CutoutIcon, type CutoutName } from "./CutoutIcon";
import { FeatureGrid, FlipCard } from "./FlipCard";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const BAR_HEIGHT = 120;

/** Three headline numbers; the back adds hours, session length and the wallet. */
export function StatRow({ stats, points, flipped }: { stats: HomeStats; points: number; flipped?: boolean }) {
  const items = [
    { value: `${stats.sessions}`, label: "Sessions booked" },
    { value: `${stats.minutes}`, label: "Minutes booked" },
    { value: `$${stats.savedDollars}`, label: "Saved with points" },
  ];
  const back: Feature[] = [
    { value: `${Math.round((stats.minutes / 60) * 10) / 10}`, label: "hours booked" },
    { value: `${stats.sessions ? Math.round(stats.minutes / stats.sessions) : 0}`, label: "min a session" },
    { value: formatPoints(points), label: "pts to spend" },
  ];
  return (
    <FlipCard
      label="Show more statistics"
      toggle="edge"
      flipped={flipped}
      back={<FeatureGrid features={back} columns={3} size="small" />}
      front={
        <View style={styles.statRow}>
          {items.map((item, index) => (
            <View key={item.label} style={[styles.stat, index > 0 && styles.statDivider]}>
              <Text kind="title">{item.value}</Text>
              <Text kind="caption" tone="muted">
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      }
    />
  );
}

function nextSessionLabel(days: number | null): string {
  if (days === null) return "None";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

/** Booked minutes for the next seven days, then two tiles. Each card flips to its numbers. */
export function StatsPanel({
  days,
  stats,
  daysToNext,
  next,
  flipped,
}: {
  days: readonly DayMinutes[];
  stats: HomeStats;
  daysToNext: number | null;
  next?: Upcoming;
  flipped?: boolean;
}) {
  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  const top = Math.max(60, ...days.map((day) => day.minutes));
  const busiest = days.reduce<DayMinutes | null>((best, day) => (day.minutes > (best?.minutes ?? 0) ? day : best), null);
  const open = days.filter((day) => day.minutes === 0).length;
  const weekBack: Feature[] = [
    { tag: "This week", value: `${total}`, label: "minutes booked" },
    { tag: "Sessions", value: `${stats.sessions}`, label: "on the calendar" },
    busiest
      ? { tag: "Busiest", value: weekdayShort(busiest.date), label: `${busiest.minutes} min that day` }
      : { tag: "Busiest", value: "—", label: "nothing booked yet" },
    { tag: "Open", value: `${open}`, label: open === 1 ? "free day to book" : "free days to book" },
  ];
  const weeks = stats.weeksInARow;
  return (
    <View style={styles.stack}>
      <FlipCard
        label="Show week in numbers"
        toggle="edge"
        flipped={flipped}
        back={<FeatureGrid title="Your week in numbers" features={weekBack} size="medium" />}
        front={
          <View style={styles.panel}>
            <View style={styles.panelHead}>
              <Text kind="eyebrow" tone="muted">
                Next 7 days
              </Text>
              <Text kind="title" tone="lime">{`${total} min booked`}</Text>
            </View>
            <View style={styles.bars}>
              {days.map((day) => (
                <View
                  key={day.date.toISOString()}
                  style={styles.barColumn}
                  accessible
                  accessibilityLabel={`${weekdayShort(day.date)} ${day.date.getDate()}: ${day.minutes} minutes booked`}
                >
                  <View style={styles.track}>
                    <View style={[styles.fill, { height: `${(day.minutes / top) * 100}%` }]} />
                  </View>
                  <Text kind="label" align="center">
                    {`${day.date.getDate()}`}
                  </Text>
                  <Text kind="caption" tone="muted" align="center">
                    {weekdayShort(day.date)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        }
      />
      <View style={styles.tiles}>
        <Tile
          icon="flag"
          label="Active streak"
          value={`${weeks} ${weeks === 1 ? "week" : "weeks"}`}
          note="Weeks in a row with a session"
          flipped={flipped}
          back={{ tag: "Active streak", value: `${weeks}`, label: weeks > 0 ? "Book next week to make it longer" : "Book this week to start one" }}
        />
        <Tile
          icon="club"
          label="Next session"
          value={nextSessionLabel(daysToNext)}
          note={daysToNext === null ? "Nothing booked yet" : "Counting from today"}
          flipped={flipped}
          back={
            next
              ? { tag: next.kind, value: `${weekdayShort(next.date)} ${next.date.getDate()}`, label: `${next.time} · ${next.place}` }
              : { tag: "Next session", value: "Book", label: "your first session" }
          }
        />
      </View>
    </View>
  );
}

function Tile({
  icon,
  label,
  value,
  note,
  back,
  flipped,
}: {
  icon: CutoutName;
  label: string;
  value: string;
  note: string;
  back: Feature;
  flipped?: boolean;
}) {
  return (
    <FlipCard
      label={`Show ${label.toLowerCase()} details`}
      toggle="edge"
      flipped={flipped}
      style={styles.tileHost}
      back={<FeatureGrid features={[back]} columns={1} size="medium" />}
      front={
        <View style={styles.tile}>
          <View style={styles.tileHead}>
            <CutoutIcon name={icon} size={24} />
            <Text kind="label">{label}</Text>
          </View>
          <Text kind="title">{value}</Text>
          <Text kind="caption" tone="muted">
            {note}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  statRow: {
    flexDirection: "row",
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    paddingVertical: space[4],
  },
  stat: { flex: 1, paddingHorizontal: space[3], gap: 2 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: color.line },
  stack: { gap: space[4] },
  panel: {
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    padding: space[4],
    gap: space[4],
  },
  panelHead: { gap: 2 },
  bars: { flexDirection: "row", gap: space[2] },
  barColumn: { flex: 1, alignItems: "center", gap: 4 },
  track: {
    width: "100%",
    maxWidth: 34,
    height: BAR_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: color.track,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  fill: { width: "100%", borderRadius: radius.pill, backgroundColor: color.lime },
  tiles: { flexDirection: "row", gap: space[3] },
  tileHost: { flex: 1 },
  tile: {
    flex: 1,
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    padding: space[4],
    gap: space[1],
  },
  tileHead: { flexDirection: "row", alignItems: "center", gap: space[2] },
});
