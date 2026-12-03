import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { HOURS_LABEL, VENUE_LINE } from "../src/catalog";
import { MILESTONES, PAY_LINE } from "../src/copy";
import { MOCK_MEMBER } from "../src/member";
import { recommendationAt, recommendationsFor } from "../src/recommend";
import { useApp } from "../src/state";
import { confirmTarget } from "../src/book-routes";
import { isCheckoutId } from "../src/offers";
import { formatPoints } from "../src/points";
import { BottomNav, Button, Card, PointsWallet, Screen, Tabs, Text } from "../src/ui";
import { heroFor as imageFor } from "../src/ui/RecommendationStack";
import { color, space } from "../src/ui/tokens";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function HomeScreen() {
  const router = useRouter();
  const { state, today, setMatchIndex } = useApp();
  const [tab, setTab] = useState<TabId>("overview");
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const booking = state.booking;
  const all = recommendationsFor(state.profile, today, state.offer);
  const picks = all.filter((item) => item.id !== booking?.productId);
  const current = booking ? (picks[0] ?? null) : recommendationAt(picks, state.matchIndex);

  return (
    <Screen
      title={`Hello ${name}`}
      hideBack
      headerRight={<PointsWallet points={points} onPress={() => setTab("activity")} />}
      belowTitle={<Tabs value={tab} options={TABS} onChange={setTab} />}
      edgeFooter
      footer={
        <BottomNav
          active="home"
          onHome={() => undefined}
          onBook={() => router.push("/book")}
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
            <Card image={imageFor[current.id]}>
              <Text kind="caption" tone="muted">
                {booking ? "Next up for you" : "Top pick for you"}
              </Text>
              <Text kind="heading" accessibilityRole="header" aria-level={2}>
                {current.title}
              </Text>
              <Text kind="body" tone="muted">
                {current.reason}
              </Text>
              <Button
                label={current.buttonLabel}
                onPress={() => {
                  setMatchIndex(Math.max(0, all.findIndex((item) => item.id === current.id)));
                  router.push(isCheckoutId(current.id) ? confirmTarget(current.id) : "/book");
                }}
              />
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
              {booking.earnedPoints || booking.redeemedPoints ? (
                <Text kind="caption" tone="lime">
                  {[
                    booking.earnedPoints ? `+${formatPoints(booking.earnedPoints)} pts earned` : null,
                    booking.redeemedPoints ? `${formatPoints(booking.redeemedPoints)} pts used` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              ) : null}
              <Text kind="label">{booking.productId === "members-day" ? "Free · first visit" : PAY_LINE}</Text>
            </Card>
          ) : (
            <Card>
              <Text kind="body" tone="muted">
                No sessions booked.
              </Text>
              <Button label="See recommendations" variant="secondary" onPress={() => router.push("/match")} />
            </Card>
          )}
        </>
      ) : (
        <>
          <Card>
            <Text kind="caption" tone="muted">
              Points wallet
            </Text>
            <Text kind="display" tone="lime">{`${formatPoints(points)} pts`}</Text>
            <Text kind="body" tone="muted">
              Earn a point for every dollar you pay. Use them 1:1 at checkout.
            </Text>
          </Card>
          <Card>
            <Text kind="caption" tone="muted">
              Activity
            </Text>
            <Text kind="heading" accessibilityRole="header" aria-level={2}>
              Your milestones
            </Text>
            <View style={styles.milestones}>
              {MILESTONES.map((label, index) => {
                const done = index === 0 && booking !== null;
                return (
                  <View key={label} style={styles.milestone}>
                    <View style={[styles.dot, done && styles.dotOn]} />
                    <Text kind="body" tone={done ? "ink" : "muted"}>
                      {label}
                    </Text>
                  </View>
                );
              })}
            </View>
            <Text kind="body" tone="muted">
              {booking
                ? `Booked: ${booking.title}, ${booking.slotLabel}${booking.remind ? ". Reminder on." : "."}`
                : "Book your first session to tick off your first swing."}
            </Text>
          </Card>
          <Card>
            <Text kind="heading">Somerset</Text>
            <Text kind="body" tone="muted">
              {`${VENUE_LINE}. Open ${HOURS_LABEL}.`}
            </Text>
            <View style={styles.row}>
              <Button label="See membership plans" variant="secondary" onPress={() => router.push("/plans")} />
            </View>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: space[2] },
  milestones: { gap: space[2], marginTop: space[1] },
  milestone: { flexDirection: "row", alignItems: "center", gap: space[3] },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: color.muted },
  dotOn: { backgroundColor: color.lime, borderColor: color.lime },
});
