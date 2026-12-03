import { useRouter } from "expo-router";
import { useState } from "react";
import { CATALOG, VENUE_LINE } from "../src/catalog";
import { PAY_LINE } from "../src/copy";
import { success } from "../src/haptics";
import { rankRecommendations, recommendationAt } from "../src/recommend";
import { WINDOW_LABEL, slotsFor } from "../src/slots";
import { useApp } from "../src/state";
import { Button, ButtonRow, Card, Chip, OptionCard, Screen, Text, Toggle } from "../src/ui";

export default function BookScreen() {
  const router = useRouter();
  const { state, today, book } = useApp();
  const current = recommendationAt(rankRecommendations(state.profile, today), state.matchIndex);
  const slots = slotsFor(state.profile.windows);
  const [slotId, setSlotId] = useState<string | null>(slots[0]?.id ?? null);
  const [remind, setRemind] = useState(true);
  const windows = state.profile.windows.map((windowId) => WINDOW_LABEL[windowId]);
  const slot = slots.find((item) => item.id === slotId) ?? null;

  if (!current) {
    return (
      <Screen title="Book it" onBack={() => router.replace("/members-day")}>
        <Text kind="body">Answer a few questions first.</Text>
      </Screen>
    );
  }

  return (
    <Screen
      title="Book it"
      subtitle={current.reason}
      onBack={() => router.replace("/members-day")}
      footer={
        <ButtonRow>
          <Button label="Not now" variant="secondary" onPress={() => router.replace("/members-day")} />
          <Button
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
                remind,
              });
              router.replace("/home");
            }}
          />
        </ButtonRow>
      }
    >
      <Card>
        <Text kind="label">{VENUE_LINE}</Text>
        {windows.length > 0 ? <Chip label={windows.join(" · ")} /> : null}
        {current.recurring ? <Chip label="Same slot every week" /> : null}
        <Text kind="caption" tone="muted">
          {PAY_LINE}
        </Text>
      </Card>
      {slots.map((item) => (
        <OptionCard
          key={item.id}
          label={item.label}
          role="radio"
          selected={item.id === slotId}
          onPress={() => setSlotId(item.id)}
        />
      ))}
      <Card>
        <Toggle
          label="Remind me before my session?"
          body="A note on this device. Nothing else."
          on={remind}
          onChange={setRemind}
        />
      </Card>
      <Text kind="caption" tone="muted">
        {current.id === "lessons" ? `10-pack $${CATALOG.lessons.packAmount}` : current.buttonLabel}
      </Text>
    </Screen>
  );
}
