import { useRouter } from "expo-router";
import { RefreshCw } from "lucide-react-native";
import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { confirmTarget } from "../src/book-routes";
import { daysToNext, homeStats, minutesByDay, sortSessions } from "../src/dashboard";
import { selection } from "../src/haptics";
import { MOCK_MEMBER } from "../src/member";
import { EVENTS_PHONE, EVENTS_TEL, SOCIALS, type Social } from "../src/socials";
import { useApp } from "../src/state";
import { BayHourBar, BottomNav, Button, PhotoCard, PointsWallet, Screen, SectionHeader, StatRow, StatsPanel, Tap, Text } from "../src/ui";
import { color, radius, space } from "../src/ui/tokens";
import { sampleLesson, upcomingFromBooking } from "../src/upcoming";

export default function MembersScreen() {
  const router = useRouter();
  const { state, today } = useApp();
  const [flipped, setFlipped] = useState(false);
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const booking = state.booking;
  const items = sortSessions([...(booking && !booking.attended ? [upcomingFromBooking(booking, today)] : []), sampleLesson(state.profile, today)]);
  const stats = homeStats(items, booking, today);

  const act = (social: Social) => {
    const action = social.action;
    switch (action.kind) {
      case "book":
        router.push(confirmTarget(action.product));
        return;
      case "call":
        void Linking.openURL(EVENTS_TEL);
        return;
      default: {
        const never: never = action;
        return never;
      }
    }
  };

  return (
    <Screen
      kicker="Members area"
      title="Keep your streak alive"
      hideBack
      headerRight={<PointsWallet points={points} onPress={() => router.push("/settings")} />}
      edgeFooter
      footer={<BottomNav active="members" />}
    >
      <View style={styles.top}>
        <View style={styles.statsHead}>
          <Text kind="heading" accessibilityRole="header" aria-level={2}>
            Your booking stats
          </Text>
          <Tap
            accessibilityRole="button"
            aria-pressed={flipped}
            accessibilityState={{ selected: flipped }}
            onPress={() => {
              selection();
              setFlipped(!flipped);
            }}
            lift={1}
            style={[styles.flipAll, flipped ? styles.flipAllOn : styles.flipAllOff]}
            hoverStyle={flipped ? styles.flipAllOnHover : styles.flipAllOffHover}
          >
            <RefreshCw color={flipped ? color.lime : color.onLime} size={16} strokeWidth={2.6} />
            <Text kind="label" tone={flipped ? "ink" : "onLime"}>
              {flipped ? "Show stats" : "Flip all stats"}
            </Text>
          </Tap>
        </View>
        <StatsPanel days={minutesByDay(items, today)} stats={stats} daysToNext={daysToNext(items, today)} next={items[0]} flipped={flipped} />
        <BayHourBar points={points} flipped={flipped} />
        <StatRow stats={stats} points={points} flipped={flipped} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Upcoming events & socials" />
        {SOCIALS.map((social) => (
          <PhotoCard
            key={social.id}
            image={social.image}
            pill={social.tag}
            eyebrow={social.when}
            title={social.title}
            features={social.features}
          >
            <Text kind="body" tone="muted">
              {social.line}
            </Text>
            <Button
              label={social.action.label}
              variant={social.action.kind === "book" ? "primary" : "secondary"}
              onPress={() => act(social)}
            />
          </PhotoCard>
        ))}
        <Text kind="caption" tone="muted" align="center">
          {`Dates and packages come from the events team: ${EVENTS_PHONE}.`}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: space[4] },
  statsHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  flipAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    minHeight: 44,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  flipAllOff: { backgroundColor: color.lime, borderColor: color.lime },
  flipAllOffHover: { backgroundColor: color.limeHover, borderColor: color.limeHover },
  flipAllOn: { backgroundColor: color.onLime, borderColor: color.lime },
  flipAllOnHover: { backgroundColor: color.card, borderColor: color.lime },
  section: { marginTop: space[5], gap: space[4] },
});
