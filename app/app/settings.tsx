import { useRouter } from "expo-router";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";
import { Button, Screen, Text } from "../src/ui";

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
        <Button
          label="Redo onboarding"
          variant="secondary"
          onPress={() => {
            redo();
            router.replace("/you");
          }}
        />
      }
    >
      <Text kind="body">Signed in as {name}</Text>
      <Text kind="body">{plan}</Text>
    </Screen>
  );
}
