import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { RHYTHM_OPTIONS, WINDOW_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import type { Rhythm, WindowId } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, ChoiceChip, OptionCard, Rise, Screen, Text } from "../src/ui";
import { space } from "../src/ui/tokens";

export default function RhythmScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [rhythm, setRhythm] = useState<Rhythm | null>(state.profile.rhythm);
  const [windows, setWindows] = useState<WindowId[]>(state.profile.windows);

  function go(profile = state.profile) {
    const next = nextStep("rhythm", profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="rhythm"
      title="Your rhythm"
      subtitle="Sets the pace of your hero journey and the times we suggest."
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("rhythm");
              go(clearedProfile(state.profile, "rhythm"));
            }}
          />
          <Button
            label="Continue"
            disabled={rhythm === null}
            onPress={() => {
              if (!rhythm) return;
              commit("rhythm", { rhythm, windows });
              go({ ...state.profile, rhythm, windows });
            }}
          />
        </ButtonRow>
      }
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="How often" style={styles.group}>
        {RHYTHM_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            detail={option.detail}
            icon={option.icon}
            role="radio"
            selected={rhythm === option.id}
            onPress={() => setRhythm(option.id)}
          />
        ))}
      </View>
      <Rise delay={80} style={styles.group}>
        <Text kind="heading" accessibilityRole="header" aria-level={2}>
          When suits you
        </Text>
        <View style={styles.chips}>
          {WINDOW_OPTIONS.map((option) => (
            <ChoiceChip
              key={option.id}
              label={option.label}
              selected={windows.includes(option.id)}
              onPress={() =>
                setWindows((current) => (current.includes(option.id) ? current.filter((item) => item !== option.id) : [...current, option.id]))
              }
            />
          ))}
        </View>
      </Rise>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[3] },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
