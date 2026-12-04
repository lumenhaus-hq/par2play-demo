import { Image, StyleSheet } from "react-native";
import { cutouts } from "../photos";
import { formatPoints } from "../points";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

/** Stylized points pill for the members-app header (top right). */
export function PointsWallet({
  points,
  onPress,
  variant = "lime",
}: {
  points: number;
  onPress?: () => void;
  /** Lime pill, or the dark home pill with a lime rim. */
  variant?: "lime" | "ink";
}) {
  const label = `${formatPoints(points)} pts`;
  const ink = variant === "ink";
  return (
    <Tap
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityLabel={`Points wallet, ${label}`}
      onPress={onPress}
      disabled={!onPress}
      style={[styles.shell, ink && styles.ink]}
      hoverStyle={ink ? styles.inkHover : styles.hover}
    >
      <Image source={cutouts.ball} style={ink ? styles.ballInk : styles.ball} accessibilityLabel="" aria-hidden />
      <Text kind="label" tone={ink ? "ink" : "onLime"}>
        {ink ? formatPoints(points) : label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  shell: {
    minHeight: 48,
    minWidth: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingVertical: space[2],
    paddingLeft: space[2],
    paddingRight: space[3],
    borderRadius: radius.pill,
    backgroundColor: color.lime,
    borderWidth: 2,
    borderColor: color.ink,
  },
  hover: { backgroundColor: color.limeHover },
  ink: { backgroundColor: "#0B1A10", borderColor: color.lime, minHeight: 40, paddingVertical: 4, paddingLeft: 4, paddingRight: 10 },
  inkHover: { backgroundColor: "#122616" },
  ball: { width: 28, height: 28 },
  ballInk: { width: 22, height: 22 },
});
