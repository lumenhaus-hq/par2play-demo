import { useRouter } from "expo-router";
import { PrimaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen
      requireMember={false}
      hideBack
      title="That screen is missing"
      footer={<PrimaryButton label="Back to start" onPress={() => router.replace("/")} />}
    />
  );
}
