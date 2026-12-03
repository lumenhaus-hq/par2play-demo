import { useRouter } from "expo-router";
import { useState } from "react";
import { confirmTarget } from "../../src/book-routes";
import { JUNIORS_COPY } from "../../src/booking-content";
import { CATALOG } from "../../src/catalog";
import { Button, ButtonRow, Card, Screen, Tabs, Text } from "../../src/ui";
import { BookTabs } from "../../src/ui/BookTabs";
import { OfferStory } from "../../src/ui/OfferStory";

const PLANS = [
  { id: "once", label: "Once a week" },
  { id: "twice", label: "Twice a week" },
] as const;

type Plan = (typeof PLANS)[number]["id"];

export default function JuniorsBookScreen() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>("twice");
  const price = plan === "twice" ? CATALOG.juniors.twiceAmount : CATALOG.juniors.amount;
  const cadence = plan === "twice" ? "Twice a week" : "Once a week";

  return (
    <Screen
      title={JUNIORS_COPY.title}
      subtitle={JUNIORS_COPY.eyebrow}
      onBack={() => router.replace("/book")}
      belowTitle={<BookTabs active="juniors" />}
      footer={
        <ButtonRow>
          <Button label="Back" variant="secondary" onPress={() => router.replace("/book")} />
          <Button label="Pick a time" onPress={() => router.push(confirmTarget("juniors", plan))} />
        </ButtonRow>
      }
    >
      <Card>
        <Tabs value={plan} options={PLANS} onChange={setPlan} />
        <Text kind="display">{`$${price}/mo`}</Text>
        <Text kind="body" tone="muted">
          {`${cadence}. One hour each session. Clubs on hand.`}
        </Text>
      </Card>
      <OfferStory
        lead={JUNIORS_COPY.lead}
        factsHeading="How junior golf works"
        facts={JUNIORS_COPY.facts}
        get={JUNIORS_COPY.get}
      />
    </Screen>
  );
}
