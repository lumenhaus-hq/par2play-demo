import { LinearGradient } from "expo-linear-gradient";
import { createElement } from "react";
import { StyleSheet, View } from "react-native";
import { color } from "./tokens";

const DARK = ["#05080C", "#0A1F3D", "#0D1A10"] as const;
const grainModule = require("../../assets/grain.png") as string | { default?: string; uri?: string };

function grainUrl(): string {
  if (typeof grainModule === "string") return grainModule;
  return grainModule.default ?? grainModule.uri ?? "";
}

export function GrainBackdrop({ canvas = "paper" }: { canvas?: "paper" | "ink" }) {
  const deep = canvas === "ink";
  const url = grainUrl();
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
      {url
        ? createElement("div", {
            "aria-hidden": true,
            style: {
              position: "absolute",
              inset: 0,
              opacity: 0.24,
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
