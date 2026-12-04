import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { pointsLedger } from "../src/dashboard";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";
import { Button, ButtonRow, LoyaltyCard, PaperCard, Screen, SectionHeader } from "../src/ui";
import { HeroAvatar } from "../src/ui/HeroAvatar";
import { space } from "../src/ui/tokens";

/** Membership bills monthly, so the renewal is one month from today. */
function renewalOn(today: Date): string {
  const next = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  return next.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Taken from the plan lines: a daily bay hour, or the junior lesson cadence. */
function sessionsFor(plan: string): string {
  const name = plan.toLowerCase();
  if (name.includes("twice")) return "2 lessons a week";
  if (name.includes("junior")) return "1 lesson a week";
  return "1 hour a day";
}

export default function SettingsScreen() {
  const router = useRouter();
  const { state, today, redo } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const ledger = pointsLedger(state.booking);
  return (
    <Screen
      title="Settings"
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
      footer={
        <ButtonRow>
          <Button label="Change plan" variant="secondary" onPress={() => router.push("/plans")} />
          <Button
            label="Retake questions"
            variant="secondary"
            onPress={() => {
              redo();
              router.replace("/skill");
            }}
          />
        </ButtonRow>
      }
    >
      <View style={styles.identity}>
        <HeroAvatar look={state.profile.look ?? "her"} skin={state.profile.skin} gear={[]} size={72} float={false} />
        <PaperCard
          compact
          title={name}
          style={styles.who}
          items={[
            { icon: "star", text: plan },
            { icon: "calendar", text: `Renews ${renewalOn(today)}` },
            { icon: "time", text: sessionsFor(plan) },
          ]}
        />
      </View>
      <View style={styles.section}>
        <SectionHeader title="Loyalty card" />
        <LoyaltyCard name={name} plan={plan} points={points} earned={ledger.earned} spent={ledger.spent} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: space[3] },
  who: { flex: 1 },
  section: { marginTop: space[3], gap: space[3] },
});
