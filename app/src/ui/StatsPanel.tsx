import { StyleSheet, View } from "react-native";
import type { DayMinutes, HomeStats } from "../dashboard";
import { formatPoints } from "../points";
import { weekdayShort, type Upcoming } from "../upcoming";
import { PAPER_MUTED, PaperCard, glowFrom } from "./PaperCard";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const BAR_HEIGHT = 56;
const PAPER_TRACK = "#DDE3EA";
const STREAK_GLOW = glowFrom("rgba(255,211,107,0.7)", "#FF8A3D");
const NEXT_GLOW = glowFrom("rgba(143,211,255,0.7)", "#8FB8FF");

/** Headline totals: saved with points, sessions and minutes. */
export function StatRow({ stats, points }: { stats: HomeStats; points: number }) {
  return (
    <PaperCard
      compact
      title="Saved with points"
      glow={glowFrom("rgba(198,255,26,0.6)", "#9DB8FF")}
      value={`$${stats.savedDollars}`}
      lines={[`${formatPoints(points)} pts to spend`]}
      items={[
        { icon: "calendar", text: `${stats.sessions} sessions booked` },
        { icon: "time", text: `${stats.minutes} minutes booked, ${stats.sessions ? Math.round(stats.minutes / stats.sessions) : 0} a session` },
      ]}
    />
  );
}

/** Booked minutes for the next seven days, then the streak and the next session. */
export function StatsPanel({
  days,
  stats,
  next,
}: {
  days: readonly DayMinutes[];
  stats: HomeStats;
  next?: Upcoming;
}) {
  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  const top = Math.max(60, ...days.map((day) => day.minutes));
  const busiest = days.reduce<DayMinutes | null>((best, day) => (day.minutes > (best?.minutes ?? 0) ? day : best), null);
  const open = days.filter((day) => day.minutes === 0).length;
  const weeks = stats.weeksInARow;
  return (
    <View style={styles.stack}>
      <PaperCard
        compact
        title="Next 7 days"
        value={`${total}`}
        lines={["min booked", `${stats.sessions} on the calendar`]}
        items={[
          { icon: "calendar", text: busiest ? `Busiest: ${weekdayShort(busiest.date)}, ${busiest.minutes} min` : "Nothing booked yet" },
          { icon: "star", text: `${open} ${open === 1 ? "free day" : "free days"} to book` },
        ]}
      >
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
              <Text kind="caption" align="center" style={styles.day}>
                {weekdayShort(day.date)}
              </Text>
            </View>
          ))}
        </View>
      </PaperCard>
      <View style={styles.tiles}>
        <PaperCard
          compact
          title="Active streak"
          glow={STREAK_GLOW}
          value={`${weeks}`}
          lines={[weeks === 1 ? "week" : "weeks", weeks > 0 ? "Book next week" : "Start one"]}
          style={styles.tile}
        />
        <PaperCard
          compact
          title="Next session"
          glow={NEXT_GLOW}
          value={next ? `${next.date.getDate()}` : "–"}
          lines={next ? [weekdayShort(next.date), next.time] : ["Nothing", "booked yet"]}
          style={styles.tile}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[3] },
  bars: { flexDirection: "row", gap: space[2] },
  barColumn: { flex: 1, alignItems: "center", gap: 4 },
  track: {
    width: "100%",
    maxWidth: 28,
    height: BAR_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: PAPER_TRACK,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  fill: { width: "100%", borderRadius: radius.pill, backgroundColor: color.onLime },
  day: { color: PAPER_MUTED },
  tiles: { flexDirection: "row", gap: space[3] },
  tile: { flex: 1 },
});
