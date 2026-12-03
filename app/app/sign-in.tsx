import { useRouter } from "expo-router";
import { useState } from "react";
import { validateContact, type Channel } from "../src/auth";
import { useApp } from "../src/state";
import { Button, OptionCard, Screen, Text, TextField } from "../src/ui";

export default function SignInScreen() {
  const router = useRouter();
  const { setContact } = useApp();
  const [channel, setChannel] = useState<Channel>("email");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen
      requireMember={false}
      hideBack
      title="Welcome, member."
      subtitle="Email or phone. We'll send a code."
      footer={
        <Button
          label="Send code"
          onPress={() => {
            const problem = validateContact(channel, value);
            if (problem) {
              setError(problem);
              return;
            }
            setContact(channel, value.trim());
            router.push("/code");
          }}
        />
      }
    >
      <OptionCard label="Email" role="radio" selected={channel === "email"} onPress={() => setChannel("email")} />
      <OptionCard label="Phone" role="radio" selected={channel === "phone"} onPress={() => setChannel("phone")} />
      <TextField
        label={channel === "email" ? "Email" : "Phone"}
        value={value}
        onChangeText={(next) => {
          setValue(next);
          setError(null);
        }}
        keyboardType={channel === "email" ? "email-address" : "phone-pad"}
        inputMode={channel === "email" ? "email" : "tel"}
        autoComplete={channel === "email" ? "email" : "tel"}
        textContentType={channel === "email" ? "emailAddress" : "telephoneNumber"}
        autoCapitalize="none"
      />
      {error ? (
        <Text kind="body" tone="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}
