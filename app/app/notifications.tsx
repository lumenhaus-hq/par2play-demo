import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { QuestionFooter } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { askNotificationPermission } from "../src/notify";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function NotificationsScreen() {
  const router = useRouter();
  const { commit, setNotifications } = useApp();
  const [on, setOn] = useState(false);
  const [pending, setPending] = useState(false);

  async function finish() {
    if (pending) return;
    setPending(true);
    const saved = on ? await askNotificationPermission() : "not-now";
    setNotifications(saved);
    commit("notifications", {});
    router.push("/finding");
  }

  return (
    <Screen
      step="notifications"
      title="Last step"
      subtitle="A note when a bay opens in your window, and a reminder for what you book. Nothing else."
      footer={<QuestionFooter nextLabel="Continue" disabled={pending} onNext={() => void finish()} />}
    >
      <View style={styles.card}>
        <View style={styles.copy}>
          <Text style={styles.cardTitle}>Notifications</Text>
          <Text style={styles.cardBody}>Off until you turn this on. We do not send anything else.</Text>
        </View>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Notifications"
          aria-checked={on}
          accessibilityState={{ checked: on }}
          onPress={() => setOn((value) => !value)}
          style={[styles.switch, on && styles.switchOn]}
        >
          <View style={[styles.knob, on && styles.knobOn]} />
        </Pressable>
      </View>
      {Platform.OS === "web" ? (
        <Text style={styles.note}>This preview saves your choice on this device. A phone will ask the system.</Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.card,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  cardTitle: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 22,
  },
  cardBody: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
  },
  switch: {
    width: 52,
    height: 32,
    borderRadius: 999,
    backgroundColor: theme.track,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  switchOn: {
    backgroundColor: theme.lime,
  },
  knob: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: theme.card,
  },
  knobOn: {
    alignSelf: "flex-end",
    backgroundColor: theme.ink,
  },
  note: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
});
