import { useRouter } from "expo-router";
import { useState } from "react";
import { confirmTarget } from "../../src/book-routes";
import { MEMBERSHIP_COPY } from "../../src/booking-content";
import { CATALOG } from "../../src/catalog";
import { Button, ButtonRow, Card, Screen, Tabs, Text } from "../../src/ui";
import { BookTabs } from "../../src/ui/BookTabs";
import { OfferStory } from "../../src/ui/OfferStory";

const PERIODS = [
  { id: "month", label: "Monthly" },
  { id: "year", label: "Year" },
] as const;

type Period = (typeof PERIODS)[number]["id"];

export default function MembershipBookScreen() {
  const router = useRouter();
  const [period, setPeriod] = useState<Period>("month");
  const price = period === "year" ? CATALOG.membership.yearAmount : CATALOG.membership.amount;
  const unit = period === "year" ? "/yr" : "/mo";

  return (
    <Screen
      title={MEMBERSHIP_COPY.title}
      subtitle={MEMBERSHIP_COPY.eyebrow}
      onBack={() => router.replace("/book")}
      belowTitle={<BookTabs active="membership" />}
      footer={
        <ButtonRow>
          <Button label="Back" variant="secondary" onPress={() => router.replace("/book")} />
          <Button label="Pick a time" onPress={() => router.push(confirmTarget("membership", period))} />
        </ButtonRow>
      }
    >
      <Card>
        <Tabs value={period} options={PERIODS} onChange={setPeriod} />
        <Text kind="display">{`$${price}${unit}`}</Text>
        <Text kind="body" tone="muted">
          {CATALOG.membership.access}. Members price.
        </Text>
      </Card>
      <OfferStory
        lead={MEMBERSHIP_COPY.lead}
        factsHeading="How membership works"
        facts={MEMBERSHIP_COPY.facts}
        get={MEMBERSHIP_COPY.get}
      />
    </Screen>
  );
}
