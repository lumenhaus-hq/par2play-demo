import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { confirmTarget } from "../src/book-routes";
import { defaultDay, greetingFor, homeStats, kindLine, minutesByDay, priceLine, sameDay, sortSessions, weekStrip } from "../src/dashboard";
import { CATALOG } from "../src/catalog";
import { MOCK_MEMBER } from "../src/member";
import { offerFeatures, sessionFeatures } from "../src/features";
import { journeyFor, streakFor } from "../src/journey";
import { isCheckoutId } from "../src/offers";
import { photos } from "../src/photos";
import { DEFAULT_LOOK } from "../src/profile";
import { formatPoints } from "../src/points";
import { recommendationAt, recommendationsFor, type Recommendation } from "../src/recommend";
import { useApp } from "../src/state";
import type { Booking } from "../src/storage";
import {
  BayHourBar,
  BottomNav,
  Button,
  Card,
  ForYouRail,
  PhotoCard,
  PointsWallet,
  Screen,
  SectionHeader,
  SessionCard,
  StatRow,
  StatsPanel,
  Tabs,
  Tap,
  Text,
  WeekStrip,
} from "../src/ui";
import { JourneyTracker } from "../src/ui/JourneyTracker";
import { heroFor } from "../src/ui/RecommendationStack";
import { color, radius, space } from "../src/ui/tokens";
import { sampleLesson, upcomingFromBooking, weekdayShort, type Upcoming } from "../src/upcoming";

type Tab = "progress" | "upcoming";
const TABS: readonly { id: Tab; label: string }[] = [
  { id: "progress", label: "Progress" },
  { id: "upcoming", label: "Upcoming" },
];

type Undo = { kind: "sample" } | { kind: "booking"; booking: Booking };
type Session = {
  item: Upcoming;
  image: number;
  noun: string;
  note?: string;
  earned: number;
  onCancel: () => void;
  onCheckIn: () => void;
};

