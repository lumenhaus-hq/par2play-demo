import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import { validateCode } from "../src/auth";
import { PrimaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { CODE_HINT } from "../src/copy";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function CodeScreen() {
  const router = useRouter();
  const { state, confirmMember } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen
      requireMember={false}
      hideBack={false}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/sign-in");
      }}
      title="Enter the code"
      subtitle={state.contact ? `Sent to ${state.contact}` : "Sent just now."}
      footer={
        <PrimaryButton
          label="Confirm"
          onPress={() => {
            const problem = validateCode(code);
            if (problem) {
              setError(problem);
              return;
            }
            confirmMember();
            router.push("/hello");
          }}
        />
      }
    >
      <Text style={styles.label}>6-digit code</Text>
      <TextInput
        accessibilityLabel="Code"
        value={code}
        onChangeText={(next) => {
          setCode(next.replace(/\D/g, "").slice(0, 6));
          setError(null);
        }}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={6}
        autoFocus
        style={styles.input}
      />
      <Text style={styles.hint}>{CODE_HINT}</Text>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
  input: {
    minHeight: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.card,
    color: theme.text,
    fontFamily: fonts.bold,
    fontSize: 28,
    letterSpacing: 8,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  hint: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
  },
  error: {
    color: theme.danger,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 22,
  },
});
