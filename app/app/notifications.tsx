import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, StyleSheet, Text } from "react-native";
import { ButtonRow, PrimaryButton, SecondaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { hrefFor, nextStep } from "../src/flow";
import { askNotificationPermission } from "../src/notify";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function NotificationsScreen() {
  const router = useRouter();
  const { state, commit, setNotifications } = useApp();
  const [pending, setPending] = useState(false);

  async function choose(choice: "allow" | "not-now") {
    if (pending) return;
    setPending(true);
    const saved = choice === "allow" ? await askNotificationPermission() : "not-now";
    setNotifications(saved);
    commit("notifications", {});
    const next = nextStep("notifications", state.profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="notifications"
      title="Notifications"
      subtitle="A reminder for what you book, and a note when a bay is open in your window. Nothing else."
      footer={
        <ButtonRow>
          <SecondaryButton label="Not now" disabled={pending} onPress={() => void choose("not-now")} />
          <PrimaryButton label="Allow" disabled={pending} onPress={() => void choose("allow")} />
        </ButtonRow>
      }
    >
      {Platform.OS === "web" ? (
        <Text style={styles.note}>This preview saves your choice on this device. A phone will ask the system.</Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
});
