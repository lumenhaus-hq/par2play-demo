import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { leaderboardSnippet } from "../src/board";
import { confirmTarget } from "../src/book-routes";
import { defaultDay, greetingFor, sameDay, sortSessions } from "../src/dashboard";
import { journeyFor, type BadgeState, type Stage } from "../src/journey";
import { MOCK_MEMBER } from "../src/member";
import { usePrefersReducedMotion } from "../src/motion";
import { isCheckoutId } from "../src/offers";
import { formatPoints } from "../src/points";
import { DEFAULT_LOOK } from "../src/profile";
import { recommendationsFor, type Recommendation } from "../src/recommend";
import { useApp } from "../src/state";
import type { Booking } from "../src/storage";
import { BottomNav, Button, ButtonRow, ForYouRail, PointsWallet, Screen, SectionHeader, Tap, Text } from "../src/ui";
import { HabitWeek } from "../src/ui/HabitWeek";
import { SeasonHero } from "../src/ui/SeasonHero";
import { SkillBadge } from "../src/ui/SkillBadge";
import { color, font, radius, space } from "../src/ui/tokens";
import { compactTime, sampleLesson, upcomingFromBooking, weekdayShort, type Upcoming } from "../src/upcoming";

type Undo = { kind: "sample" } | { kind: "booking"; booking: Booking };
type Session = {
  item: Upcoming;
  noun: string;
  note?: string;
  onCancel: () => void;
  onCheckIn: () => void;
};

