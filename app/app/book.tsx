import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { VENUE_LINE } from "../src/catalog";
import { ButtonRow, PrimaryButton, SecondaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { PAY_LINE } from "../src/copy";
import { success } from "../src/haptics";
import { rankRecommendations, recommendationAt } from "../src/recommend";
import { WINDOW_LABEL, slotsFor } from "../src/slots";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function BookScreen() {
  const router = useRouter();
  const { state, today, book, finish } = useApp();
  const current = recommendationAt(rankRecommendations(state.profile, today), state.matchIndex);
  const slots = slotsFor(state.profile.windows);
  const [slotId, setSlotId] = useState<string | null>(null);
  const windows = state.profile.windows.map((windowId) => WINDOW_LABEL[windowId]);

  if (!current) {
    return (
      <Screen step="book" title="Book it" hideBack={false}>
        <Text style={styles.body}>Answer a few questions first.</Text>
      </Screen>
    );
  }

  const slot = slots.find((item) => item.id === slotId) ?? null;

  return (
    <Screen
      step="book"
      title="Book it"
      subtitle={current.reason}
      footer={
        <ButtonRow>
          <SecondaryButton
            label="Skip"
            onPress={() => {
              finish();
              router.replace("/home");
            }}
          />
          <PrimaryButton
            label="Confirm"
            disabled={!slot}
            onPress={() => {
              if (!slot) return;
              success();
              book({
                productId: current.id,
                title: current.title,
                reason: current.reason,
                buttonLabel: current.buttonLabel,
                slotId: slot.id,
                slotLabel: slot.label,
                recurring: current.recurring,
                windows,
              });
              router.replace("/home");
            }}
          />
        </ButtonRow>
      }
    >
      <Text style={styles.place}>{VENUE_LINE}</Text>
      {windows.length > 0 ? <Text style={styles.body}>{windows.join(" · ")}</Text> : null}
      {current.recurring ? <Text style={styles.body}>Same slot every week.</Text> : null}
      <View accessibilityRole="radiogroup" style={styles.slots}>
        {slots.map((item) => {
          const selected = item.id === slotId;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              aria-checked={selected}
              accessibilityState={{ selected }}
              onPress={() => setSlotId(item.id)}
              style={[styles.slot, selected ? styles.slotOn : styles.slotOff]}
            >
              <Text style={styles.slotLabel}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.pay}>{PAY_LINE}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  place: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
  slots: {
    gap: 10,
  },
  slot: {
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  slotLabel: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 22,
    textAlign: "center",
  },
  slotOn: {
    backgroundColor: theme.cardRaised,
    borderColor: theme.text,
  },
  slotOff: {
    backgroundColor: theme.card,
    borderColor: theme.line,
  },
  pay: {
    color: theme.text,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 22,
  },
});
