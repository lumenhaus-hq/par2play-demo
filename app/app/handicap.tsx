import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ButtonRow, PrimaryButton, SecondaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { GUARDIAN_LINE, handicapTitle } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { selection } from "../src/haptics";
import { HANDICAP_MAX, HANDICAP_MIN, clampHandicap, usesJuniorVoice, type Handicap } from "../src/profile";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function HandicapScreen() {
  const router = useRouter();
  const { state, today, commit, skip } = useApp();
  const starting = state.profile.handicap;
  const [unknown, setUnknown] = useState(starting === "unknown");
  const [digits, setDigits] = useState(typeof starting === "number" ? String(starting) : "");
  const junior = usesJuniorVoice(state.profile, today);
  const number = digits === "" ? null : clampHandicap(Number(digits));
  const canContinue = unknown || number !== null;

  function go(profile = state.profile) {
    const next = nextStep("handicap", profile);
    if (next) router.push(hrefFor(next));
  }

  function bump(delta: number) {
    selection();
    setUnknown(false);
    const base = number ?? 0;
    setDigits(String(clampHandicap(base + delta)));
  }

  return (
    <Screen
      step="handicap"
      title={handicapTitle(junior)}
      subtitle={junior ? GUARDIAN_LINE : undefined}
      footer={
        <ButtonRow>
          <SecondaryButton
            label="Skip"
            onPress={() => {
              skip("handicap");
              go(clearedProfile(state.profile, "handicap"));
            }}
          />
          <PrimaryButton
            label="Continue"
            disabled={!canContinue}
            onPress={() => {
              const handicap: Handicap | null = unknown ? "unknown" : number;
              if (handicap === null) return;
              commit("handicap", { handicap });
              go({ ...state.profile, handicap });
            }}
          />
        </ButtonRow>
      }
    >
      <TextInput
        accessibilityLabel="Handicap"
        value={unknown ? "" : digits}
        editable={!unknown}
        onChangeText={(next) => {
          setUnknown(false);
          setDigits(next.replace(/\D/g, "").slice(0, 2));
        }}
        keyboardType="number-pad"
        inputMode="numeric"
        placeholder="0–54"
        placeholderTextColor={theme.muted}
        style={styles.input}
      />
      <View style={styles.stepper}>
        <Pressable accessibilityRole="button" accessibilityLabel="Decrease handicap" onPress={() => bump(-1)} style={styles.step}>
          <Text style={styles.stepLabel}>−</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Increase handicap" onPress={() => bump(1)} style={styles.step}>
          <Text style={styles.stepLabel}>+</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        aria-pressed={unknown}
        accessibilityState={{ selected: unknown }}
        onPress={() => {
          selection();
          setUnknown((current) => !current);
        }}
        style={[styles.unknown, unknown && styles.unknownOn]}
      >
        <Text style={styles.unknownLabel}>I don't know</Text>
      </Pressable>
      <Text style={styles.range}>
        {HANDICAP_MIN} to {HANDICAP_MAX}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 72,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.card,
    color: theme.text,
    fontFamily: fonts.bold,
    fontSize: 36,
    textAlign: "center",
  },
  stepper: {
    flexDirection: "row",
    gap: 10,
  },
  step: {
    flex: 1,
    minHeight: 52,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.secondaryBg,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLabel: {
    color: theme.text,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 28,
  },
  unknown: {
    minHeight: 64,
    borderRadius: theme.radius,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  unknownOn: {
    borderColor: theme.text,
    backgroundColor: theme.cardRaised,
  },
  unknownLabel: {
    color: theme.text,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 22,
  },
  range: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
  },
});