function one(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

export default function HomeScreen() {
  const router = useRouter();
  const reserved = one(useLocalSearchParams<{ reserved?: string }>().reserved);
  const { state, today, setMatchIndex, book, cancelBooking, checkIn } = useApp();
  const [sampleOn, setSampleOn] = useState(true);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [picked, setPicked] = useState<Date | null>(null);
  const [tab, setTab] = useState<Tab>("progress");
  const [fresh, setFresh] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const settled = useCallback(() => setFresh(false), []);

  useEffect(() => {
    if (!reserved) return;
    setToast(`Reserved for ${reserved}`);
    setTab("progress");
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [reserved]);

  const name = state.member?.name ?? MOCK_MEMBER.name;
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const booking = state.booking?.attended ? null : state.booking;
  const sample = sampleLesson(state.profile, today);
  const journey = journeyFor(name, state.profile, state.attended);

  const all = recommendationsFor(state.profile, today, state.offer);
  const picks = all.filter((item) => item.id !== booking?.productId);
  const top = recommendationAt(picks, state.matchIndex);

  const sessions: Session[] = [];
  if (booking) {
    sessions.push({
      item: upcomingFromBooking(booking, today),
      image: heroFor[booking.productId],
      noun: booking.productId === "lessons" ? "lesson" : "booking",
      note: [
        booking.earnedPoints ? `+${formatPoints(booking.earnedPoints)} pts earned` : null,
        booking.redeemedPoints ? `${formatPoints(booking.redeemedPoints)} pts used` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      earned: booking.earnedPoints ?? 0,
      onCancel: () => {
        setUndo({ kind: "booking", booking });
        cancelBooking();
      },
      onCheckIn: () => {
        checkIn("booking");
        setFresh(true);
        setTab("progress");
      },
    });
  }
  if (sampleOn) {
    sessions.push({
      item: sample,
      image: photos.coach,
      noun: "lesson",
      earned: CATALOG.lessons.amount,
      onCancel: () => {
        setUndo({ kind: "sample" });
        setSampleOn(false);
      },
      onCheckIn: () => {
        setSampleOn(false);
        checkIn("sample");
        setFresh(true);
        setTab("progress");
      },
    });
  }
  const items = sortSessions(sessions.map((session) => session.item));
  const day = picked ?? defaultDay(items, today);
  const onDay = sessions.find((session) => sameDay(session.item.date, day));
  const booked = homeStats(items, state.booking, today);
  // Check-ins carry no date yet, so one counts toward this week's run.
  const stats = { ...booked, weeksInARow: state.attended > 0 ? Math.max(1, booked.weeksInARow) : booked.weeksInARow };
  const streak = streakFor(stats.weeksInARow, state.attended, name);

  const open = (item: Recommendation) => {
    setMatchIndex(
      Math.max(
        0,
        all.findIndex((entry) => entry.id === item.id),
      ),
    );
    router.push(isCheckoutId(item.id) ? confirmTarget(item.id) : "/book");
  };

  return (
    <Screen
      title={`${greetingFor(today)}, ${name}`}
      accent={name}
      hideBack
      headerRight={<PointsWallet points={points} onPress={() => router.push("/settings")} />}
      edgeFooter
      footer={<BottomNav active="home" />}
      titleKind="title"
      scrollKey={tab}
      belowTitle={<Tabs value={tab} options={TABS} onChange={setTab} />}
    >
      {toast ? (
        <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.toast}>
          <Text kind="label" tone="onLime">
            {toast}
          </Text>
        </View>
      ) : null}
      {tab === "progress" ? (
        <JourneyTracker
          journey={journey}
          streak={streak}
          look={state.profile.look ?? DEFAULT_LOOK}
          skin={state.profile.skin}
          rhythm={state.profile.rhythm}
          fresh={fresh}
          notice={toast !== null}
          onCelebrated={settled}
          onBook={() => router.push(confirmTarget(journey.nextBooking.product, journey.nextBooking.variant))}
        />
      ) : (
        <View style={styles.upcoming}>
          <View style={styles.stats}>
            <StatsPanel days={minutesByDay(items, today)} stats={stats} next={items[0]} />
            <BayHourBar points={points} />
            <StatRow stats={stats} points={points} />
          </View>
          <View style={styles.section}>
            <SectionHeader title="Upcoming lessons" />
            <WeekStrip days={weekStrip(today, 14)} value={day} booked={items.map((item) => item.date)} onChange={setPicked} />
          </View>
          {onDay ? (
            <SessionCard
              item={onDay.item}
              image={onDay.image}
              noun={onDay.noun}
              note={onDay.note}
              features={sessionFeatures(onDay.item, onDay.earned)}
              onCancel={onDay.onCancel}
              onCheckIn={onDay.onCheckIn}
            />
          ) : items.length === 0 && top ? (
            <PhotoCard
              image={heroFor[top.id]}
              pill="Top pick for you"
              eyebrow={kindLine(top.id)}
              title={top.title}
              meta={priceLine(top.id)}
              features={offerFeatures(top.id, points)}
            >
              <Text kind="body" tone="muted">
                {top.reason}
              </Text>
              <Button label={top.buttonLabel} onPress={() => open(top)} />
            </PhotoCard>
          ) : (
            <Card>
              <Text kind="heading">{`Nothing booked on ${weekdayShort(day)} ${day.getDate()}`}</Text>
              <Text kind="body" tone="muted">
                Grab a bay and get some swings in.
              </Text>
              <Button label="Book a Bay" variant="secondary" onPress={() => router.push(confirmTarget("bay"))} />
            </Card>
          )}

          {undo ? (
            <View style={styles.undo}>
              <Text kind="body" tone="muted">
                {undo.kind === "sample" ? `Lesson with ${sample.coach} cancelled.` : `${undo.booking.title} cancelled.`}
              </Text>
              <Tap
                accessibilityRole="button"
                onPress={() => {
                  if (undo.kind === "sample") setSampleOn(true);
                  else book(undo.booking);
                  setUndo(null);
                }}
                style={styles.undoButton}
                hoverStyle={styles.undoHover}
              >
                <Text kind="label" tone="lime">
                  Undo
                </Text>
              </Tap>
            </View>
          ) : null}
        </View>
      )}

      {picks.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Recommended for you" action="See all" onAction={() => router.push("/match")} />
          <ForYouRail items={picks} points={points} onOpen={open} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: space[5], gap: space[3] },
  upcoming: { gap: space[3] },
  stats: { gap: space[3] },
  toast: {
    alignSelf: "flex-start",
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  undo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    paddingLeft: space[4],
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
  },
  undoButton: { minHeight: 48, paddingHorizontal: space[4], justifyContent: "center", borderRadius: radius.control },
  undoHover: { backgroundColor: color.ghostHover },
});
