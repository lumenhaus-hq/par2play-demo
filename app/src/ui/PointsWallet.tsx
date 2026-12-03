import { Pressable, StyleSheet, View } from "react-native";
import { formatPoints } from "../points";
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
    <Pressable
      accessibilityRole={onPress ? "button" : "text"}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.shell, pressed && onPress ? styles.pressed : null]}
    >
      <View style={styles.gem} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.gemCore} />
      </View>
      <Text kind="label" tone="onLime">
        {label}
      </Text>
    </Pressable>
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
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  gem: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: color.onLime,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "12deg" }],
  },
  gemCore: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: color.lime,
    transform: [{ rotate: "45deg" }],
  },
});
