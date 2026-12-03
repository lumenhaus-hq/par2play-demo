import { useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { ButtonRow, PrimaryButton, SecondaryButton } from "../src/components/Buttons";
import { DobPicker } from "../src/components/DobPicker";
import { Screen } from "../src/components/Screen";
import { GUARDIAN_LINE } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { isFutureDate, isUnder18, parseISODate } from "../src/profile";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function DobScreen() {
  const router = useRouter();
  const { state, today, commit, skip } = useApp();
  const [draft, setDraft] = useState<string | null>(state.profile.birthDate);
  const [error, setError] = useState<string | null>(null);
  const junior = draft !== null && !isFutureDate(draft, today) && isUnder18(draft, today);

  function go(profile = state.profile) {
    const next = nextStep("dob", profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="dob"
      title="Date of birth"
      subtitle={junior ? GUARDIAN_LINE : undefined}
      footer={
        <ButtonRow>
          <SecondaryButton
            label="Skip"
            onPress={() => {
              skip("dob");
              go(clearedProfile(state.profile, "dob"));
            }}
          />
          <PrimaryButton
            label="Continue"
            disabled={!draft}
            onPress={() => {
              if (!draft || !parseISODate(draft) || isFutureDate(draft, today)) {
                setError("Choose a date that has already happened.");
                return;
              }
              commit("dob", { birthDate: draft });
              go({ ...state.profile, birthDate: draft });
            }}
          />
        </ButtonRow>
      }
    >
      <DobPicker
        value={draft}
        today={today}
        onChange={(iso) => {
          setDraft(iso);
          setError(null);
        }}
      />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: theme.danger, fontFamily: fonts.medium, fontSize: 16, lineHeight: 22 }}>
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}
