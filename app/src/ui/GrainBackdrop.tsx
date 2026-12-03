import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, View } from "react-native";
import { Energy } from "./Energy";
import { color } from "./tokens";

/**
 * Grainy Signal atmosphere for the members app.
 * Base fills stay dark enough that ink/muted text keep ≥7:1 (WCAG AAA).
 */
const PAPER = ["#05080C", "#071428", "#0A1F3D", "#0B1610"] as const;
const INK = ["#020806", "#05080C", "#0A1F3D"] as const;

export function GrainBackdrop({ canvas = "paper" }: { canvas?: "paper" | "ink" }) {
  const deep = canvas === "ink";
  return (
    <View pointerEvents="none" style={styles.root} testID="backdrop" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.fill, { backgroundColor: deep ? color.sheet : color.bg }]} />
      <LinearGradient
        colors={deep ? [...INK] : [...PAPER]}
        locations={deep ? [0, 0.5, 1] : [0, 0.35, 0.7, 1]}
        start={{ x: 0.05, y: 0 }}
        end={{ x: 0.95, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(198,255,26,0.09)", "transparent", "rgba(36,91,255,0.10)"]}
        locations={[0, 0.42, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 1, y: 0.95 }}
        style={StyleSheet.absoluteFill}
      />
      <Energy strong={deep} />
      <LinearGradient
        colors={["transparent", "rgba(5,8,12,0.35)"]}
        locations={[0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Image source={require("../../assets/grain.png")} style={styles.grain} resizeMode="repeat" accessibilityLabel="" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  fill: { ...StyleSheet.absoluteFill },
  grain: { ...StyleSheet.absoluteFill, width: "100%", height: "100%", opacity: 0.28 },
});
