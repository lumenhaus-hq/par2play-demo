import { useRouter } from "expo-router";
import { Check, Star } from "lucide-react-native";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { CATALOG, PLANS, type Offer, type Plan } from "../src/catalog";
import { photos } from "../src/photos";
import { RATING, REVIEWS } from "../src/proof";
import { useApp } from "../src/state";
import { Button, ButtonRow, Chip, Screen, Tap, Text } from "../src/ui";
import { color, radius, space } from "../src/ui/tokens";

function Radio({ on }: { on: boolean }) {
  return <View style={[styles.radio, on && styles.radioOn]}>{on ? <Check color={color.onLime} size={14} strokeWidth={3} /> : null}</View>;
}

function MembersDayCard({ selected, onPress }: { selected: boolean; onPress: () => void }) {
  return (
    <Tap
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`Free members day. One hour in a bay, normally $${CATALOG.membersDay.strikeAmount}, free on your first visit.`}
      onPress={onPress}
      style={[styles.card, styles.dayCard, selected && styles.cardOn]}
      hoverStyle={selected ? undefined : styles.cardHover}
    >
      <Image source={photos.bays} style={styles.dayImage} accessibilityLabel="" />
      <View style={styles.dayBody}>
        <View style={styles.rowBetween}>
          <Chip label="First visit" tone="dark" />
          <Radio on={selected} />
        </View>
        <Text kind="heading">Free members day</Text>
        <View style={styles.priceRow}>
          <Text kind="title" tone="lime">
            {CATALOG.membersDay.priceLabel}
          </Text>
          <Text kind="heading" tone="muted" strike>
            {`$${CATALOG.membersDay.strikeAmount}`}
          </Text>
        </View>
        <Text kind="body" tone="muted">
          One hour in a Full Swing bay with clubs on hand. No membership needed.
        </Text>
      </View>
    </Tap>
  );
}

function PlanCard({ plan, selected, onPress }: { plan: Plan; selected: boolean; onPress: () => void }) {
  return (
    <Tap
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${plan.name}, $${plan.monthly} a month`}
      onPress={onPress}
      style={[styles.card, styles.planCard, selected && styles.cardOn]}
      hoverStyle={selected ? undefined : styles.cardHover}
    >
      <View style={styles.rowBetween}>
        <View style={styles.planName}>
          <Text kind="label">{plan.name}</Text>
          {plan.popular ? <Chip label="Most popular" tone="dark" /> : null}
        </View>
        <Radio on={selected} />
      </View>
      <View style={styles.priceRow}>
        <Text kind="title">{`$${plan.monthly}`}</Text>
        <Text kind="body" tone="muted">
          a month
        </Text>
      </View>
      <View style={styles.lines}>
        {plan.lines.map((line) => (
          <View key={line} style={styles.line}>
            <Check color={color.lime} size={16} strokeWidth={2.6} />
            <Text kind="body">{line}</Text>
          </View>
        ))}
      </View>
      {plan.note ? (
        <Text kind="caption" tone="lime">
          {plan.note}
        </Text>
      ) : null}
    </Tap>
  );
}

export default function PlansScreen() {
  const router = useRouter();
  const { state, setOffer } = useApp();
  const [choice, setChoice] = useState<Offer>(state.offer ?? "members-day");
  const chosenPlan = PLANS.find((plan) => plan.id === choice);

  function next(offer: Offer | null) {
    setOffer(offer);
    router.push(state.member ? "/skill" : "/sign-in");
  }

  return (
    <Screen
      title="Membership plans"
      subtitle="Prices include tax. Start with a free hour if you're new."
      requireMember={false}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
      footer={
        <ButtonRow>
          <Button label="Later" variant="ghost" onPress={() => next(null)} />
          <Button label={chosenPlan ? `Choose ${chosenPlan.name}` : "Claim free hour"} onPress={() => next(choice)} />
        </ButtonRow>
      }
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="Pick a plan" style={styles.group}>
        <MembersDayCard selected={choice === "members-day"} onPress={() => setChoice("members-day")} />
        {PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} selected={choice === plan.id} onPress={() => setChoice(plan.id)} />
        ))}
      </View>

      <View style={styles.proof}>
        <View style={styles.ratingRow}>
          <View style={styles.stars} aria-hidden>
            {[0, 1, 2, 3, 4].map((index) => (
              <Star key={index} color={color.lime} fill={color.lime} size={16} />
            ))}
          </View>
          <Text kind="label">{`${RATING.score} on ${RATING.source}`}</Text>
          <Text kind="caption" tone="muted">
            {`${RATING.count} reviews`}
          </Text>
        </View>
        {REVIEWS.map((review) => (
          <View key={review.name} style={styles.quote}>
            <Text kind="body">{`“${review.quote}”`}</Text>
            <Text kind="caption" tone="muted">
              {review.name}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[3] },
  card: {
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: color.line,
    overflow: "hidden",
  },
  cardOn: { borderColor: color.lime, backgroundColor: color.selected },
  cardHover: { backgroundColor: color.cardHover },
  dayCard: {},
  dayImage: { width: "100%", height: 132 },
  dayBody: { padding: space[4], gap: space[2] },
  planCard: { padding: space[4], gap: space[2] },
  planName: { flexDirection: "row", alignItems: "center", gap: space[2], flexShrink: 1, flexWrap: "wrap" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: space[2] },
  lines: { gap: space[1] },
  line: { flexDirection: "row", alignItems: "center", gap: space[2] },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: color.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { backgroundColor: color.lime, borderColor: color.lime },
  proof: { marginTop: space[4], gap: space[3] },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" },
  stars: { flexDirection: "row", gap: 2 },
  quote: {
    borderLeftWidth: 3,
    borderLeftColor: color.lime,
    paddingLeft: space[3],
    gap: space[1],
  },
});
