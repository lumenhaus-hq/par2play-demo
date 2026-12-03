import { useRouter } from "expo-router";
import { ButtonRow, PrimaryButton, SecondaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { hrefFor, nextStep } from "../src/flow";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";

export default function HelloScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;

  function forward(mode: "commit" | "skip") {
    if (mode === "skip") skip("hello");
    else commit("hello", {});
    const next = nextStep("hello", state.profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="hello"
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/code");
      }}
      title={`Hello, ${name}`}
      subtitle={`${plan}. This plan is already on your account.`}
      footer={
        <ButtonRow>
          <SecondaryButton label="Skip" onPress={() => forward("skip")} />
          <PrimaryButton label="Let's set you up" onPress={() => forward("commit")} />
        </ButtonRow>
      }
    />
  );
}
