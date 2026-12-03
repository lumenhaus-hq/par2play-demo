import {
  Activity,
  Briefcase,
  Check,
  Crosshair,
  Flag,
  Gauge,
  Smile,
  Target,
  Trophy,
  User,
  Users,
  UsersRound,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import type { IconKey } from "../copy";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { enterEase } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, layout, radius, space } from "./tokens";

const ICONS: Record<IconKey, LucideIcon> = {
  users: Users,
  flag: Flag,
  zap: Zap,
  smile: Smile,
  crosshair: Crosshair,
  target: Target,
  activity: Activity,
  gauge: Gauge,
  trophy: Trophy,
  user: User,
  "users-round": UsersRound,
  briefcase: Briefcase,
};

export function OptionCard({
  label,
  detail,
  icon,
  art,
  selected,
  role,
  disabled = false,
  onPress,
}: {
  label: string;
  detail?: string;
  icon?: IconKey;
  /** Replaces the icon tile, e.g. a skill-level meter. */
  art?: ReactNode;
  selected: boolean;
  role: "radio" | "checkbox";
  disabled?: boolean;
  onPress: () => void;
}) {
  const Icon = icon ? ICONS[icon] : null;
  return (
    <Tap
      accessibilityRole={role}
      aria-checked={selected}
      accessibilityState={role === "checkbox" ? { checked: selected, disabled } : { selected, disabled }}
      accessibilityLabel={detail ? `${label}. ${detail}` : label}
      disabled={disabled}
      onPress={() => {
        selection();
        onPress();
      }}
      style={[styles.card, selected ? styles.on : styles.off, disabled && styles.disabled]}
      hoverStyle={selected ? null : styles.hover}
    >
      {art ? (
        <View style={styles.art}>{art}</View>
      ) : Icon ? (
        <View style={[styles.icon, selected && styles.iconOn]}>
          <Icon color={selected ? color.onLime : color.ink} size={20} strokeWidth={2.2} />
        </View>
      ) : null}
      <View style={styles.copy}>
        <Text kind="label">{label}</Text>
        {detail ? (
          <Text kind="caption" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
      <Mark on={selected} square={role === "checkbox"} />
    </Tap>
  );
}

function Mark({ on, square }: { on: boolean; square: boolean }) {
  const reduce = usePrefersReducedMotion();
  const progress = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(on ? 1 : 0, { duration: reduce ? 0 : 180, easing: enterEase });
  }, [on, progress, reduce]);

  const tick = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.6 + progress.value * 0.4 }],
  }));

  return (
    <View style={[styles.mark, square && styles.markSquare, on && styles.markOn]}>
      <Animated.View style={tick}>
        <Check color={color.onLime} size={14} strokeWidth={3.2} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: layout.control + 8,
    borderRadius: radius.card,
    borderWidth: 1.5,
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
  },
  off: { backgroundColor: color.card, borderColor: color.line },
  on: { backgroundColor: color.selected, borderColor: color.lime },
  hover: { borderColor: color.muted, backgroundColor: color.cardHover },
  disabled: { opacity: 0.55 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.track,
  },
  iconOn: { backgroundColor: color.lime },
  art: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  mark: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: color.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  markSquare: { borderRadius: 7 },
  markOn: { borderColor: color.lime, backgroundColor: color.lime },
});
