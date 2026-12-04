import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { confirmTarget } from "../src/book-routes";
import {
  defaultDay,
  greetingFor,
  kindLine,
  priceLine,
  sameDay,
  sortSessions,
  weekStrip,
} from "../src/dashboard";
import { CATALOG } from "../src/catalog";
import { MOCK_MEMBER } from "../src/member";
import { offerFeatures, sessionFeatures } from "../src/features";
import { journeyFor } from "../src/journey";
import { isCheckoutId } from "../src/offers";
import { photos } from "../src/photos";
import { formatPoints } from "../src/points";
import { recommendationAt, recommendationsFor, type Recommendation } from "../src/recommend";
import { useApp } from "../src/state";
import type { Booking } from "../src/storage";
import {
  BottomNav,
  Button,
  Card,
  ForYouRail,
  PhotoCard,
  PointsWallet,
  Screen,
  SectionHeader,
  SessionCard,
  Tap,
  Text,
  WeekStrip,
} from "../src/ui";
import { JourneyTracker } from "../src/ui/JourneyTracker";
import { heroFor } from "../src/ui/RecommendationStack";
import { color, radius, space } from "../src/ui/tokens";
import { sampleLesson, upcomingFromBooking, weekdayShort, type Upcoming } from "../src/upcoming";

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

export default function HomeScreen() {
  const router = useRouter();
  const { state, today, setMatchIndex, book, cancelBooking, checkIn } = useApp();
  const [sampleOn, setSampleOn] = useState(true);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [picked, setPicked] = useState<Date | null>(null);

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
      onCheckIn: () => checkIn("booking"),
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
      },
    });
  }
  const items = sortSessions(sessions.map((session) => session.item));
  const day = picked ?? defaultDay(items, today);
  const onDay = sessions.find((session) => sameDay(session.item.date, day));

  const open = (item: Recommendation) => {
    setMatchIndex(Math.max(0, all.findIndex((entry) => entry.id === item.id)));
    router.push(isCheckoutId(item.id) ? confirmTarget(item.id) : "/book");
  };

  return (
    <Screen
      kicker={`${greetingFor(today)}, ${name}`}
      title="Ready for your next stage?"
      hideBack
      headerRight={<PointsWallet points={points} onPress={() => router.push("/settings")} />}
      edgeFooter
      footer={<BottomNav active="home" />}
    >
      <JourneyTracker
        journey={journey}
        look={state.profile.look ?? "him"}
        skin={state.profile.skin}
        rhythm={state.profile.rhythm}
        onBook={() => router.push(confirmTarget(journey.nextBooking.product, journey.nextBooking.variant))}
      />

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
