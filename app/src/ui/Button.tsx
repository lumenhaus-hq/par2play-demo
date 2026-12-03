import { Children, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { impact } from "../haptics";
import { Text } from "./Text";
import { color, layout, radius } from "./tokens";

type Variant = "primary" | "secondary" | "ghost" | "ink";

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
}) {
  const onDark = variant === "ink" && !disabled;
  const onLime = variant === "primary" && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        impact();
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        variant === "ghost" && styles.ghost,
        variant === "ink" && styles.ink,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text kind="label" tone={onDark ? "onSheet" : onLime ? "onLime" : "ink"} align="center">
        {label}
      </Text>
    </Pressable>
  );
}

export function ButtonRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.row}>
      {Children.map(children, (child, index) => (
        <View key={index} style={styles.slot}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
    height: layout.control,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: color.lime },
  secondary: { backgroundColor: color.card, borderWidth: 1.5, borderColor: color.ink },
  ink: { backgroundColor: color.ink },
  ghost: { backgroundColor: "transparent" },
  disabled: { backgroundColor: color.track, borderColor: color.track },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  row: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  slot: { flex: 1, minWidth: 0 },
});
