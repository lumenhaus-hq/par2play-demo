import { useRouter } from "expo-router";
import { useState } from "react";
import { FOCUS_OPTIONS, INTENT_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { FOCUS_MAX, type Focus, type Intent } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Screen, Text } from "../src/ui";

export default function LookingScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [draft, setDraft] = useState<Intent | null>(state.profile.intent);
  const [focus, setFocus] = useState<Focus[]>(state.profile.focus);

  function go(profile = state.profile) {
    const next = nextStep("looking", profile);
    if (next) router.push(hrefFor(next));
  }

  function toggle(id: Focus) {
    setFocus((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= FOCUS_MAX) return current;
      return [...current, id];
    });
  }

  return (
    <Screen
      step="looking"
      title="What are you looking for?"
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("looking");
              go(clearedProfile(state.profile, "looking"));
            }}
          />
          <Button
            label="Continue"
            disabled={draft === null}
            onPress={() => {
              if (!draft) return;
              const nextFocus = draft === "improve" ? focus.slice(0, FOCUS_MAX) : [];
              commit("looking", { intent: draft, focus: nextFocus });
              go({ ...state.profile, intent: draft, focus: nextFocus });
            }}
          />
        </ButtonRow>
      }
    >
      {INTENT_OPTIONS.map((option) => (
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
      {draft === "improve" ? (
        <>
          <Text kind="label">Pick up to two to work on</Text>
          {FOCUS_OPTIONS.map((option) => (
            <OptionCard
              key={option.id}
              label={option.label}
              detail={option.detail}
              icon={option.icon}
              role="checkbox"
              selected={focus.includes(option.id)}
              disabled={!focus.includes(option.id) && focus.length >= FOCUS_MAX}
              onPress={() => toggle(option.id)}
            />
          ))}
        </>
      ) : null}
    </Screen>
  );
}
