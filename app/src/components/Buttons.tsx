import { Children, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { impact } from "../haptics";
import { fonts, theme } from "../theme";

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
};

export function ButtonRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.row}>
      {Children.map(children, (child, index) => (
        <View key={index} style={styles.slot}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled = false, testID }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={testID}
      onPress={() => {
        impact();
        onPress();
      }}
      style={({ pressed }) => [styles.base, styles.primary, disabled && styles.disabled, pressed && !disabled && styles.pressed]}
    >
      <Text style={[styles.label, styles.primaryLabel, disabled && styles.disabledLabel]}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, disabled = false, testID }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={testID}
      onPress={() => {
        impact();
        onPress();
      }}
      style={({ pressed }) => [styles.base, styles.secondary, disabled && styles.disabled, pressed && !disabled && styles.pressed]}
    >
      <Text style={[styles.label, styles.secondaryLabel, disabled && styles.disabledLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 10,
  },
  slot: {
    flex: 1,
    minWidth: 0,
  },
  base: {
    width: "100%",
    minHeight: 52,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: {
    backgroundColor: theme.lime,
  },
  secondary: {
    backgroundColor: theme.secondaryBg,
    borderWidth: 2,
    borderColor: theme.line,
  },
  disabled: {
    backgroundColor: theme.disabledBg,
    borderWidth: 2,
    borderColor: theme.line,
  },
  pressed: {
    opacity: 0.86,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: "center",
  },
  primaryLabel: {
    color: theme.onLime,
  },
  secondaryLabel: {
    color: theme.text,
  },
  disabledLabel: {
    color: theme.text,
  },
});
