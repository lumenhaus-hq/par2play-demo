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
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { IconKey, Option } from "../copy";
import { selection } from "../haptics";
import { fonts, theme } from "../theme";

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

type Props<T extends string> = {
  option: Option<T>;
  selected: boolean;
  role: "radio" | "checkbox";
  disabled?: boolean;
  onPress: () => void;
};

export function OptionCard<T extends string>({ option, selected, role, disabled = false, onPress }: Props<T>) {
  const Icon = option.icon ? ICONS[option.icon] : null;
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
      style={({ pressed }) => [styles.card, selected ? styles.selected : styles.idle, pressed && !disabled && styles.pressed]}
    >
      {Icon ? (
        <View style={styles.icon}>
          <Icon color={theme.ink} size={20} strokeWidth={2.2} />
        </View>
      ) : null}
      <Text style={styles.label}>{option.label}</Text>
      <View style={[styles.mark, selected && styles.markOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 60,
    borderRadius: 999,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  idle: {
    backgroundColor: theme.card,
    borderColor: theme.line,
  },
  selected: {
    backgroundColor: theme.cardRaised,
    borderColor: theme.ink,
  },
  pressed: {
    backgroundColor: "#F7F4EA",
  },
  icon: {
    width: 28,
    alignItems: "center",
  },
  label: {
    flex: 1,
    minWidth: 0,
    color: theme.text,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 22,
  },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: theme.line,
  },
  markOn: {
    borderColor: theme.ink,
    backgroundColor: theme.lime,
  },
});
