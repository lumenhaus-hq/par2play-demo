import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { VENUE_LINE } from "../../src/catalog";
import { success } from "../../src/haptics";
import { CHECKOUT_OFFERS, checkoutTotal, isCheckoutId, optionFor, type CheckoutId } from "../../src/offers";
import { earnPoints, STARTER_VARIANT } from "../../src/points";
import { recommendationAt, recommendationsFor } from "../../src/recommend";
import { WINDOW_LABEL, slotsFor } from "../../src/slots";
import { useApp } from "../../src/state";
import { Button, ChoiceChip, Screen, Tap, Text } from "../../src/ui";
import { JointToggle, PriceInvoice } from "../../src/ui/PricingCard";
import { color, radius, space } from "../../src/ui/tokens";

function one(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ product?: string; variant?: string }>();
  const { state, today, book, finish } = useApp();
  const current = recommendationAt(recommendationsFor(state.profile, today, state.offer), state.matchIndex);
  const fromParam = one(params.product);
  const productId: CheckoutId | null = isCheckoutId(fromParam)
    ? fromParam
    : current && isCheckoutId(current.id)
      ? current.id
      : null;
  const offer = productId ? CHECKOUT_OFFERS[productId] : null;
  const [optionId, setOptionId] = useState<string | undefined>(one(params.variant));
  const [usePoints, setUsePoints] = useState(false);
  const slots = slotsFor(state.profile.windows);
  const [slotId, setSlotId] = useState<string | null>(slots[0]?.id ?? null);
  const points = state.member?.points ?? 0;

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
      <Screen title="Checkout" onBack={() => router.replace("/book")}>
        <Text kind="body">Pick something to book first.</Text>
        <Button label="Browse bookings" onPress={() => router.replace("/book")} />
      </Screen>
    );
  }

  const option = optionFor(offer, optionId);
  const { redeemed, off, due } = checkoutTotal(option.amount, points, usePoints);
  const slot = slots.find((item) => item.id === slotId) ?? null;
  const recurring = Boolean(current?.recurring && current.id === offer.id);

  return (
    <Screen
      title="Checkout"
      titleKind="title"
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/book"))}
      headerRight={
        <Tap accessibilityRole="button" accessibilityLabel="Not now" onPress={leave} style={styles.later} hoverStyle={styles.laterHover}>
          <Text kind="label">Not now</Text>
        </Tap>
      }
    >
      {offer.options.length > 1 && option.id !== STARTER_VARIANT ? (
        <JointToggle label={`${offer.title} options`} options={offer.options} value={option.id} onChange={setOptionId} />
      ) : null}
      <View style={styles.when}>
        <View style={styles.whenHead}>
          <Text kind="label">Pick a time</Text>
          <Text kind="caption" tone="muted">
            Somerset · Suite G
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="radiogroup"
          accessibilityLabel={`Times at ${VENUE_LINE}`}
          contentContainerStyle={styles.slots}
          style={styles.slotScroller}
        >
          {slots.map((item) => (
            <ChoiceChip
              key={item.id}
              role="radio"
              label={item.label}
              selected={item.id === slot?.id}
              onPress={() => setSlotId(item.id)}
            />
          ))}
        </ScrollView>
      </View>
      <PriceInvoice
        title={offer.title}
        option={option}
        points={points}
        usePoints={usePoints}
        onTogglePoints={setUsePoints}
        redeemed={redeemed}
        due={due}
        action={{
          label: option.id === STARTER_VARIANT ? "Start my journey" : option.amount === 0 ? "Book free hour" : due === 0 ? "Book with points" : `Pay $${due.toLocaleString("en-US")} at the desk`,
          disabled: !slot,
          onPress: () => {
            if (!slot) return;
            success();
            book({
              productId: offer.id,
              title: offer.title,
              reason: option.rows.map((row) => row.value).join(" · "),
              buttonLabel: offer.title,
              slotId: slot.id,
              slotLabel: slot.label,
              recurring,
              windows: state.profile.windows.map((id) => WINDOW_LABEL[id]),
              remind: true,
              variant: option.id,
              redeemedPoints: redeemed,
              earnedPoints: earnPoints(option.amount, off),
            });
            router.replace("/home");
          },
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  later: { minHeight: 48, paddingHorizontal: 16, justifyContent: "center", borderRadius: radius.pill },
  laterHover: { backgroundColor: color.ghostHover },
  when: { gap: space[2] },
  whenHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  slotScroller: { marginHorizontal: -20 },
  slots: { gap: space[2], paddingHorizontal: 20 },
});
