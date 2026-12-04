import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { weekStrip } from "../../src/dashboard";
import { success } from "../../src/haptics";
import { CHECKOUT_OFFERS, isCheckoutId, optionFor, type CheckoutId } from "../../src/offers";
import { earnPoints, STARTER_VARIANT } from "../../src/points";
import { recommendationAt, recommendationsFor } from "../../src/recommend";
import { WINDOW_LABEL, slotsFor } from "../../src/slots";
import { useApp } from "../../src/state";
import { Button, ChoiceChip, Screen, Tap, Text, Toggle } from "../../src/ui";
import { color, radius, space } from "../../src/ui/tokens";
import { weekdayShort } from "../../src/upcoming";

function one(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

/** "Tue · 9:00am" keeps the clock; the day comes from the day picker. */
function clockOf(label: string): string {
  const parts = label.split("·");
  return (parts[1] ?? label).trim();
}

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ product?: string; variant?: string }>();
  const { state, today, book, finish } = useApp();
  const current = recommendationAt(recommendationsFor(state.profile, today, state.offer), state.matchIndex);
  const fromParam = one(params.product);
  const productId: CheckoutId | null = isCheckoutId(fromParam) ? fromParam : current && isCheckoutId(current.id) ? current.id : null;
  const offer = productId ? CHECKOUT_OFFERS[productId] : null;
  const days = weekStrip(today, 7);
  const [day, setDay] = useState(days[0]!);
  const slots = slotsFor(state.profile.windows);
  const [slotId, setSlotId] = useState<string | null>(slots[0]?.id ?? null);
  const [remind, setRemind] = useState(true);

  function leave() {
    if (state.onboardingComplete) {
      if (router.canGoBack()) router.back();
      else router.replace("/book");
      return;
    }
    if (state.offer !== "members-day" && productId !== "members-day") {
      router.replace("/members-day");
      return;
    }
    finish();
    router.replace("/home");
  }

  if (!offer) {
    return (
      <Screen title="Reserve" onBack={() => router.replace("/book")}>
        <Text kind="body">Pick something to book first.</Text>
        <Button label="Browse bookings" onPress={() => router.replace("/book")} />
      </Screen>
    );
  }

  const option = optionFor(offer, one(params.variant));
  const slot = slots.find((item) => item.id === slotId) ?? null;
  const when = slot ? `${weekdayShort(day)} · ${clockOf(slot.label)}` : null;
  const recurring = Boolean(current?.recurring && current.id === offer.id);

  return (
    <Screen
      title="Reserve"
      titleKind="title"
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/book"))}
      headerRight={
        <Tap accessibilityRole="button" accessibilityLabel="Not now" onPress={leave} style={styles.later} hoverStyle={styles.laterHover}>
          <Text kind="label">Not now</Text>
        </Tap>
      }
      footer={
        <Button
          label="Reserve"
          disabled={!slot}
          onPress={() => {
            if (!slot || !when) return;
            success();
            book({
              productId: offer.id,
              title: offer.title,
              reason: when,
              buttonLabel: offer.title,
              slotId: slot.id,
              slotLabel: when,
              recurring,
              windows: state.profile.windows.map((id) => WINDOW_LABEL[id]),
              remind,
              variant: option.id,
              redeemedPoints: 0,
              earnedPoints: option.id === STARTER_VARIANT ? 0 : earnPoints(option.amount, 0),
            });
            router.replace({ pathname: "/home", params: { reserved: when } });
          }}
        />
      }
    >
      <Text kind="heading" accessibilityRole="header" aria-level={2}>
        {offer.title}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Day" style={styles.chips}>
        {days.map((item) => (
          <ChoiceChip
            key={item.toISOString()}
            role="radio"
            label={`${weekdayShort(item)} ${item.getDate()}`}
            selected={item.getTime() === day.getTime()}
            onPress={() => setDay(item)}
          />
        ))}
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel="Time" style={styles.chips}>
        {slots.map((item) => (
          <ChoiceChip
            key={item.id}
            role="radio"
            label={clockOf(item.label)}
            selected={item.id === slot?.id}
            onPress={() => setSlotId(item.id)}
          />
        ))}
      </View>
      <Toggle label="Remind me" on={remind} onChange={setRemind} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  later: { minHeight: 48, paddingHorizontal: 16, justifyContent: "center", borderRadius: radius.pill },
  laterHover: { backgroundColor: color.ghostHover },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
