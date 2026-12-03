import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import type { Option } from "../copy";
import { GUARDIAN_LINE } from "../copy";
import { clearedProfile, hrefFor, nextStep } from "../flow";
import { usesJuniorVoice, type Profile } from "../profile";
import type { QuestionStep } from "../profile-steps";
import { useApp } from "../state";
import { fonts, theme } from "../theme";
import { ButtonRow, PrimaryButton, SecondaryButton } from "./Buttons";
import { OptionCard } from "./OptionCard";
import { Screen } from "./Screen";

type Props<T extends string> = {
  step: QuestionStep;
  title: string;
  hint?: string;
  options: readonly Option<T>[];
  selected: readonly T[];
  max?: number;
  apply: (ids: T[]) => Partial<Profile>;
};

export function MultiChoice<T extends string>({
  step,
  title,
  hint,
  options,
  selected,
  max,
  apply,
}: Props<T>) {
  const router = useRouter();
  const { state, today, commit, skip } = useApp();
  const [draft, setDraft] = useState<T[]>([...selected]);
  const junior = usesJuniorVoice(state.profile, today);
  const atMax = max !== undefined && draft.length >= max;

  function toggle(id: T) {
    setDraft((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (max !== undefined && current.length >= max) return current;
      return [...current, id];
    });
  }

  function go(profile: Profile) {
    const next = nextStep(step, profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step={step}
      title={title}
      subtitle={[junior ? GUARDIAN_LINE : null, hint].filter(Boolean).join(" ") || undefined}
      footer={
        <ButtonRow>
          <SecondaryButton
            label="Skip"
            onPress={() => {
              skip(step);
              go(clearedProfile(state.profile, step));
            }}
          />
          <PrimaryButton
            label="Continue"
            disabled={draft.length === 0}
            onPress={() => {
              const patch = apply(draft);
              commit(step, patch);
              go({ ...state.profile, ...patch });
            }}
          />
        </ButtonRow>
      }
    >
      <View style={{ gap: 12 }}>
        {options.map((option) => {
          const isSelected = draft.includes(option.id);
          return (
            <OptionCard
              key={option.id}
              option={option}
              role="checkbox"
              selected={isSelected}
              disabled={!isSelected && atMax}
              onPress={() => toggle(option.id)}
            />
          );
        })}
      </View>
      {atMax ? <Text style={{ color: theme.muted, fontFamily: fonts.body, fontSize: 15, lineHeight: 20 }}>Up to two.</Text> : null}
    </Screen>
  );
}
