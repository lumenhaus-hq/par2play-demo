import { StyleSheet, TextInput, View } from "react-native";
import { Text } from "./Text";
import { color, font, radius } from "./tokens";

export function OtpInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const digits = value.padEnd(6, " ").slice(0, 6).split("");
  return (
    <View style={styles.row}>
      {digits.map((digit, index) => (
        <View key={index} style={styles.box}>
          <Text kind="heading" align="center">
            {digit.trim()}
          </Text>
        </View>
      ))}
      <TextInput
        accessibilityLabel="Code"
        value={value}
        onChangeText={(next) => onChange(next.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={6}
        autoFocus
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, position: "relative" },
  box: {
    flex: 1,
    minWidth: 0,
    height: 64,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: color.line,
    backgroundColor: color.card,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    color: "transparent",
    fontFamily: font.display,
    fontSize: 24,
  },
});
