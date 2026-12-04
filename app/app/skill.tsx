import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { EXPERIENCE_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { clampHandicap, type Experience, type Handicap } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Screen, TextField } from "../src/ui";
import { color, layout, radius } from "../src/ui/tokens";

function LevelMeter({ level }: { level: 1 | 2 | 3 }) {
  return (
    <View style={styles.meter}>
      {[1, 2, 3].map((bar) => (
        <View key={bar} style={[styles.bar, { height: 8 + bar * 7 }, bar <= level && styles.barOn]} />
      ))}
    </View>
  );
}

export default function SkillScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [draft, setDraft] = useState<Experience | null>(state.profile.experience);
  const [unknown, setUnknown] = useState(state.profile.handicap === "unknown");
  const [digits, setDigits] = useState(typeof state.profile.handicap === "number" ? String(state.profile.handicap) : "");

  function go(profile = state.profile) {
    const next = nextStep("skill", profile);
    if (next) router.push(hrefFor(next));
  }

  const number = digits === "" ? null : clampHandicap(Number(digits));
  const handicapReady = draft !== "regular" || unknown || number !== null;

  return (
    <Screen
      step="skill"
      title="Your skill level"
      accent="skill"
      subtitle="So we start you in the right place."
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/plans"))}
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("skill");
              go(clearedProfile(state.profile, "skill"));
            }}
          />
          <Button
            label="Continue"
            disabled={draft === null || !handicapReady}
            onPress={() => {
              if (!draft) return;
              const handicap: Handicap | null = draft !== "regular" ? null : unknown ? "unknown" : number;
              commit("skill", { experience: draft, handicap });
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
          art={<LevelMeter level={option.level} />}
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
            label="I don't have one"
            detail="A swing evaluation gives you a starting point"
            role="checkbox"
            selected={unknown}
            onPress={() => setUnknown((value) => !value)}
          />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meter: {
    width: layout.icon - 8,
    height: layout.icon - 8,
    borderRadius: radius.control - 4,
    backgroundColor: color.track,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 4,
    paddingBottom: 12,
  },
  bar: { width: 6, borderRadius: 2, backgroundColor: "rgba(245,247,250,0.22)" },
  barOn: { backgroundColor: color.lime },
});
