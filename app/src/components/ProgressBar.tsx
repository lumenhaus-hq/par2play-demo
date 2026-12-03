import { StyleSheet, View } from "react-native";
import { theme } from "../theme";

export function ProgressBar({ now, max }: { now: number; max: number }) {
  const width = max <= 0 ? 0 : Math.max(0, Math.min(1, now / max));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Setup progress"
      accessibilityValue={{ min: 0, max, now }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${width * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "#5E6A56",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: theme.lime,
    borderRadius: 999,
  },
});
