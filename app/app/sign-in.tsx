import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { validateContact, type Channel } from "../src/auth";
import { PrimaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { selection } from "../src/haptics";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function SignInScreen() {
  const router = useRouter();
  const { setContact } = useApp();
  const [channel, setChannel] = useState<Channel>("email");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function choose(next: Channel) {
    selection();
    setChannel(next);
    setError(null);
  }

  return (
    <Screen
      requireMember={false}
      hideBack
      title="Welcome, member."
      subtitle="Email or phone. We'll send a code."
      testID="screen-sign-in"
      footer={
        <PrimaryButton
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
      <View accessibilityRole="radiogroup" style={styles.channels}>
        <ChannelButton label="Email" selected={channel === "email"} onPress={() => choose("email")} />
        <ChannelButton label="Phone" selected={channel === "phone"} onPress={() => choose("phone")} />
      </View>
      <Text style={styles.label}>{channel === "email" ? "Email" : "Phone"}</Text>
      <TextInput
        accessibilityLabel={channel === "email" ? "Email" : "Phone"}
        value={value}
        onChangeText={(next) => {
          setValue(next);
          setError(null);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={channel === "email" ? "email" : "tel"}
        keyboardType={channel === "email" ? "email-address" : "phone-pad"}
        inputMode={channel === "email" ? "email" : "tel"}
        textContentType={channel === "email" ? "emailAddress" : "telephoneNumber"}
        enterKeyHint="send"
        style={styles.input}
      />
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}

function ChannelButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.channel, selected ? styles.channelOn : styles.channelOff]}
    >
      <Text style={styles.channelLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  channels: {
    flexDirection: "row",
    gap: 10,
  },
  channel: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  channelLabel: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
  channelOn: {
    backgroundColor: theme.cardRaised,
    borderColor: theme.text,
  },
  channelOff: {
    backgroundColor: theme.card,
    borderColor: theme.line,
  },
  label: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
    marginTop: 8,
  },
  input: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.card,
    color: theme.text,
    fontFamily: fonts.medium,
    fontSize: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  error: {
    color: theme.danger,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 22,
  },
});
