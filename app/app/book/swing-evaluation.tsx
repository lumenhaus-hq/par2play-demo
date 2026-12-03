import { useRouter } from "expo-router";
import { confirmTarget } from "../../src/book-routes";
import { SWING_COPY } from "../../src/booking-content";
import { CATALOG } from "../../src/catalog";
import { Button, ButtonRow, Card, Screen, Text } from "../../src/ui";
import { BookTabs } from "../../src/ui/BookTabs";
import { OfferStory } from "../../src/ui/OfferStory";

export default function SwingEvaluationBookScreen() {
  const router = useRouter();
  return (
    <Screen
      title={SWING_COPY.title}
      subtitle={SWING_COPY.eyebrow}
      onBack={() => router.replace("/book")}
      belowTitle={<BookTabs active="swing-evaluation" />}
      footer={
        <ButtonRow>
          <Button label="Back" variant="secondary" onPress={() => router.replace("/book")} />
          <Button label="Pick a time" onPress={() => router.push(confirmTarget("swing-evaluation"))} />
        </ButtonRow>
      }
    >
      <Card>
        <Text kind="display">{`$${CATALOG.swingEvaluation.amount}`}</Text>
        <Text kind="body" tone="muted">
          {`${CATALOG.swingEvaluation.minutes} minutes on the Full Swing cameras.`}
        </Text>
      </Card>
      <OfferStory lead={SWING_COPY.lead} factsHeading="How a swing evaluation works" facts={SWING_COPY.facts} get={SWING_COPY.get} />
    </Screen>
  );
}
