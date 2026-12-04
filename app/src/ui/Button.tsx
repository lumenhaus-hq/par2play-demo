import { Children, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { impact } from "../haptics";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, layout, radius } from "./tokens";

type Variant = "primary" | "secondary" | "ghost";

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  const onLime = variant === "primary" && !disabled;
  return (
    <Tap
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        impact();
        onPress();
      }}
      style={[styles.base, styles[variant], disabled && styles.disabled]}
      hoverStyle={hover[variant]}
      pressedStyle={pressed[variant]}
    >
      <View style={styles.row}>
        <Text kind="button" tone={onLime ? "onLime" : disabled ? "muted" : "ink"} align="center">
          {label}
        </Text>
        {icon}
      </View>
    </Tap>
  );
}

export function ButtonRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.buttonRow}>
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
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  primary: { backgroundColor: color.lime },
  secondary: { backgroundColor: color.card, borderWidth: 1.5, borderColor: color.ink },
  ghost: { backgroundColor: "transparent" },
  disabled: { backgroundColor: color.track, borderColor: color.track },
  buttonRow: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  slot: { flex: 1, minWidth: 0 },
});

const hover = StyleSheet.create({
  primary: { backgroundColor: color.limeHover },
  secondary: { backgroundColor: color.cardHover },
  ghost: { backgroundColor: color.ghostHover },
});

const pressed = StyleSheet.create({
  primary: { backgroundColor: color.limePressed },
  secondary: { backgroundColor: color.cardHover },
  ghost: { backgroundColor: color.ghostHover },
});
