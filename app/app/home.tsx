import { useRouter } from "expo-router";
import { UserRound } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { CATALOG, VENUE_LINE } from "../src/catalog";
import { PAY_LINE } from "../src/copy";
import { MOCK_MEMBER } from "../src/member";
import { photos } from "../src/photos";
import { rankRecommendations, recommendationAt } from "../src/recommend";
import { useApp } from "../src/state";
import { BottomNav, Button, Card, Screen, Tabs, Text } from "../src/ui";
import { color, space } from "../src/ui/tokens";

const imageFor = {
  bay: photos.green,
  lessons: photos.iron,
  "swing-evaluation": photos.swing,
  juniors: photos.swing,
  events: photos.green,
  "members-day": photos.green,
} as const;

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function HomeScreen() {
  const router = useRouter();
  const { state, today } = useApp();
  const [tab, setTab] = useState<TabId>("overview");
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
  const current = recommendationAt(rankRecommendations(state.profile, today), state.matchIndex);
  const booking = state.booking;

  return (
    <Screen
      title={`Hello ${name}`}
      hideBack
      headerRight={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => router.push("/settings")}
          style={styles.avatar}
        >
          <UserRound color={color.onLime} size={22} strokeWidth={2.4} />
        </Pressable>
      }
      belowTitle={<Tabs value={tab} options={TABS} onChange={setTab} />}
      edgeFooter
      footer={
        <BottomNav
          active="home"
          onHome={() => undefined}
          onMatch={() => router.push(current ? "/book" : "/match")}
          onSettings={() => router.push("/settings")}
        />
      }
    >
      {tab === "overview" ? (
        <>
          <Card>
            <Text kind="caption" tone="muted">
              Your plan
            </Text>
            <Text kind="heading" accessibilityRole="header" aria-level={2}>
              {plan}
            </Text>
            <Text kind="body" tone="muted">
              {VENUE_LINE}
            </Text>
          </Card>

          {current ? (
            <Card image={imageFor[current.id]} chips={[current.buttonLabel]}>
              <Text kind="caption" tone="muted">
                Recommended
              </Text>
              <Text kind="heading" accessibilityRole="header" aria-level={2}>
                {current.title}
              </Text>
              <Text kind="body" tone="muted">
                {current.reason}
              </Text>
              <Button label={current.buttonLabel} onPress={() => router.push("/book")} />
            </Card>
          ) : null}

          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            Up next
          </Text>
          {booking ? (
            <Card image={imageFor[booking.productId]}>
              <Text kind="heading">{booking.title}</Text>
              <Text kind="body">{booking.slotLabel}</Text>
              {booking.windows.length > 0 ? (
                <Text kind="body" tone="muted">
                  {booking.windows.join(" · ")}
                </Text>
              ) : null}
              <Text kind="label">{booking.productId === "members-day" ? "FREE" : PAY_LINE}</Text>
            </Card>
          ) : (
            <Card>
              <Text kind="body" tone="muted">
                Nothing booked yet. Grab a bay or a lesson when you're ready.
              </Text>
              <Button label={CATALOG.bay.buttonLabel} variant="secondary" onPress={() => router.push("/match")} />
            </Card>
          )}
        </>
      ) : (
        <>
          <Card>
            <Text kind="caption" tone="muted">
              Activity
            </Text>
            <Text kind="heading" accessibilityRole="header" aria-level={2}>
              This week in the bay
            </Text>
            <Text kind="body" tone="muted">
              {booking
                ? `${booking.title} · ${booking.slotLabel}${booking.remind ? " · reminder on" : ""}`
                : "No session on the board yet."}
            </Text>
          </Card>
          <Card>
            <Text kind="heading">Somerset</Text>
            <Text kind="body" tone="muted">
              {VENUE_LINE}
            </Text>
            <View style={styles.row}>
              <Button label="Redo onboarding" variant="secondary" onPress={() => router.push("/settings")} />
            </View>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: color.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { marginTop: space[2] },
});
