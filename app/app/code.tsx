import { useRouter } from "expo-router";
import { useState } from "react";
import { validateCode } from "../src/auth";
import { CODE_HINT } from "../src/copy";
import { useApp } from "../src/state";
import { Button, OtpInput, Screen, Text } from "../src/ui";

export default function CodeScreen() {
  const router = useRouter();
  const { state, confirmMember } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen
      requireMember={false}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/sign-in"))}
      title="Enter your code"
      subtitle={state.contact ? `Sent to ${state.contact}` : "Sent just now."}
      footer={
        <Button
          label="Verify"
          disabled={code.length !== 6}
          onPress={() => {
            const problem = validateCode(code);
            if (problem) {
              setError(problem);
              return;
            }
            confirmMember();
            router.push("/skill");
          }}
        />
      }
    >
      <OtpInput
        value={code}
        onChange={(next) => {
          setCode(next);
          setError(null);
        }}
      />
      <Text kind="body" tone="muted">
        {CODE_HINT}
      </Text>
      {error ? (
        <Text kind="body" tone="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}
