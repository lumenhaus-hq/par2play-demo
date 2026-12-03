import { StyleSheet, TextInput } from "react-native";
import { Text } from "./Text";
import { color, font, layout, radius } from "./tokens";

export function TextField({
  label,
  value,
  onChangeText,
  editable = true,
  keyboardType = "default",
  inputMode,
  autoComplete,
  textContentType,
  autoCapitalize = "sentences",
}: {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  editable?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
  inputMode?: "text" | "email" | "tel" | "numeric";
  autoComplete?: "email" | "tel" | "off";
  textContentType?: "emailAddress" | "telephoneNumber" | "none";
  autoCapitalize?: "none" | "sentences" | "words";
}) {
  return (
    <>
      <Text kind="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType={keyboardType}
        inputMode={inputMode}
        autoComplete={autoComplete}
        textContentType={textContentType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        placeholderTextColor={color.muted}
        style={[styles.input, !editable && styles.locked]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: layout.control,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: color.line,
    backgroundColor: color.card,
    color: color.ink,
    fontFamily: font.medium,
    fontSize: 18,
    paddingHorizontal: 16,
  },
  locked: { backgroundColor: color.track },
});
