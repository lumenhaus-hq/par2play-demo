/**
 * Home copy and facts. Prices, hours, bay count and coaches come from the catalog;
 * event lines restate par2play.com/events and /tournament only.
 */
import { BAY_COUNT, CATALOG, COACHES, HOURS_LABEL, type Offer } from "./catalog";
import { MILESTONES } from "./copy";
import { POINTS_PER_DOLLAR } from "./points";
import type { RecommendationId } from "./recommend";

/** A free session is one bay hour, bought with points. */
export const FREE_HOUR_POINTS = CATALOG.bay.amount * POINTS_PER_DOLLAR;

export type Cutout = "ball" | "tee" | "flag" | "club" | "glove";

export const MILESTONE_CUTOUT: Record<(typeof MILESTONES)[number], Cutout> = {
  "First swing": "club",
  "First birdie": "ball",
  "Hole in one": "flag",
};

/** Short price fact for the next-move hero, straight from the catalog. */
export function priceFact(id: RecommendationId): string {
  switch (id) {
    case "membership":
      return `$${CATALOG.membership.amount}/mo`;
    case "bay":
      return `$${CATALOG.bay.amount}/hr`;
    case "lessons":
      return `$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`;
    case "swing-evaluation":
      return `$${CATALOG.swingEvaluation.amount} · ${CATALOG.swingEvaluation.minutes} min`;
    case "juniors":
      return `$${CATALOG.juniors.amount}/mo`;
    case "events":
      return "Ask the desk";
    case "members-day":
      return "Free hour";
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}

/** A line of range banter under the next-move hero. */
export function moveBanter(id: RecommendationId): string {
  switch (id) {
    case "membership":
      return "Come every day. The bay won't judge.";
    case "bay":
      return "Bucket of balls, zero wind. No excuses left.";
    case "lessons":
      return "Nick's seen worse swings. Probably.";
    case "swing-evaluation":
      return "The cameras don't lie. Sorry in advance.";
    case "juniors":
      return "They'll outdrive you by spring.";
    case "events":
      return "Bring the crew. Loser buys snacks.";
    case "members-day":
      return "First hour's on us. Don't tell the others.";
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}

export function bookedBanter(productId: string): string {
  if (productId === CATALOG.lessons.id) return "Bring a glove. Nick brings the honesty.";
  if (productId === CATALOG.swingEvaluation.id) return "Smile for the cameras. They count everything.";
  if (productId === "members-day") return "Free hour. Swing like nobody's watching.";
  return "Bay's yours. Clubs are on hand.";
}

export const EMPTY_HERO = {
  headline: "Nothing booked. Your clubs are filing a complaint.",
  line: `A bay is $${CATALOG.bay.amount} an hour. ${BAY_COUNT} bays, open ${HOURS_LABEL}.`,
};

export function planFacts(offer: Offer | null): { name: string; price: string; line: string } {
  const venue = `${BAY_COUNT} bays · Open ${HOURS_LABEL}`;
  switch (offer) {
    case "unlimited":
      return { name: "Unlimited Practice", price: `$${CATALOG.membership.amount}/mo`, line: venue };
    case "junior":
      return { name: "Juniors, once a week", price: `$${CATALOG.juniors.amount}/mo`, line: venue };
    case "junior-plus":
      return { name: "Juniors, twice a week", price: `$${CATALOG.juniors.twiceAmount}/mo`, line: venue };
    case "members-day":
    case null:
      return { name: "Pay as you go", price: `$${CATALOG.bay.amount}/hr`, line: venue };
    default: {
      const unhandled: never = offer;
      return unhandled;
    }
  }
}

const [SCHIAVO, MONTICELLO] = COACHES;

export const COACH_TIPS: readonly { coach: string; tip: string }[] = [
  { coach: SCHIAVO, tip: "Grip it like a tube of toothpaste. Squeeze harder and the ball goes right." },
  { coach: MONTICELLO, tip: "Chipping? Pick a landing spot, not the hole. Let the ball do the rest." },
  { coach: SCHIAVO, tip: "Finish facing the target, belt buckle first. Hold it like you meant it." },
  { coach: MONTICELLO, tip: "Putts die at the hole? Aim for a spot 17 inches past it." },
  { coach: SCHIAVO, tip: "Ten slow swings before ten fast ones. Your back will thank you." },
  { coach: MONTICELLO, tip: "Ball position moves forward as the club gets longer. Driver lives off your lead heel." },
  { coach: SCHIAVO, tip: "Topping it? Keep your chest over the ball a beat longer." },
];

export function tipFor(today: Date): { coach: string; tip: string } {
  const start = new Date(today.getFullYear(), 0, 0).getTime();
  const day = Math.floor((today.getTime() - start) / 86_400_000);
  return COACH_TIPS[day % COACH_TIPS.length];
}

export const WHATS_ON = [
  { id: "league", title: "Fall League", line: "18 holes on the sims. Ask the desk about entry.", path: "tournament/" },
  { id: "parties", title: "Parties and team nights", line: "Groups of 6 to 40. It's BYOB.", path: "events/" },
] as const;

export const LEADERBOARD = {
  board: "Longest drive this week",
  empty: "Board's wide open. Post one drive and you're top of it.",
};
