import { useRouter } from "expo-router";
import { useState } from "react";
import { DobPicker } from "../src/components/DobPicker";
import { hrefFor, nextStep } from "../src/flow";
import { MOCK_MEMBER } from "../src/member";
import { isFutureDate, parseISODate } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, Screen, Text, TextField } from "../src/ui";

export default function YouScreen() {
  const router = useRouter();
  const { state, today, commit, skip } = useApp();
  const [draft, setDraft] = useState<string | null>(state.profile.birthDate);
  const [error, setError] = useState<string | null>(null);
  const name = state.member?.name ?? MOCK_MEMBER.name;

  function go(profile = state.profile) {
    const next = nextStep("you", profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="you"
      title="Name and date of birth"
      subtitle="We already have your name."
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("you");
              go({ ...state.profile, birthDate: null });
            }}
          />
          <Button
            label="Continue"
            disabled={!draft}
            onPress={() => {
              if (!draft || !parseISODate(draft) || isFutureDate(draft, today)) {
                setError("Choose a date that has already happened.");
                return;
              }
              commit("you", { birthDate: draft });
              go({ ...state.profile, birthDate: draft });
            }}
          />
        </ButtonRow>
      }
    >
      <TextField label="Name" value={name} editable={false} />
      <Text kind="label">Date of birth</Text>
      <DobPicker
        value={draft}
        today={today}
        onChange={(iso) => {
          setDraft(iso);
          setError(null);
        }}
      />
      {error ? (
        <Text kind="body" tone="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}
