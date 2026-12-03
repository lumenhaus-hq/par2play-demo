import { useRouter } from "expo-router";
import { useState } from "react";
import { COMPANY_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import type { Company } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Screen } from "../src/ui";

export default function SocialScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [draft, setDraft] = useState<Company | null>(state.profile.company);

  function go(profile = state.profile) {
    const next = nextStep("social", profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="social"
      title="Social or solo?"
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("social");
              go(clearedProfile(state.profile, "social"));
            }}
          />
          <Button
            label="Continue"
            disabled={draft === null}
            onPress={() => {
              if (!draft) return;
              commit("social", { company: draft });
              go({ ...state.profile, company: draft });
            }}
          />
        </ButtonRow>
      }
    >
      {COMPANY_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          label={option.label}
          detail={option.detail}
          icon={option.icon}
          role="radio"
          selected={draft === option.id}
          onPress={() => setDraft(option.id)}
        />
      ))}
    </Screen>
  );
}
