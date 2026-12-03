import { useRouter } from "expo-router";
import { useState } from "react";
import { EXPERIENCE_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { clampHandicap, type Experience, type Handicap } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Screen, TextField } from "../src/ui";

export default function ExperienceScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [draft, setDraft] = useState<Experience | null>(state.profile.experience);
  const [unknown, setUnknown] = useState(state.profile.handicap === "unknown");
  const [digits, setDigits] = useState(typeof state.profile.handicap === "number" ? String(state.profile.handicap) : "");

  function go(profile = state.profile) {
    const next = nextStep("experience", profile);
    if (next) router.push(hrefFor(next));
  }

  const number = digits === "" ? null : clampHandicap(Number(digits));
  const handicapReady = draft !== "regular" || unknown || number !== null;

  return (
    <Screen
      step="experience"
      title="Experience with golf"
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("experience");
              go(clearedProfile(state.profile, "experience"));
            }}
          />
          <Button
            label="Continue"
            disabled={draft === null || !handicapReady}
            onPress={() => {
              if (!draft) return;
              const handicap: Handicap | null = draft !== "regular" ? null : unknown ? "unknown" : number;
              commit("experience", { experience: draft, handicap });
              go({ ...state.profile, experience: draft, handicap });
            }}
          />
        </ButtonRow>
      }
    >
      {EXPERIENCE_OPTIONS.map((option) => (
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
      {draft === "regular" ? (
        <>
          <TextField
            label="Handicap index"
            value={unknown ? "" : digits}
            editable={!unknown}
            keyboardType="number-pad"
            inputMode="numeric"
            onChangeText={(next) => {
              setUnknown(false);
              setDigits(next.replace(/\D/g, "").slice(0, 2));
            }}
          />
          <OptionCard
            label="I don't know it yet"
            detail="We'll start with a swing evaluation"
            role="radio"
            selected={unknown}
            onPress={() => setUnknown((value) => !value)}
          />
        </>
      ) : null}
    </Screen>
  );
}
