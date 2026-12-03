import { LinearGradient } from "expo-linear-gradient";
import { createElement } from "react";
import { StyleSheet, View } from "react-native";
import { Energy } from "./Energy";
import { color } from "./tokens";

const PAPER = ["#05080C", "#071428", "#0A1F3D", "#0B1610"] as const;
const INK = ["#020806", "#05080C", "#0A1F3D"] as const;
const grainModule = require("../../assets/grain.png") as string | { default?: string; uri?: string };

function grainUrl(): string {
  if (typeof grainModule === "string") return grainModule;
  return grainModule.default ?? grainModule.uri ?? "";
}

/** Web twin of GrainBackdrop — same AAA-safe stops, CSS grain tile. */
export function GrainBackdrop({ canvas = "paper" }: { canvas?: "paper" | "ink" }) {
  const deep = canvas === "ink";
  const url = grainUrl();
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
      {url
        ? createElement("div", {
            "aria-hidden": true,
            style: {
              position: "absolute",
              inset: 0,
              opacity: 0.3,
              backgroundImage: `url(${url})`,
              backgroundRepeat: "repeat",
              backgroundSize: "128px 128px",
              pointerEvents: "none",
            },
          })
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  fill: { ...StyleSheet.absoluteFill },
});
