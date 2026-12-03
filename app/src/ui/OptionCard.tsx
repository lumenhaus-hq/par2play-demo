import {
  Activity,
  Briefcase,
  Calendar,
  Crosshair,
  Flag,
  Footprints,
  Gauge,
  Moon,
  Pin,
  Repeat,
  Shuffle,
  Smile,
  Sprout,
  Sunrise,
  Target,
  Trophy,
  User,
  Users,
  UsersRound,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import type { IconKey } from "../copy";
import { selection } from "../haptics";
import { Text } from "./Text";
import { color, layout, radius, space } from "./tokens";

const ICONS: Record<IconKey, LucideIcon> = {
  users: Users,
  flag: Flag,
  zap: Zap,
  smile: Smile,
  sprout: Sprout,
  footprints: Footprints,
  repeat: Repeat,
  crosshair: Crosshair,
  target: Target,
  activity: Activity,
  gauge: Gauge,
  trophy: Trophy,
  user: User,
  "users-round": UsersRound,
  briefcase: Briefcase,
  sunrise: Sunrise,
  moon: Moon,
  calendar: Calendar,
  shuffle: Shuffle,
  pin: Pin,
};

export function OptionCard({
  label,
  detail,
  icon,
  selected,
  role,
  disabled = false,
  onPress,
}: {
  label: string;
  detail?: string;
  icon?: IconKey;
  selected: boolean;
  role: "radio" | "checkbox";
  disabled?: boolean;
  onPress: () => void;
}) {
  const Icon = icon ? ICONS[icon] : null;
  return (
    <Pressable
      accessibilityRole={role}
      aria-checked={selected}
      accessibilityState={role === "checkbox" ? { checked: selected, disabled } : { selected, disabled }}
      accessibilityLabel={detail ? `${label}. ${detail}` : label}
      disabled={disabled}
      onPress={() => {
        selection();
        onPress();
      }}
      style={({ pressed }) => [styles.card, selected ? styles.on : styles.off, pressed && !disabled && styles.pressed]}
    >
      {Icon ? (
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
      <View style={[styles.mark, selected && styles.markOn]} />
    </Pressable>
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
  pressed: { opacity: 0.92 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.track,
  },
  iconOn: { backgroundColor: color.lime },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  mark: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: color.line,
  },
  markOn: { borderColor: color.lime, backgroundColor: color.lime },
});
