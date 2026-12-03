import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { VENUE_LINE } from "../src/catalog";
import { SummaryCard } from "../src/components/MatchCard";
import { Screen } from "../src/components/Screen";
import { PAY_LINE } from "../src/copy";
import { MOCK_MEMBER } from "../src/member";
import { rankRecommendations, recommendationAt } from "../src/recommend";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function HomeScreen() {
  const router = useRouter();
  const { state, today } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;
  const current = recommendationAt(rankRecommendations(state.profile, today), state.matchIndex);
  const card = state.booking
    ? { title: state.booking.title, reason: state.booking.reason, productId: state.booking.productId }
    : current
      ? { title: current.title, reason: current.reason, productId: current.id }
      : null;

  return (
    <Screen
      title={`Hello, ${name}`}
      subtitle={plan}
      hideBack
      footer={
        <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push("/settings")} style={styles.settings}>
          <Text style={styles.settingsLabel}>Settings</Text>
        </Pressable>
      }
    >
      {card ? <SummaryCard title={card.title} reason={card.reason} productId={card.productId} /> : null}
      <Text accessibilityRole="header" aria-level={2} style={styles.section}>
        Up next
      </Text>
      {state.booking ? (
        <View style={styles.booking}>
          <Text style={styles.bookingTitle}>{state.booking.title}</Text>
          <Text style={styles.bookingLine}>{state.booking.slotLabel}</Text>
          {state.booking.windows.length > 0 ? (
            <Text style={styles.bookingLine}>{state.booking.windows.join(" · ")}</Text>
          ) : null}
          <Text style={styles.bookingLine}>{VENUE_LINE}</Text>
          <Text style={styles.bookingLine}>{PAY_LINE}</Text>
        </View>
      ) : (
        <Text style={styles.empty}>Nothing booked yet.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    color: theme.text,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 42,
    marginTop: 8,
  },
  booking: {
    backgroundColor: theme.card,
    borderColor: theme.line,
    borderWidth: 2,
    borderRadius: theme.radius,
    padding: 16,
    gap: 6,
  },
  bookingTitle: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
  bookingLine: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
  empty: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
  settings: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsLabel: {
    color: theme.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
});
