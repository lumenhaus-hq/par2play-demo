import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import type { Option } from "../copy";
import { GUARDIAN_LINE } from "../copy";
import { clearedProfile, hrefFor, nextStep, type FlowStep } from "../flow";
import { usesJuniorVoice, type Profile } from "../profile";
import type { QuestionStep } from "../profile-steps";
import { useApp } from "../state";
import { ButtonRow, PrimaryButton, SecondaryButton } from "./Buttons";
import { OptionCard } from "./OptionCard";
import { Screen } from "./Screen";

type Props<T extends string> = {
  step: QuestionStep;
  title: string;
  options: readonly Option<T>[];
  selected: T | null;
  apply: (id: T) => Partial<Profile>;
  guardian?: boolean;
};

export function SingleChoice<T extends string>({ step, title, options, selected, apply, guardian = false }: Props<T>) {
  const router = useRouter();
  const { state, today, commit, skip } = useApp();
  const [draft, setDraft] = useState<T | null>(selected);
  const junior = guardian || usesJuniorVoice(state.profile, today);

  function go(next: FlowStep | null) {
    if (!next) return;
    router.push(hrefFor(next));
  }

  return (
    <Screen
      step={step}
      title={title}
      subtitle={junior ? GUARDIAN_LINE : undefined}
      footer={
        <ButtonRow>
          <SecondaryButton
            label="Skip"
            onPress={() => {
              skip(step);
              go(nextStep(step, clearedProfile(state.profile, step)));
            }}
          />
          <PrimaryButton
            label="Continue"
            disabled={draft === null}
            onPress={() => {
              if (draft === null) return;
              const patch = apply(draft);
              commit(step, patch);
              go(nextStep(step, { ...state.profile, ...patch }));
            }}
          />
        </ButtonRow>
      }
    >
      <View accessibilityRole="radiogroup" style={{ gap: 12 }}>
        {options.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            role="radio"
            selected={draft === option.id}
            onPress={() => setDraft(option.id)}
          />
        ))}
      </View>
    </Screen>
  );
}

