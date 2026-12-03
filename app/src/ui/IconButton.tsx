import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { StyleSheet } from "react-native";
import { impact } from "../haptics";
import { Tap } from "./Tap";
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
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        impact();
        onPress();
      }}
      style={[styles.base, next ? styles.next : styles.back, disabled && styles.disabled]}
      hoverStyle={next ? styles.nextHover : styles.backHover}
    >
      <Icon color={next && !disabled ? color.onLime : color.ink} size={22} strokeWidth={2.4} />
    </Tap>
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
  nextHover: { backgroundColor: color.limeHover },
  back: { backgroundColor: color.card, borderWidth: 1.5, borderColor: color.line },
  backHover: { backgroundColor: color.cardHover, borderColor: color.muted },
  disabled: { backgroundColor: color.track },
});
