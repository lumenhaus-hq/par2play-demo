import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { bookHrefFor } from "../../src/book-routes";
import { CATALOG, VENUE_LINE, type ProductId } from "../../src/catalog";
import { PAY_LINE } from "../../src/copy";
import { success } from "../../src/haptics";
import { earnPoints, formatPoints, maxRedeem, priceFor } from "../../src/points";
import { rankRecommendations, recommendationAt } from "../../src/recommend";
import { WINDOW_LABEL, slotsFor } from "../../src/slots";
import { useApp } from "../../src/state";
import { Button, ButtonRow, Card, Chip, OptionCard, Screen, Text, Toggle } from "../../src/ui";

const PRODUCTS = ["membership", "juniors", "swing-evaluation", "lessons", "bay", "events"] as const;

function asProduct(value: string | string[] | undefined): ProductId | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && (PRODUCTS as readonly string[]).includes(raw) ? (raw as ProductId) : null;
}

function asVariant(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw || undefined;
}

function titleFor(productId: ProductId, variant?: string): string {
  switch (productId) {
    case "membership":
      return variant === "year" ? "Membership · year" : "Membership · monthly";
    case "lessons":
      return variant === "pack" ? "10-pack lessons" : CATALOG.lessons.title;
    case "juniors":
      return variant === "twice" ? "Juniors · twice a week" : "Juniors · once a week";
    case "swing-evaluation":
      return CATALOG.swingEvaluation.title;
    case "bay":
      return CATALOG.bay.title;
    case "events":
      return CATALOG.events.title;
    default: {
      const exhaustive: never = productId;
      return exhaustive;
    }
  }
}

export default function BookConfirmScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ product?: string; variant?: string }>();
  const { state, today, book } = useApp();
  const paramProduct = asProduct(params.product);
  const variant = asVariant(params.variant);
  const current = recommendationAt(rankRecommendations(state.profile, today), state.matchIndex);
  const productId = paramProduct ?? current?.id ?? null;
  const slots = slotsFor(state.profile.windows);
  const [slotId, setSlotId] = useState<string | null>(slots[0]?.id ?? null);
  const [remind, setRemind] = useState(true);
  const [redeem, setRedeem] = useState(false);
  const windows = state.profile.windows.map((windowId) => WINDOW_LABEL[windowId]);
  const slot = slots.find((item) => item.id === slotId) ?? null;
  const points = state.member?.points ?? 0;

  const spend = useMemo(() => (productId ? priceFor(productId, variant) : 0), [productId, variant]);
  const redeemable = maxRedeem(points, spend);
  const redeemed = redeem ? redeemable : 0;
  const earned = productId ? earnPoints(spend, redeemed) : 0;
  const due = Math.max(0, spend - redeemed);

  if (!productId) {
    return (
      <Screen title="Book it" onBack={() => router.replace("/book")}>
        <Text kind="body">Pick a booking category first.</Text>
        <Button label="Browse bookings" onPress={() => router.replace("/book")} />
      </Screen>
    );
  }

  const title = current && current.id === productId && !paramProduct ? current.title : titleFor(productId, variant);
  const reason =
    current && current.id === productId && !paramProduct
      ? current.reason
      : `$${spend}${productId === "membership" || productId === "juniors" ? (variant === "year" ? "/yr" : "/mo") : ""}. Earn and redeem points on this booking.`;
  const abortHref = state.onboardingComplete ? "/book" : "/members-day";
  const backHref = paramProduct ? bookHrefFor(productId) : abortHref;

  return (
    <Screen
      title="Book it"
      subtitle={reason}
      onBack={() => router.replace(backHref)}
      footer={
        <ButtonRow>
          <Button
            label="Not now"
            variant="secondary"
            onPress={() => router.replace(abortHref)}
          />
          <Button
            label="Confirm"
            disabled={!slot}
            onPress={() => {
              if (!slot) return;
              success();
              book({
                productId,
                title,
                reason,
                buttonLabel: current?.buttonLabel ?? "Booked",
                slotId: slot.id,
                slotLabel: slot.label,
                recurring: Boolean(current?.recurring && current.id === productId),
                windows,
                remind,
                variant,
                redeemedPoints: redeemed,
                earnedPoints: earned,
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
        {current?.recurring && current.id === productId ? <Chip label="Same slot every week" /> : null}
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
        <Text kind="caption" tone="muted">
          Points wallet
        </Text>
        <Text kind="heading">{`${formatPoints(points)} pts`}</Text>
        {redeemable > 0 ? (
          <Toggle
            label={`Redeem ${formatPoints(redeemable)} pts`}
            body={`Take $${redeemable} off. You still earn ${formatPoints(earned)} pts on what you pay.`}
            on={redeem}
            onChange={setRedeem}
          />
        ) : (
          <Text kind="body" tone="muted">
            Book to earn points. Free visits do not spend the wallet.
          </Text>
        )}
        <Text kind="label">{due === 0 && spend === 0 ? "FREE" : `Due $${due}`}</Text>
      </Card>
      <Card>
        <Toggle
          label="Remind me before my session?"
          body="A note on this device. Nothing else."
          on={remind}
          onChange={setRemind}
        />
      </Card>
      <Text kind="caption" tone="muted">
        {productId === "lessons" && variant !== "pack"
          ? `10-pack $${CATALOG.lessons.packAmount}`
          : title}
      </Text>
    </Screen>
  );
}
