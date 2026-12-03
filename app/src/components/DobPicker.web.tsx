import { createElement } from "react";
import { StyleSheet, View } from "react-native";
import { toISODate } from "../profile";
import { fonts, theme } from "../theme";

type Props = {
  value: string | null;
  today: Date;
  onChange: (iso: string) => void;
};

export function DobPicker({ value, today, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      {createElement("input", {
        type: "date",
        value: value ?? "",
        min: "1920-01-01",
        max: toISODate(today),
        "aria-label": "Date of birth",
        onChange: (event: Event) => {
          const next = (event.target as HTMLInputElement).value;
          if (next) onChange(next);
        },
        style: {
          width: "100%",
          boxSizing: "border-box",
          minHeight: 64,
          borderRadius: 22,
          border: `2px solid ${theme.line}`,
          background: theme.card,
          color: theme.text,
          fontFamily: fonts.medium,
          fontSize: 18,
          padding: "14px 16px",
          colorScheme: "light",
        },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
});
