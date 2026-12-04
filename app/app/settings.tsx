import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { pointsLedger } from "../src/dashboard";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";
import { Button, ButtonRow, Card, LoyaltyCard, Screen, SectionHeader, Text } from "../src/ui";
import { space } from "../src/ui/tokens";

export default function SettingsScreen() {
  const router = useRouter();
  const { state, redo } = useApp();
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
      <Card>
        <Text kind="caption" tone="muted">
          Signed in as
        </Text>
        <Text kind="heading">{name}</Text>
        <Text kind="caption" tone="muted">
          Plan
        </Text>
        <Text kind="body">{plan}</Text>
      </Card>
      <View style={styles.section}>
        <SectionHeader title="Loyalty card" />
        <LoyaltyCard name={name} plan={plan} points={points} earned={ledger.earned} spent={ledger.spent} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: space[3], gap: space[3] },
});
