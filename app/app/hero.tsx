import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DREAM_OPTIONS, LOOK_OPTIONS } from "../src/copy";
import { clearedProfile, hrefFor, nextStep } from "../src/flow";
import { SKIN_COUNT, type Dream, type Look } from "../src/profile";
import { useApp } from "../src/state";
import { Button, ButtonRow, OptionCard, Rise, Screen, Tap, Text } from "../src/ui";
import { HeroAvatar, SKIN_TONES } from "../src/ui/HeroAvatar";
import { color, radius, space } from "../src/ui/tokens";

export default function HeroScreen() {
  const router = useRouter();
  const { state, commit, skip } = useApp();
  const [look, setLook] = useState<Look | null>(state.profile.look);
  const [skin, setSkin] = useState(state.profile.skin);
  const [dream, setDream] = useState<Dream | null>(state.profile.dream);

  function go(profile = state.profile) {
    const next = nextStep("hero", profile);
    if (next) router.push(hrefFor(next));
  }

  return (
    <Screen
      step="hero"
      title="Create your hero"
      accent="hero"
      subtitle="Check in to your first session and your golfer gets a club. Every session after that earns new gear."
      footer={
        <ButtonRow>
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => {
              skip("hero");
              go(clearedProfile(state.profile, "hero"));
            }}
          />
          <Button
            label="See my journey"
            disabled={look === null}
            onPress={() => {
              if (!look) return;
              commit("hero", { look, skin, dream });
              go({ ...state.profile, look, skin, dream });
            }}
          />
        </ButtonRow>
      }
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="Hero" style={styles.looks}>
        {LOOK_OPTIONS.map((option) => {
          const on = look === option.id;
          return (
            <Tap
              key={option.id}
              accessibilityRole="radio"
              aria-checked={on}
              accessibilityState={{ checked: on }}
              accessibilityLabel={option.label}
              onPress={() => setLook(option.id)}
              lift={on ? 0 : 2}
              style={[styles.look, on ? styles.lookOn : styles.lookOff]}
              hoverStyle={on ? undefined : styles.lookHover}
            >
              <HeroAvatar look={option.id} skin={skin} gear={["club"]} size={104} float={on} />
              <Text kind="heading" tone={on ? "onLime" : "ink"}>
                {option.label}
              </Text>
            </Tap>
          );
        })}
      </View>

      <View style={styles.group}>
        <Text kind="label">Skin tone</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Skin tone" style={styles.swatches}>
          {Array.from({ length: SKIN_COUNT }, (_, index) => {
            const on = skin === index;
            return (
              <Tap
                key={index}
                accessibilityRole="radio"
                aria-checked={on}
                accessibilityState={{ checked: on }}
                accessibilityLabel={`Skin tone ${index + 1}`}
                onPress={() => setSkin(index)}
                lift={1}
                style={[styles.swatch, on && styles.swatchOn]}
              >
                <View style={[styles.swatchFill, { backgroundColor: SKIN_TONES[index] }]} />
              </Tap>
            );
          })}
        </View>
      </View>

      <Rise delay={80} style={styles.group}>
        <Text kind="heading" accessibilityRole="header" aria-level={2}>
          Your dream moment
        </Text>
        <Text kind="caption" tone="muted">
          It names the last stage of your journey.
        </Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Dream moment" style={styles.group}>
          {DREAM_OPTIONS.map((option) => (
            <OptionCard
              key={option.id}
              label={option.label}
              detail={option.detail}
              icon={option.icon}
              role="radio"
              selected={dream === option.id}
              onPress={() => setDream(dream === option.id ? null : option.id)}
            />
          ))}
        </View>
      </Rise>
    </Screen>
  );
}

const styles = StyleSheet.create({
  looks: { flexDirection: "row", gap: space[3] },
  look: {
    flex: 1,
    alignItems: "center",
    paddingTop: space[3],
    paddingBottom: space[4],
    gap: space[1],
    borderRadius: radius.card,
    borderWidth: 1.5,
  },
  lookOff: { backgroundColor: color.card, borderColor: color.line },
  lookOn: { backgroundColor: color.lime, borderColor: color.lime },
  lookHover: { backgroundColor: color.cardHover, borderColor: color.muted },
  group: { gap: space[3] },
  swatches: { flexDirection: "row", gap: space[3] },
  swatch: { width: 48, height: 48, borderRadius: 24, padding: 4, borderWidth: 2, borderColor: color.line },
  swatchOn: { borderColor: color.lime },
  swatchFill: { flex: 1, borderRadius: 20 },
});
