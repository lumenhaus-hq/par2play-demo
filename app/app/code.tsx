import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { validateCode } from "../src/auth";
import { QuestionFooter } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { CODE_HINT } from "../src/copy";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function CodeScreen() {
  const router = useRouter();
  const { state, confirmMember } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const digits = code.padEnd(6, " ").slice(0, 6).split("");

  return (
    <Screen
      requireMember={false}
      bar={{ now: 2, max: 8 }}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/sign-in");
      }}
      title="What's the code?"
      subtitle={state.contact ? `Sent to ${state.contact}` : "Sent just now."}
      footer={
        <QuestionFooter
          nextLabel="Confirm"
          disabled={code.length !== 6}
          onNext={() => {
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
      <View style={styles.boxes}>
        {digits.map((digit, index) => (
          <View key={index} style={styles.box}>
            <Text style={styles.digit}>{digit.trim()}</Text>
          </View>
        ))}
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
      </View>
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
  boxes: {
    flexDirection: "row",
    gap: 8,
    position: "relative",
  },
  box: {
    flex: 1,
    minWidth: 0,
    aspectRatio: 0.8,
    maxHeight: 64,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.card,
    alignItems: "center",
    justifyContent: "center",
  },
  digit: {
    color: theme.text,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 28,
  },
  input: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.02,
    color: theme.text,
    fontSize: 24,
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
