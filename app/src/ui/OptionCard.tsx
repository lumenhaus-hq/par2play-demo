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
import { color, layout, radius } from "./tokens";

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
  icon,
  selected,
  role,
  disabled = false,
  onPress,
}: {
  label: string;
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
      disabled={disabled}
      onPress={() => {
        selection();
        onPress();
      }}
      style={({ pressed }) => [styles.card, selected ? styles.on : styles.off, pressed && !disabled && styles.pressed]}
    >
      {Icon ? <Icon color={color.ink} size={20} strokeWidth={2.2} /> : null}
      <View style={styles.label}>
        <Text kind="label">{label}</Text>
      </View>
      <View style={[styles.mark, selected && styles.markOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: layout.control,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  off: { backgroundColor: color.card, borderColor: color.line },
  on: { backgroundColor: color.selected, borderColor: color.ink },
  pressed: { opacity: 0.92 },
  label: { flex: 1, minWidth: 0 },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: color.line,
  },
  markOn: { borderColor: color.ink, backgroundColor: color.lime },
});
