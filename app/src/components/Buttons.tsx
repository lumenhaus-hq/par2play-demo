import { ArrowLeft, ArrowRight } from "lucide-react-native";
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
  round: {
    width: 56,
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  roundNext: {
    backgroundColor: theme.lime,
  },
  roundBack: {
    backgroundColor: theme.card,
    borderWidth: 1.5,
    borderColor: theme.ink,
  },
  skip: {
    minHeight: 44,
    justifyContent: "center",
    paddingRight: 12,
  },
  skipLabel: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
  dock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});

export function RoundButton({
  label,
  onPress,
  disabled = false,
  direction,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  direction: "back" | "next";
}) {
  const Icon = direction === "back" ? ArrowLeft : ArrowRight;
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
        styles.round,
        direction === "next" ? styles.roundNext : styles.roundBack,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Icon color={disabled || direction === "back" ? theme.ink : theme.onLime} size={22} strokeWidth={2.4} />
    </Pressable>
  );
}

export function QuestionFooter({
  onSkip,
  onNext,
  nextLabel = "Continue",
  disabled = false,
}: {
  onSkip?: () => void;
  onNext: () => void;
  nextLabel?: string;
  disabled?: boolean;
}) {
  return (
    <View style={styles.dock}>
      {onSkip ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Skip" onPress={onSkip} style={styles.skip}>
          <Text style={styles.skipLabel}>Skip</Text>
        </Pressable>
      ) : (
        <View />
      )}
      <RoundButton label={nextLabel} direction="next" disabled={disabled} onPress={onNext} />
    </View>
  );
}
