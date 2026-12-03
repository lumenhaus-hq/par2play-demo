import { useRouter } from "expo-router";
import { useState } from "react";
import { confirmTarget } from "../../src/book-routes";
import { LESSONS_COPY } from "../../src/booking-content";
import { CATALOG } from "../../src/catalog";
import { Button, ButtonRow, Card, Screen, Tabs, Text } from "../../src/ui";
import { BookTabs } from "../../src/ui/BookTabs";
import { OfferStory } from "../../src/ui/OfferStory";

const MODES = [
  { id: "single", label: "1 Lesson" },
  { id: "pack", label: "10 Pack" },
] as const;

type Mode = (typeof MODES)[number]["id"];

export default function LessonsBookScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("pack");
  const pack = mode === "pack";
  const price = pack ? CATALOG.lessons.packAmount : CATALOG.lessons.amount;
  const save = Math.round(((CATALOG.lessons.amount * 10 - CATALOG.lessons.packAmount) / (CATALOG.lessons.amount * 10)) * 100);

  return (
    <Screen
      title={LESSONS_COPY.title}
      subtitle={LESSONS_COPY.eyebrow}
      onBack={() => router.replace("/book")}
      belowTitle={<BookTabs active="lessons" />}
      footer={
        <ButtonRow>
          <Button label="Back" variant="secondary" onPress={() => router.replace("/book")} />
          <Button label="Pick a time" onPress={() => router.push(confirmTarget("lessons", mode))} />
        </ButtonRow>
      }
    >
      <Card>
        <Tabs value={mode} options={MODES} onChange={setMode} />
        <Text kind="display">{`$${price}`}</Text>
        <Text kind="body" tone="muted">
          {pack
            ? `${CATALOG.lessons.packCount} private lessons. Save ${save}%.`
            : `${CATALOG.lessons.minutes} minutes with a PGA professional.`}
        </Text>
      </Card>
      <OfferStory lead={LESSONS_COPY.lead} factsHeading="How a lesson works" facts={LESSONS_COPY.facts} get={LESSONS_COPY.get} />
    </Screen>
  );
}
