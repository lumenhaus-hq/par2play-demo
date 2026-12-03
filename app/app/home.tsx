import { useRouter } from "expo-router";
import { VENUE_LINE } from "../src/catalog";
import { PAY_LINE } from "../src/copy";
import { MOCK_MEMBER } from "../src/member";
import { photos } from "../src/photos";
import { rankRecommendations, recommendationAt } from "../src/recommend";
import { useApp } from "../src/state";
import { Button, Card, Screen, Text } from "../src/ui";

const imageFor = {
  bay: photos.green,
  lessons: photos.iron,
  "swing-evaluation": photos.swing,
  juniors: photos.swing,
  events: photos.green,
  "members-day": photos.green,
} as const;

export default function HomeScreen() {
  const router = useRouter();
  const { state, today } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
  const current = recommendationAt(rankRecommendations(state.profile, today), state.matchIndex);
  const booking = state.booking;

  return (
    <Screen
      title={`Hello, ${name}`}
      subtitle={plan}
      hideBack
      footer={<Button label="Settings" variant="ghost" onPress={() => router.push("/settings")} />}
    >
      {current ? (
        <Card image={imageFor[current.id]}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            {current.title}
          </Text>
          <Text kind="body" tone="muted">
            {current.reason}
          </Text>
        </Card>
      ) : null}
      <Text kind="title" accessibilityRole="header" aria-level={2}>
        Up next
      </Text>
      {booking ? (
        <Card image={imageFor[booking.productId]}>
          <Text kind="heading">{booking.title}</Text>
          <Text kind="body">{booking.slotLabel}</Text>
          {booking.windows.length > 0 ? <Text kind="body" tone="muted">{booking.windows.join(" · ")}</Text> : null}
          <Text kind="body" tone="muted">
            {VENUE_LINE}
          </Text>
          <Text kind="label">{booking.productId === "members-day" ? "FREE" : PAY_LINE}</Text>
        </Card>
      ) : (
        <Text kind="body" tone="muted">
          Nothing booked yet.
        </Text>
      )}
    </Screen>
  );
}
