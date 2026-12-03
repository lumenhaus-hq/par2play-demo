import { useRouter } from "expo-router";
import { useState } from "react";
import { validateContact, type Channel } from "../src/auth";
import { offerLabel, type Offer } from "../src/catalog";
import { useApp } from "../src/state";
import { Button, Screen, Tabs, Text, TextField } from "../src/ui";

const CHANNELS = [
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone" },
] as const;

function titleFor(offer: Offer | null): string {
  if (offer === null) return "Sign in";
  if (offer === "members-day") return "Claim your free hour";
  return `Join ${offerLabel(offer)}`;
}

export default function SignInScreen() {
  const router = useRouter();
  const { state, setContact } = useApp();
  const [channel, setChannel] = useState<Channel>("email");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen
      requireMember={false}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
      title={titleFor(state.offer)}
      subtitle="Use your email or phone. We'll send a 6-digit code."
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
      <Tabs
        value={channel}
        options={CHANNELS}
        onChange={(next) => {
          setChannel(next);
          setValue("");
          setError(null);
        }}
      />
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
