import { useRouter } from "expo-router";
import { useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { confirmTarget } from "../src/book-routes";
import { addToCalendar } from "../src/calendar";
import { MILESTONES } from "../src/copy";
import {
  bookedBanter,
  EMPTY_HERO,
  FREE_HOUR_POINTS,
  LEADERBOARD,
  MILESTONE_CUTOUT,
  moveBanter,
  planFacts,
  priceFact,
  tipFor,
  WHATS_ON,
} from "../src/home-content";
import { MOCK_MEMBER } from "../src/member";
import { isCheckoutId } from "../src/offers";
import { photos } from "../src/photos";
import { formatPoints, pointsToDollars } from "../src/points";
import type { Profile } from "../src/profile";
import { recommendationsFor } from "../src/recommend";
import { useApp } from "../src/state";
import type { Booking } from "../src/storage";
import { BottomNav, PointsWallet, Rise, Screen, Tap, Text } from "../src/ui";
import { BookedHero, EmptyHero, MoveHero } from "../src/ui/HomeHero";
import { CoachTip, LeaderboardTeaser, PlanRow, Progress, WhatsOn } from "../src/ui/HomeSections";
import { heroFor } from "../src/ui/RecommendationStack";
import { color, radius, space } from "../src/ui/tokens";
import { upcomingFromBooking } from "../src/upcoming";

const EVENT_PHOTOS: Record<(typeof WHATS_ON)[number]["id"], number> = {
  league: photos.launch,
  parties: photos.party,
};

/** Nothing answered during onboarding: every question was skipped. */
function isFresh(profile: Profile): boolean {
  return (
    profile.intent === null &&
    profile.experience === null &&
    profile.handicap === null &&
    profile.focus.length === 0 &&
    profile.company === null
  );
}

function openSitePage(path: string) {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  const root = window.location.href.split("/app/")[0];
  void Linking.openURL(`${root}/${path}`);
}

export default function HomeScreen() {
  const router = useRouter();
  const { state, today, setMatchIndex, book, cancelBooking } = useApp();
  const [undo, setUndo] = useState<Booking | null>(null);
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const booking = state.booking;
  const picks = recommendationsFor(state.profile, today, state.offer);
  const next = picks[0] ?? null;
  const plan = planFacts(state.offer);
  const tip = tipFor(today);

  function hero() {
    if (booking) {
      const item = upcomingFromBooking(booking, today);
      const note = [
        booking.earnedPoints ? `+${formatPoints(booking.earnedPoints)} pts earned` : null,
        booking.redeemedPoints ? `${formatPoints(booking.redeemedPoints)} pts used` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      return (
        <BookedHero
          item={item}
          banter={bookedBanter(booking.productId)}
          note={note || undefined}
          onCalendar={() => addToCalendar(item)}
          onCancel={() => {
            setUndo(booking);
            cancelBooking();
          }}
        />
      );
    }
    if (isFresh(state.profile) || !next) {
      return (
        <EmptyHero
          headline={EMPTY_HERO.headline}
          line={EMPTY_HERO.line}
          onBook={() => router.push(confirmTarget("bay"))}
          onLevel={() => router.push("/skill")}
        />
      );
    }
    return (
      <MoveHero
        title={next.title}
        price={priceFact(next.id)}
        reason={next.reason}
        banter={moveBanter(next.id)}
        image={heroFor[next.id]}
        primary={next.buttonLabel}
        onPrimary={() => {
          setMatchIndex(0);
          router.push(isCheckoutId(next.id) ? confirmTarget(next.id) : "/book");
        }}
        onMore={() => router.push("/match")}
      />
    );
  }

  return (
    <Screen
      title={`Hey ${name}`}
      titleKind="title"
      hideBack
      headerRight={<PointsWallet points={points} />}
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
      <Rise key={booking ? "booked" : "open"} distance={16}>
        {hero()}
      </Rise>

      {undo ? (
        <View style={styles.undo}>
          <Text kind="body" tone="muted">{`${undo.title} cancelled.`}</Text>
          <Tap
            accessibilityRole="button"
            accessibilityLabel="Undo"
            onPress={() => {
              book(undo);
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

      <PlanRow name={plan.name} price={plan.price} line={plan.line} onPress={() => router.push("/plans")} />

      <Progress
        streakWeeks={booking ? 1 : 0}
        milestones={MILESTONES.map((label, index) => ({
          label,
          cutout: MILESTONE_CUTOUT[label],
          done: index === 0 && booking !== null,
        }))}
        points={points}
        freeHourPoints={FREE_HOUR_POINTS}
        dollarsOff={pointsToDollars(points)}
      />

      <CoachTip coach={tip.coach} tip={tip.tip} image={photos.grip} />

      <WhatsOn
        items={WHATS_ON.map((item) => ({ ...item, image: EVENT_PHOTOS[item.id] }))}
        onOpen={(id) => {
          const item = WHATS_ON.find((entry) => entry.id === id);
          if (item) openSitePage(item.path);
        }}
      />

      <LeaderboardTeaser board={LEADERBOARD.board} empty={LEADERBOARD.empty} />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
