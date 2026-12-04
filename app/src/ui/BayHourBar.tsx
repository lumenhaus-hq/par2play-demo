import { StyleSheet, View } from "react-native";
import { CATALOG } from "../catalog";
import { bayHourProgress } from "../dashboard";
import { formatPoints, POINTS_PER_DOLLAR } from "../points";
import { PaperCard, glowFrom } from "./PaperCard";
import { color, radius } from "./tokens";

/** Points toward the next bay hour paid in points. */
export function BayHourBar({ points }: { points: number }) {
  const hour = bayHourProgress(points);
  const into = hour.cost - hour.toNext;
  return (
    <PaperCard
      compact
      title="Level Up Members Benefits"
      glow={glowFrom("rgba(198,255,26,0.6)", color.lime)}
      value={`${formatPoints(into)} / ${formatPoints(hour.cost)} pts`}
      items={[
        { icon: "points", text: `${formatPoints(hour.toNext)} more pts for a $${CATALOG.bay.amount} bay hour` },
        {
          icon: "save",
          text: hour.ready > 0 ? `${hour.ready} bay ${hour.ready === 1 ? "hour" : "hours"} ready now` : `${POINTS_PER_DOLLAR} pts = $1`,
        },
      ]}
    >
      <View
        style={styles.bar}
        accessibilityRole="progressbar"
        accessibilityLabel="Level up members benefits"
        accessibilityValue={{ min: 0, max: hour.cost, now: into }}
      >
        <View style={[styles.fill, { width: `${hour.progress * 100}%` }]} />
      </View>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  bar: { height: 10, borderRadius: radius.pill, backgroundColor: "#DDE3EA", overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: color.onLime },
});
