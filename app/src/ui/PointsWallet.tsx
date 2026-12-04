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
}: {
  points: number;
  onPress?: () => void;
}) {
  const label = `${formatPoints(points)} pts`;
  return (
    <Tap
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityLabel={`Points wallet, ${label}`}
      onPress={onPress}
      disabled={!onPress}
      style={styles.shell}
      hoverStyle={styles.hover}
    >
      <Image source={cutouts.ball} style={styles.ball} accessibilityLabel="" aria-hidden />
      <Text kind="label" tone="onLime">
        {label}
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
  ball: { width: 28, height: 28 },
});
