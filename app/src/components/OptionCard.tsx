import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Option } from "../copy";
import { selection } from "../haptics";
import { fonts, theme } from "../theme";

type Props<T extends string> = {
  option: Option<T>;
  selected: boolean;
  role: "radio" | "checkbox";
  disabled?: boolean;
  onPress: () => void;
};

export function OptionCard<T extends string>({ option, selected, role, disabled = false, onPress }: Props<T>) {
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
      style={({ pressed }) => [
        styles.card,
        selected ? styles.selected : styles.idle,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {option.icon ? (
        <Ionicons name={option.icon} size={22} color={theme.text} importantForAccessibility="no" />
      ) : null}
      <Text style={styles.label}>{option.label}</Text>
      {selected ? (
        <Ionicons name="checkmark" size={20} color={theme.text} importantForAccessibility="no" />
      ) : (
        <View style={styles.checkSpace} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    borderRadius: theme.radius,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 14,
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
    borderColor: theme.text,
  },
  pressed: {
    backgroundColor: theme.cardRaised,
  },
  label: {
    flex: 1,
    minWidth: 0,
    color: theme.text,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 22,
  },
  checkSpace: {
    width: 20,
  },
});
