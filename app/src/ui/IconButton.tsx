import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";
import { impact } from "../haptics";
import { color, layout } from "./tokens";

export function IconButton({
  label,
  direction,
  onPress,
  disabled = false,
}: {
  label: string;
  direction: "back" | "next";
  onPress: () => void;
  disabled?: boolean;
}) {
  const Icon = direction === "back" ? ArrowLeft : ArrowRight;
  const next = direction === "next";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        impact();
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        next ? styles.next : styles.back,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Icon color={next && !disabled ? color.onLime : color.ink} size={22} strokeWidth={2.4} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: layout.icon,
    height: layout.icon,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  next: { backgroundColor: color.lime },
  back: { backgroundColor: color.card, borderWidth: 1.5, borderColor: color.line },
  disabled: { backgroundColor: color.track },
  pressed: { opacity: 0.88 },
});