function one(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

function shelfOf(stages: readonly Stage[], unlocked: number, stars: number): { stage: Stage; state: BadgeState; stars: number }[] {
  const earned = stages.filter((stage) => stage.index < unlocked);
  const next = stages.find((stage) => stage.index === unlocked);
  const shown: { stage: Stage; state: BadgeState; stars: number }[] = (next ? earned.slice(-4) : earned.slice(-5)).map((stage) => ({
    stage,
    state: "earned",
    stars: stage.index === stages.length - 1 ? stars : 0,
  }));
  if (next) shown.push({ stage: next, state: "locked", stars: 0 });
  return shown;
}

export default function HomeScreen() {
  const router = useRouter();
  const reserved = one(useLocalSearchParams<{ reserved?: string }>().reserved);
  const reduce = usePrefersReducedMotion();
  const { state, today, setMatchIndex, book, cancelBooking, checkIn } = useApp();
  const [sampleOn, setSampleOn] = useState(true);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [picked, setPicked] = useState<Date | null>(null);
  const [played, setPlayed] = useState<Date[]>([]);
  const [pulse, setPulse] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!reserved) return;
    setToast(`Reserved for ${reserved}`);
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [reserved]);

  const name = state.member?.name ?? MOCK_MEMBER.name;
  const points = state.member?.points ?? MOCK_MEMBER.points;
  const booking = state.booking?.attended ? null : state.booking;
  const sample = sampleLesson(state.profile, today);
  const journey = journeyFor(name, state.profile, state.attended);
  const greeting = greetingFor(today);

  const all = recommendationsFor(state.profile, today, state.offer);
  const picks = all.filter((item) => item.id !== booking?.productId && item.id !== "events");
  const open = (item: Recommendation) => {
    setMatchIndex(Math.max(0, all.findIndex((entry) => entry.id === item.id)));
    router.push(isCheckoutId(item.id) ? confirmTarget(item.id) : "/book");
  };

  const sessions: Session[] = [];
  if (booking) {
    sessions.push({
      item: upcomingFromBooking(booking, today),
      noun: booking.productId === "lessons" ? "lesson" : "booking",
      note: [
        booking.earnedPoints ? `+${formatPoints(booking.earnedPoints)} pts earned` : null,
        booking.redeemedPoints ? `${formatPoints(booking.redeemedPoints)} pts used` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      onCancel: () => {
        setUndo({ kind: "booking", booking });
        cancelBooking();
      },
      onCheckIn: () => {
        setPlayed((days) => [...days, upcomingFromBooking(booking, today).date]);
        checkIn("booking");
      },
    });
  }
  if (sampleOn) {
    sessions.push({
      item: sample,
      noun: "lesson",
      onCancel: () => {
        setUndo({ kind: "sample" });
        setSampleOn(false);
      },
      onCheckIn: () => {
        setPlayed((days) => [...days, sample.date]);
        setSampleOn(false);
        checkIn("sample");
      },
    });
  }

  const items = sortSessions(sessions.map((session) => session.item));
  const day = picked ?? defaultDay(items, today);
  const onDay = sessions.filter((session) => sameDay(session.item.date, day));
  const rows = onDay.length > 0 ? onDay : sessions.slice(0, 1);
  const shelf = shelfOf(journey.stages, journey.unlocked, journey.legend);
  const board = leaderboardSnippet(state.attended);

  const reserve = useCallback(() => {
    const go = () => router.push(confirmTarget(journey.nextBooking.product, journey.nextBooking.variant));
    if (reduce) {
      go();
      return;
    }
    setPulse(true);
    setTimeout(go, 180);
  }, [journey.nextBooking.product, journey.nextBooking.variant, reduce, router]);

  return (
    <Screen
      title={`${greeting}, ${name}`}
      showTitle={false}
      hideBack
      edgeFooter
      footer={<BottomNav active="home" />}
    >
      <View style={styles.top}>
        <Text
          accessibilityRole="header"
          aria-level={1}
          accessibilityLabel={`${greeting}, ${name}`}
          numberOfLines={1}
          style={styles.greet}
        >
          {`${greeting}, `}
          <Text style={styles.name}>{name}</Text>
        </Text>
        <PointsWallet points={points} variant="ink" onPress={() => router.push("/settings")} />
      </View>

      {toast ? (
        <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.toast}>
          <Text kind="label" tone="onLime">
            {toast}
          </Text>
        </View>
      ) : null}

      <SeasonHero
        journey={journey}
        lessons={state.attended}
        look={state.profile.look ?? DEFAULT_LOOK}
        skin={state.profile.skin}
        onBook={reserve}
      />

      <View style={styles.section}>
        <SectionHeader title="This week" />
        <HabitWeek today={today} sessions={items} played={played} value={day} pulse={pulse} onChange={setPicked} />
      </View>

      {rows.map((session) => (
        <SessionRow key={session.item.id} session={session} />
      ))}
      {sessions.length === 0 ? (
        <Text kind="body" tone="muted">
          {`Nothing booked on ${weekdayShort(day)} ${day.getDate()}.`}
        </Text>
      ) : null}

      {undo ? (
        <View style={styles.undo}>
          <Text kind="body" tone="muted">
            {undo.kind === "sample" ? `Lesson with ${sample.coach} cancelled.` : `${undo.booking.title} cancelled.`}
          </Text>
          <Tap
            accessibilityRole="button"
            accessibilityLabel="Undo"
            onPress={() => {
              if (undo.kind === "sample") setSampleOn(true);
              else book(undo.booking);
              setUndo(null);
            }}
            style={styles.undoButton}
          >
            <Text kind="label" tone="lime">
              Undo
            </Text>
          </Tap>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title="Your badges" action="See all 9" onAction={() => router.push("/badges")} />
        <View style={styles.shelf}>
          {shelf.map((item) => (
            <View key={item.stage.index} style={styles.shelfItem} accessibilityLabel={`${item.stage.title}, ${item.state}`}>
              <SkillBadge stage={item.stage.index + 1} state={item.state} width={56} stars={item.stars} />
              <Text kind="caption" tone="muted" align="center" numberOfLines={2}>
                {item.stage.title}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Leaderboard" action="See full leaderboard" onAction={() => router.push("/leaderboard")} />
        <View style={styles.board}>
          {board.map((row) => (
            <View key={row.initials} style={[styles.row, row.you && styles.you]}>
              <Text style={[styles.rank, row.you && styles.rankYou]}>{`${row.rank}`}</Text>
              <View style={[styles.avatar, row.you && styles.avatarYou]}>
                <Text style={[styles.initials, row.you && styles.initialsYou]}>{row.initials}</Text>
              </View>
              <Text kind="label" style={styles.flex}>
                {row.name}
              </Text>
              <Text style={styles.count}>
                {`${row.lessons}`}
                <Text style={styles.countLabel}> lessons</Text>
              </Text>
            </View>
          ))}
        </View>
      </View>

      {picks.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Recommended for you" action="See all" onAction={() => router.push("/match")} />
          <ForYouRail items={picks} points={points} onOpen={open} />
        </View>
      ) : null}
    </Screen>
  );
}

function SessionRow({ session }: { session: Session }) {
  const [confirming, setConfirming] = useState(false);
  const when = `${weekdayShort(session.item.date)} ${session.item.date.getDate()} · ${compactTime(session.item.time)}`;
  return (
    <View testID="up-next" style={styles.session}>
      <Text kind="eyebrow" tone="muted">
        Up next
      </Text>
      <Text kind="label">{session.item.title}</Text>
      <Text kind="caption" tone="muted">
        {[when, session.item.coach ? `with ${session.item.coach}` : null, session.note || null].filter(Boolean).join(" · ")}
      </Text>
      {confirming ? (
        <View style={styles.confirm}>
          <Text kind="label">{`Cancel this ${session.noun}?`}</Text>
          <ButtonRow>
            <Button label="Keep it" variant="secondary" onPress={() => setConfirming(false)} />
            <Button label="Yes, cancel" variant="secondary" onPress={session.onCancel} />
          </ButtonRow>
        </View>
      ) : (
        <ButtonRow>
          <Button label="Check in" variant="secondary" onPress={session.onCheckIn} />
          <Button label={`Cancel ${session.noun}`} variant="secondary" onPress={() => setConfirming(true)} />
        </ButtonRow>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] },
  greet: { flex: 1, minWidth: 0, fontFamily: font.display, fontSize: 18, lineHeight: 24, color: color.ink },
  name: { fontFamily: font.mark, fontSize: 20, lineHeight: 26, color: color.lime, letterSpacing: 0 },
  toast: {
    alignSelf: "flex-start",
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.pill,
    backgroundColor: color.lime,
  },
  section: { marginTop: space[5], gap: space[3] },
  session: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
  },
  confirm: { gap: space[2] },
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
  shelf: { flexDirection: "row", alignItems: "flex-start", gap: space[1] },
  shelfItem: { flex: 1, minWidth: 0, alignItems: "center", gap: 6 },
  board: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    paddingVertical: space[1],
    paddingHorizontal: space[2],
  },
  row: { flexDirection: "row", alignItems: "center", gap: space[3], minHeight: 56, paddingHorizontal: space[2] },
  you: { backgroundColor: "rgba(198,255,26,0.12)", borderRadius: 16, borderWidth: 2, borderColor: color.lime },
  rank: { width: 22, fontFamily: font.display, fontSize: 20, lineHeight: 24, color: color.muted },
  rankYou: { color: color.lime },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarYou: { backgroundColor: color.lime },
  initials: { fontFamily: font.eyebrow, fontSize: 12, lineHeight: 16, color: color.ink },
  initialsYou: { color: color.onLime },
  flex: { flex: 1 },
  count: { fontFamily: font.display, fontSize: 20, lineHeight: 24, color: color.ink },
  countLabel: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18, color: color.muted },
});
