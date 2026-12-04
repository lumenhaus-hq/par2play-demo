import { useRouter } from "expo-router";
import { CalendarDays, Clock, Sparkles, type LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { pointsLedger } from "../src/dashboard";
import { journeyFor } from "../src/journey";
import { MOCK_MEMBER } from "../src/member";
import { DEFAULT_LOOK } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, LoyaltyCard, Screen, SectionHeader } from "../src/ui";
import { HeroAvatar } from "../src/ui/HeroAvatar";
import { Text } from "../src/ui/Text";
import { color, radius, space } from "../src/ui/tokens";

/** Membership bills monthly, so the renewal is one month from today. */
function renewalOn(today: Date): string {
  const next = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  return next.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Renewal and the daily hour belong to Unlimited practice.
 * Other monthly plans keep their own cadence. Pay as you go only names itself.
 */
function accountFacts(plan: string, today: Date): { icon: LucideIcon; text: string }[] {
  const name = plan.toLowerCase();
  if (name.includes("unlimited")) {
    return [
      { icon: Sparkles, text: plan },
      { icon: CalendarDays, text: `Renews ${renewalOn(today)}` },
      { icon: Clock, text: "1 hour a day" },
    ];
  }
  if (name.includes("twice")) {
    return [
      { icon: Sparkles, text: plan },
      { icon: CalendarDays, text: `Renews ${renewalOn(today)}` },
      { icon: Clock, text: "2 lessons a week" },
    ];
  }
  if (name.includes("junior")) {
    return [
      { icon: Sparkles, text: plan },
      { icon: CalendarDays, text: `Renews ${renewalOn(today)}` },
      { icon: Clock, text: "1 lesson a week" },
    ];
  }
  return [{ icon: Sparkles, text: plan }];
}

function AccountRow({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <View style={styles.row}>
      <Icon color={color.lime} size={16} strokeWidth={2.4} />
      <Text kind="label" style={styles.rowText}>
        {text}
      </Text>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { state, today, redo } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const ledger = pointsLedger(state.booking);
  const journey = journeyFor(name, state.profile, state.attended);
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
      <View style={styles.account}>
        <HeroAvatar
          look={state.profile.look ?? DEFAULT_LOOK}
          skin={state.profile.skin}
          gear={journey.gear}
          legend={journey.legend}
          size={64}
          float={false}
        />
        <View style={styles.accountBody}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            {name}
          </Text>
          {accountFacts(plan, today).map((fact) => (
            <AccountRow key={fact.text} icon={fact.icon} text={fact.text} />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <SectionHeader title="Loyalty card" />
        <LoyaltyCard name={name} plan={plan} points={points} earned={ledger.earned} spent={ledger.spent} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  account: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[4],
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.card,
    padding: space[4],
  },
  accountBody: { flex: 1, gap: space[2] },
  row: { flexDirection: "row", alignItems: "center", gap: space[2] },
  rowText: { flex: 1 },
  section: { marginTop: space[3], gap: space[3] },
});
