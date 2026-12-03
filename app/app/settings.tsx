import { useRouter } from "expo-router";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";
import { Button, ButtonRow, Card, Screen, Text } from "../src/ui";

export default function SettingsScreen() {
  const router = useRouter();
  const { state, redo } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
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
    </Screen>
  );
}
