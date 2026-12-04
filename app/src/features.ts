import { BAY_COUNT, CATALOG, COURSE_COUNT } from "./catalog";
import { formatPoints, maxRedeem, POINTS_PER_DOLLAR } from "./points";
import type { RecommendationId } from "./recommend";
import { weekdayShort, type Upcoming } from "./upcoming";

/** One big number on the back of a card. `value` stays short so it can render huge. */
export type Feature = { tag?: string; value: string; label: string };

/** The four tiles on the back of an offering card: save, earn, then two key facts. */
export type OfferFeatures = readonly [Feature, Feature, Feature, Feature];

const lessonList = CATALOG.lessons.amount * CATALOG.lessons.packCount;
/** A month of weekly junior lessons, priced as single lessons. */
const juniorLessonsPerMonth = 4;

function money(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

/** What the member's own points take off this price, or what it takes to cover it when they have none. */
function pointsSave(price: number, balance: number): Feature {
  const { dollars } = maxRedeem(balance, price);
  if (dollars > 0) return { tag: "You save", value: money(dollars), label: `with your ${formatPoints(balance)} pts` };
  return { tag: "You save", value: money(price), label: `with ${formatPoints(price * POINTS_PER_DOLLAR)} pts` };
}

function earn(amount: number, label: string): Feature {
  return { tag: "You earn", value: formatPoints(amount), label };
}

export function offerFeatures(id: RecommendationId, balance: number): OfferFeatures {
  switch (id) {
    case "bay":
      return [
        pointsSave(CATALOG.bay.amount, balance),
        earn(CATALOG.bay.amount, "pts every hour"),
        { value: `${BAY_COUNT}`, label: "Full Swing bays" },
        { value: `${COURSE_COUNT}+`, label: "courses to play" },
      ];
    case "membership":
      return [
        pointsSave(CATALOG.membership.amount, balance),
        earn(CATALOG.membership.amount, "pts every month"),
        { value: "1 hr", label: "in a bay, every day" },
        { value: `${Math.ceil(CATALOG.membership.amount / CATALOG.bay.amount)}rd`, label: "visit pays for it" },
      ];
    case "lessons":
      return [
        { tag: "You save", value: money(lessonList - CATALOG.lessons.packAmount), label: `on the ${CATALOG.lessons.packCount} pack` },
        earn(CATALOG.lessons.packAmount, "pts on the pack"),
        { value: `${CATALOG.lessons.minutes}`, label: "minutes, 1:1" },
        { value: `${CATALOG.lessons.coaches.length}`, label: "PGA coaches" },
      ];
    case "swing-evaluation":
      return [
        pointsSave(CATALOG.swingEvaluation.amount, balance),
        earn(CATALOG.swingEvaluation.amount, "pts earned"),
        { value: `${CATALOG.swingEvaluation.minutes}`, label: "minutes" },
        { value: "1st", label: "step before lessons" },
      ];
    case "juniors":
      return [
        {
          tag: "You save",
          value: money(CATALOG.lessons.amount * juniorLessonsPerMonth - CATALOG.juniors.amount),
          label: `vs ${juniorLessonsPerMonth} single lessons`,
        },
        earn(CATALOG.juniors.amount, "pts every month"),
        { value: "1:1", label: "lesson each week" },
        { value: "Open", label: "facility access" },
      ];
    case "members-day":
      return [
        { tag: "You save", value: money(CATALOG.membersDay.strikeAmount), label: "it's free" },
        { tag: "You get", value: "1 hr", label: "in a Full Swing bay" },
        { value: `${COURSE_COUNT}+`, label: "courses to play" },
        { value: "Free", label: "clubs on hand" },
      ];
    case "events":
      return [
        { tag: "You earn", value: "1 pt", label: "for every $1" },
        { tag: "Up to", value: `${BAY_COUNT}`, label: "bays for your group" },
        { value: `${COURSE_COUNT}+`, label: "courses to play" },
        { value: "12 hr", label: "open every day" },
      ];
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

/** Back of a booked session: when, how long, who or where, and the points it earns. */
export function sessionFeatures(item: Upcoming, earned: number): OfferFeatures {
  const [first, ...rest] = (item.coach ?? "").split(" ");
  return [
    { tag: "When", value: `${weekdayShort(item.date)} ${item.date.getDate()}`, label: item.time },
    { tag: "Length", value: `${item.minutes}`, label: "minutes" },
    item.coach && first
      ? { tag: "Coach", value: first, label: rest.join(" ") || "your coach" }
      : { tag: "Where", value: "Bay", label: item.place },
    { tag: "You earn", value: formatPoints(earned), label: "pts for this one" },
  ];
}
