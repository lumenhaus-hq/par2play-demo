import { useRouter } from "expo-router";
import { useState } from "react";
import { CADENCE_OPTIONS, WINDOW_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import type { Cadence, WindowId } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Screen, Text } from "../src/ui";

export default function TimeScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [windows, setWindows] = useState<WindowId[]>(state.profile.windows);
  const [cadence, setCadence] = useState<Cadence | null>(state.profile.cadence);

  function go(profile = state.profile) {
    const next = nextStep("time", profile);
    if (next) router.push(hrefFor(next));
  }

  function toggle(id: WindowId) {
    setWindows((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <Screen
      step="time"
      title="Time preference"
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("time");
              go(clearedProfile(state.profile, "time"));
            }}
          />
          <Button
            label="Continue"
            disabled={windows.length === 0 || cadence === null}
            onPress={() => {
              if (!cadence) return;
              commit("time", { windows, cadence });
              go({ ...state.profile, windows, cadence });
            }}
          />
        </ButtonRow>
      }
    >
      <Text kind="label">When can you get in a bay?</Text>
      {WINDOW_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          label={option.label}
          detail={option.detail}
          icon={option.icon}
          role="checkbox"
          selected={windows.includes(option.id)}
          onPress={() => toggle(option.id)}
        />
      ))}
      <Text kind="label">How do you like to book?</Text>
      {CADENCE_OPTIONS.map((option) => (
        <OptionCard
          key={option.id}
          label={option.label}
          detail={option.detail}
          icon={option.icon}
          role="radio"
          selected={cadence === option.id}
          onPress={() => setCadence(option.id)}
        />
      ))}
    </Screen>
  );
}
