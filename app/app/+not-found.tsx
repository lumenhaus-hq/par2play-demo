import { useRouter } from "expo-router";
import { Button, Screen } from "../src/ui";

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen
      requireMember={false}
      hideBack
      title="That screen is missing"
      footer={<Button label="Back to start" onPress={() => router.replace("/")} />}
    />
  );
}
