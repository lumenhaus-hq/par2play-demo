import { useRouter } from "expo-router";
import { MapPin } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { CATALOG, VENUE_LINE } from "../src/catalog";
import { PAY_LINE, WINDOW_OPTIONS } from "../src/copy";
import { success } from "../src/haptics";
import type { WindowId } from "../src/profile";
import { recommendationAt, recommendationsFor, type Recommendation } from "../src/recommend";
import { WINDOW_LABEL, slotsFor } from "../src/slots";
import { useApp } from "../src/state";
import { Button, ButtonRow, Card, ChoiceChip, OptionCard, Screen, Text, Toggle } from "../src/ui";
import { color, space } from "../src/ui/tokens";

function titleFor(item: Recommendation): string {
  switch (item.id) {
    case "members-day":
      return "Book your free hour";
    case "bay":
      return "Book a bay";
    case "lessons":
      return "Book a lesson";
    case "swing-evaluation":
      return "Book a swing evaluation";
    case "juniors":
      return "Book a Juniors lesson";
    case "events":
      return "Plan an event";
    default: {
      const exhaustive: never = item.id;
      return exhaustive;
    }
  }
}

function priceFor(item: Recommendation): string {
  switch (item.id) {
    case "members-day":
      return `${CATALOG.membersDay.priceLabel} · normally $${CATALOG.membersDay.strikeAmount}`;
    case "bay":
      return `$${CATALOG.bay.amount} for the hour`;
    case "lessons":
      return `$${CATALOG.lessons.amount} for ${CATALOG.lessons.minutes} min · 10 for $${CATALOG.lessons.packAmount}`;
    case "swing-evaluation":
      return `$${CATALOG.swingEvaluation.amount} for ${CATALOG.swingEvaluation.minutes} min`;
    case "juniors":
      return `$${CATALOG.juniors.amount} a month`;
    case "events":
      return CATALOG.events.priceLabel;
    default: {
      const exhaustive: never = item.id;
      return exhaustive;
    }
  }
}

export default function BookScreen() {
  const router = useRouter();
  const { state, today, book, setTimes, finish } = useApp();
  const current = recommendationAt(recommendationsFor(state.profile, today, state.offer), state.matchIndex);
  const [windows, setWindows] = useState<WindowId[]>(state.profile.windows);
  const [weekly, setWeekly] = useState(state.profile.cadence === "same-slot" || (current?.recurring ?? false));
  const slots = slotsFor(windows);
  const [slotId, setSlotId] = useState<string | null>(slots[0]?.id ?? null);
  const [remind, setRemind] = useState(true);
  const slot = slots.find((item) => item.id === slotId) ?? slots[0] ?? null;

  function leave() {
    if (state.offer !== "members-day" && current?.id !== "members-day") {
      router.replace("/members-day");
      return;
    }
    finish();
    router.replace("/home");
  }

  function toggleWindow(id: WindowId) {
    const next = windows.includes(id) ? windows.filter((item) => item !== id) : [...windows, id];
    setWindows(next);
    setSlotId(slotsFor(next)[0]?.id ?? null);
  }

  if (!current) {
    return (
      <Screen title="Book a session" onBack={leave}>
        <Text kind="body">Answer the two questions first and we'll suggest what to book.</Text>
      </Screen>
    );
  }

  const oneOff = current.id === "members-day" || current.id === "swing-evaluation";

  return (
    <Screen
      title={titleFor(current)}
      subtitle={priceFor(current)}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/match"))}
      footer={
        <ButtonRow>
          <Button label="Not now" variant="ghost" onPress={leave} />
          <Button
            label="Confirm booking"
            disabled={!slot}
            onPress={() => {
              if (!slot) return;
              success();
              const recurring = !oneOff && weekly;
              setTimes(windows, recurring ? "same-slot" : "flexible");
              book({
                productId: current.id,
                title: current.title,
                reason: current.reason,
                buttonLabel: current.buttonLabel,
                slotId: slot.id,
                slotLabel: slot.label,
                recurring,
                windows: windows.map((id) => WINDOW_LABEL[id]),
                remind,
              });
              router.replace("/home");
            }}
          />
        </ButtonRow>
      }
    >
      <View style={styles.venue}>
        <MapPin color={color.lime} size={18} strokeWidth={2.2} />
        <Text kind="label">{VENUE_LINE}</Text>
      </View>

      <Text kind="heading" accessibilityRole="header" aria-level={2}>
        When suits you
      </Text>
      <View style={styles.chips}>
        {WINDOW_OPTIONS.map((option) => (
          <ChoiceChip
            key={option.id}
            label={option.label}
            selected={windows.includes(option.id)}
            onPress={() => toggleWindow(option.id)}
          />
        ))}
      </View>

      <Text kind="heading" accessibilityRole="header" aria-level={2}>
        Pick a time
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Times" style={styles.slots}>
        {slots.map((item) => (
          <OptionCard
            key={item.id}
            label={item.label}
            role="radio"
            selected={item.id === slot?.id}
            onPress={() => setSlotId(item.id)}
          />
        ))}
      </View>

      <Card>
        {oneOff ? null : (
          <Toggle label="Same time every week" body="Repeats this booking each week." on={weekly} onChange={setWeekly} />
        )}
        <Toggle label="Remind me before my session" body="A notification on this device." on={remind} onChange={setRemind} />
      </Card>
      <Text kind="caption" tone="muted">
        {current.id === "members-day" ? "Nothing to pay on your first visit." : PAY_LINE}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  venue: { flexDirection: "row", alignItems: "center", gap: space[2] },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
  slots: { gap: space[3] },
});
