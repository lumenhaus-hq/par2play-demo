import { StyleSheet, View } from "react-native";
import type { DayMinutes, HomeStats } from "../dashboard";
import { weekdayShort } from "../upcoming";
import { CutoutIcon, type CutoutName } from "./CutoutIcon";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const BAR_HEIGHT = 120;

/** Three headline numbers under the session card. */
export function StatRow({ stats }: { stats: HomeStats }) {
  const items = [
    { value: `${stats.sessions}`, label: "Sessions booked" },
    { value: `${stats.minutes}`, label: "Minutes booked" },
    { value: `$${stats.savedDollars}`, label: "Saved with points" },
  ];
  return (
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
  );
}

function nextSessionLabel(days: number | null): string {
  if (days === null) return "None";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

/** Booked minutes for the next seven days, then two tiles. */
export function StatsPanel({ days, stats, daysToNext }: { days: readonly DayMinutes[]; stats: HomeStats; daysToNext: number | null }) {
  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  const top = Math.max(60, ...days.map((day) => day.minutes));
  return (
    <View style={styles.stack}>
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
      <View style={styles.tiles}>
        <Tile icon="flag" label="Active streak" value={`${stats.weeksInARow} ${stats.weeksInARow === 1 ? "week" : "weeks"}`} note="Weeks in a row with a session" />
        <Tile icon="club" label="Next session" value={nextSessionLabel(daysToNext)} note={daysToNext === null ? "Nothing booked yet" : "Counting from today"} />
      </View>
    </View>
  );
}

function Tile({ icon, label, value, note }: { icon: CutoutName; label: string; value: string; note: string }) {
  return (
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
  stack: { gap: space[3] },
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
