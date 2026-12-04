import { CATALOG } from "./catalog";
import { POINTS_PER_DOLLAR, STARTING_POINTS, formatPoints, pointsToDollars } from "./points";
import type { RecommendationId } from "./recommend";
import type { Booking } from "./storage";
import type { Upcoming } from "./upcoming";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function sameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

export function greetingFor(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** Monday through Sunday of the week that contains `today`. */
export function calendarWeek(today: Date): Date[] {
  const start = startOfDay(today);
  const mondayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - mondayOffset);
  return Array.from({ length: 7 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
}

/** Today and the next `count - 1` days. */
export function weekStrip(today: Date, count = 5): Date[] {
  const start = startOfDay(today);
  return Array.from({ length: count }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
}

export function sortSessions(sessions: readonly Upcoming[]): Upcoming[] {
  return [...sessions].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** The day the home opens on: the next session's day, or today when nothing is booked. */
export function defaultDay(sessions: readonly Upcoming[], today: Date): Date {
  return sortSessions(sessions)[0]?.date ?? startOfDay(today);
}

export type HomeStats = {
  sessions: number;
  minutes: number;
  weeksInARow: number;
  savedDollars: number;
};

/** Weeks in a row, starting this week, that have at least one session. */
function weeksInARow(sessions: readonly Upcoming[], today: Date): number {
  const weekStart = startOfDay(today);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weeks = new Set(sessions.map((session) => Math.floor(daysBetween(weekStart, session.date) / 7)));
  let streak = 0;
  while (weeks.has(streak)) streak += 1;
  return streak;
}

export function homeStats(sessions: readonly Upcoming[], booking: Booking | null, today: Date): HomeStats {
  return {
    sessions: sessions.length,
    minutes: sessions.reduce((sum, session) => sum + session.minutes, 0),
    weeksInARow: weeksInARow(sessions, today),
    savedDollars: pointsToDollars(booking?.redeemedPoints ?? 0),
  };
}

export type DayMinutes = { date: Date; minutes: number };

/** Minutes booked on each of the next `count` days, today first. */
export function minutesByDay(sessions: readonly Upcoming[], today: Date, count = 7): DayMinutes[] {
  return weekStrip(today, count).map((date) => ({
    date,
    minutes: sessions.filter((session) => sameDay(session.date, date)).reduce((sum, session) => sum + session.minutes, 0),
  }));
}

export type LedgerEntry = { id: string; title: string; detail: string; points: number };

/** Earned and spent rows, only from what the app recorded. */
export function pointsLedger(booking: Booking | null): { earned: LedgerEntry[]; spent: LedgerEntry[] } {
  const earned: LedgerEntry[] = [];
  const spent: LedgerEntry[] = [];
  if (booking?.earnedPoints) {
    earned.push({
      id: "booking-earned",
      title: booking.title,
      detail: `You earned ${formatPoints(booking.earnedPoints)} points`,
      points: booking.earnedPoints,
    });
  }
  earned.push({ id: "starting", title: "Starting balance", detail: "Added when you joined", points: STARTING_POINTS });
  if (booking?.redeemedPoints) {
    spent.push({
      id: "booking-spent",
      title: booking.title,
      detail: `${formatPoints(booking.redeemedPoints)} points = $${pointsToDollars(booking.redeemedPoints)} off`,
      points: booking.redeemedPoints,
    });
  }
  return { earned, spent };
}

export type BayHourProgress = { cost: number; ready: number; toNext: number; progress: number };

/** How far a balance goes toward paying a whole bay hour with points. */
export function bayHourProgress(points: number): BayHourProgress {
  const cost = CATALOG.bay.amount * POINTS_PER_DOLLAR;
  const balance = Math.max(0, points);
  const into = balance % cost;
  return { cost, ready: Math.floor(balance / cost), toNext: cost - into, progress: into / cost };
}

/** Catalog price line for a suggestion card. */
export function priceLine(id: RecommendationId): string {
  switch (id) {
    case "membership":
      return `$${CATALOG.membership.amount}/mo`;
    case "lessons":
      return `$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`;
    case "swing-evaluation":
      return `$${CATALOG.swingEvaluation.amount} · ${CATALOG.swingEvaluation.minutes} min`;
    case "juniors":
      return `$${CATALOG.juniors.amount}/mo`;
    case "bay":
      return `$${CATALOG.bay.amount}/hr`;
    case "events":
      return CATALOG.events.priceLabel;
    case "members-day":
      return CATALOG.membersDay.priceLabel;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

export function kindLine(id: RecommendationId): string {
  switch (id) {
    case "membership":
    case "juniors":
      return "Plan";
    case "lessons":
    case "swing-evaluation":
      return "Coaching";
    case "bay":
    case "members-day":
      return "Practice";
    case "events":
      return "Events";
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}
