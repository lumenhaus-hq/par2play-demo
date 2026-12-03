import { useRouter } from "expo-router";
import { BOOK_TABS } from "../../src/booking-content";
import { CATALOG, VENUE_LINE } from "../../src/catalog";
import { photos } from "../../src/photos";
import { BottomNav, Button, Card, Screen, Text } from "../../src/ui";
import { BookTabs } from "../../src/ui/BookTabs";

const blurb: Record<(typeof BOOK_TABS)[number]["id"], string> = {
  membership: `Unlimited Practice · $${CATALOG.membership.amount}/mo`,
  lessons: `${CATALOG.lessons.minutes}-minute lesson · $${CATALOG.lessons.amount}`,
  "swing-evaluation": `${CATALOG.swingEvaluation.minutes} minutes · $${CATALOG.swingEvaluation.amount}`,
  juniors: `From $${CATALOG.juniors.amount}/mo`,
};

const imageFor = {
  membership: photos.green,
  lessons: photos.iron,
  "swing-evaluation": photos.swing,
  juniors: photos.swing,
} as const;

export default function BookHubScreen() {
  const router = useRouter();
  return (
    <Screen
      title="Book"
      subtitle="Earn and redeem points when you reserve."
      hideBack
      belowTitle={<BookTabs active="hub" />}
      edgeFooter
      footer={
        <BottomNav
          active="match"
          onHome={() => router.replace("/home")}
          onMatch={() => undefined}
          onSettings={() => router.push("/settings")}
        />
      }
    >
      <Card image={photos.green}>
        <Text kind="caption" tone="muted">
          Somerset
        </Text>
        <Text kind="heading" accessibilityRole="header" aria-level={2}>
          What are you booking?
        </Text>
        <Text kind="body" tone="muted">
          {VENUE_LINE}
        </Text>
      </Card>
      {BOOK_TABS.map((tab) => (
        <Card key={tab.id} image={imageFor[tab.id]} chips={[blurb[tab.id]]}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            {tab.label}
          </Text>
          <Button label={`Open ${tab.label}`} variant="secondary" onPress={() => router.push(tab.href)} />
        </Card>
      ))}
    </Screen>
  );
}
