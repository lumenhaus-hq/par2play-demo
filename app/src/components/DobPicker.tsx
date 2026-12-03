import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { formatLongDate, parseISODate, toISODate } from "../profile";
import { fonts, theme } from "../theme";

type Props = {
  value: string | null;
  today: Date;
  onChange: (iso: string) => void;
};

export function DobPicker({ value, today, onChange }: Props) {
  const initial = value ? parseISODate(value) ?? new Date(2000, 0, 1) : new Date(2000, 0, 1);
  const [open, setOpen] = useState(Platform.OS === "ios");

  useEffect(() => {
    if (Platform.OS === "ios" && !value) onChange(toISODate(initial));
    // Seed the visible iOS spinner once. The date stays local until Continue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.wrap}>
      {Platform.OS === "android" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={value ? `Date of birth, ${formatLongDate(value)}` : "Choose date of birth"}
          onPress={() => setOpen(true)}
          style={styles.androidButton}
        >
          <Text style={styles.androidLabel}>{value ? formatLongDate(value) : "Choose date"}</Text>
        </Pressable>
      ) : null}
      {open ? (
        <DateTimePicker
          value={value ? parseISODate(value) ?? initial : initial}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          maximumDate={today}
          minimumDate={new Date(1920, 0, 1)}
          themeVariant="dark"
          textColor={theme.text}
          onChange={(event, selected) => {
            if (Platform.OS === "android") setOpen(false);
            if (event.type === "dismissed" || !selected) return;
            onChange(toISODate(selected));
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  androidButton: {
    minHeight: 64,
    borderRadius: theme.radius,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  androidLabel: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
});
