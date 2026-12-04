import { StyleSheet, View } from "react-native";
import { CATALOG } from "../catalog";
import { bayHourProgress } from "../dashboard";
import { formatPoints, POINTS_PER_DOLLAR } from "../points";
import { CutoutIcon } from "./CutoutIcon";
import { FeatureGrid, FlipCard } from "./FlipCard";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

/** Points progress toward the next bay hour paid in points; the back shows the wallet in big numbers. */
export function BayHourBar({ points, flipped }: { points: number; flipped?: boolean }) {
  const hour = bayHourProgress(points);
  const into = hour.cost - hour.toNext;
  const back = [
    { value: formatPoints(hour.toNext), label: "pts to the next hour" },
    { value: `$${CATALOG.bay.amount}`, label: "bay hour, paid in pts" },
    { value: `${hour.ready}`, label: hour.ready === 1 ? "hour ready now" : "hours ready now" },
  ];
  return (
    <FlipCard
      label="Show points in numbers"
      toggle="edge"
      flipped={flipped}
      back={<FeatureGrid features={back} columns={3} size="small" />}
      front={
        <View style={styles.panel}>
          <View style={styles.head}>
            <View style={styles.title}>
              <CutoutIcon name="ball" size={22} />
              <Text kind="label">Next bay hour</Text>
            </View>
            <Text kind="label" tone="lime">{`${formatPoints(into)} / ${formatPoints(hour.cost)} pts`}</Text>
          </View>
          <View
            style={styles.bar}
            accessibilityRole="progressbar"
            accessibilityLabel="Points toward the next bay hour"
            accessibilityValue={{ min: 0, max: hour.cost, now: into }}
          >
            <View style={[styles.fill, { width: `${hour.progress * 100}%` }]} />
          </View>
          <Text kind="caption" tone="muted">
            {`${formatPoints(hour.toNext)} more points for another bay hour. ${POINTS_PER_DOLLAR} points = $1.${
              hour.ready > 0 ? ` Enough for ${hour.ready} bay ${hour.ready === 1 ? "hour" : "hours"} now.` : ""
            }`}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    padding: space[4],
    gap: space[2],
  },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space[3] },
  title: { flexDirection: "row", alignItems: "center", gap: space[2] },
  bar: { height: 10, borderRadius: radius.pill, backgroundColor: color.track, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: color.lime },
});
