import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { COMPANY_OPTIONS, FOCUS_OPTIONS, INTENT_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { FOCUS_MAX, type Company, type Focus, type Intent } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Rise, Screen, Text } from "../src/ui";
import { space } from "../src/ui/tokens";

export default function GoalsScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [intent, setIntent] = useState<Intent | null>(state.profile.intent);
  const [focus, setFocus] = useState<Focus[]>(state.profile.focus);
  const [company, setCompany] = useState<Company | null>(state.profile.company);

  function go(profile = state.profile) {
    const next = nextStep("goals", profile);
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
      step="goals"
      title="Your goals"
      subtitle="Pick one. You can change it later in settings."
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("goals");
              go(clearedProfile(state.profile, "goals"));
            }}
          />
          <Button
            label="See recommendations"
            disabled={intent === null}
            onPress={() => {
              if (!intent) return;
              const nextFocus = intent === "improve" ? focus.slice(0, FOCUS_MAX) : [];
              commit("goals", { intent, focus: nextFocus, company });
              go({ ...state.profile, intent, focus: nextFocus, company });
            }}
          />
        </ButtonRow>
      }
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="Main goal" style={styles.group}>
        {INTENT_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            detail={option.detail}
            icon={option.icon}
            role="radio"
            selected={intent === option.id}
            onPress={() => setIntent(option.id)}
          />
        ))}
      </View>

      {intent === "improve" ? (
        <Rise key="focus" style={styles.group}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            What to work on
          </Text>
          <Text kind="caption" tone="muted">{`Up to ${FOCUS_MAX}. ${focus.length} picked.`}</Text>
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
        </Rise>
      ) : null}

      {intent !== null && intent !== "kid" ? (
        <Rise key="company" delay={intent === "improve" ? 80 : 0} style={styles.group}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            Who you play with
          </Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Who you play with" style={styles.group}>
            {COMPANY_OPTIONS.map((option) => (
              <OptionCard
                key={option.id}
                label={option.label}
                detail={option.detail}
                icon={option.icon}
                role="radio"
                selected={company === option.id}
                onPress={() => setCompany(company === option.id ? null : option.id)}
              />
            ))}
          </View>
        </Rise>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[3] },
});
