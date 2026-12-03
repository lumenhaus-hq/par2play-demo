import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, View } from "react-native";
import { color } from "./tokens";

/** Dark Signal atmosphere: void → bay navy → lime wash, with grain. */
const DARK = ["#05080C", "#0A1F3D", "#0D1A10"] as const;

export function GrainBackdrop({ canvas = "paper" }: { canvas?: "paper" | "ink" }) {
  const deep = canvas === "ink";
  return (
    <View pointerEvents="none" style={styles.root} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.fill, { backgroundColor: deep ? color.sheet : color.bg }]} />
      <LinearGradient
        colors={deep ? [color.sheet, color.bg, "#0A1F3D"] : [...DARK]}
        locations={[0, 0.55, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(198,255,26,0.10)", "transparent", "rgba(36,91,255,0.12)"]}
        locations={[0, 0.4, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Image source={require("../../assets/grain.png")} style={styles.grain} resizeMode="repeat" accessibilityLabel="" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  fill: { ...StyleSheet.absoluteFill },
  grain: { ...StyleSheet.absoluteFill, width: "100%", height: "100%", opacity: 0.2 },
});
