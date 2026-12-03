import { CATALOG, PRODUCT_ORDER, type ProductId } from "./catalog";
import { isUnder18, type Profile } from "./profile";

export type Recommendation = {
  id: ProductId;
  title: string;
  reason: string;
  buttonLabel: string;
  recurring: boolean;
  coaches: readonly string[];
};

function coachLine(): string {
  const [first, second] = CATALOG.lessons.coaches;
  return `${first} or ${second}`;
}

function lessonReason(recurring: boolean): string {
  const price = `A ${CATALOG.lessons.minutes}-minute lesson is $${CATALOG.lessons.amount}, or ${CATALOG.lessons.packCount} for $${CATALOG.lessons.packAmount}, with ${coachLine()}`;
  if (recurring) return `${price}, and the same slot held each week.`;
  return `${price}.`;
}

function bayReason(recurring: boolean): string {
  const price = `A bay is $${CATALOG.bay.amount} an hour`;
  if (recurring) return `${price}, with the same slot held each week.`;
  return `${price}.`;
}

function describe(id: ProductId, recurringHold: boolean): Recommendation {
  const recurring = recurringHold && (id === CATALOG.lessons.id || id === CATALOG.bay.id);
  switch (id) {
    case "juniors":
      return {
        id,
        title: CATALOG.juniors.title,
        reason: `Juniors is $${CATALOG.juniors.amount} a month.`,
        buttonLabel: CATALOG.juniors.buttonLabel,
        recurring: false,
        coaches: [],
      };
    case "swing-evaluation":
      return {
        id,
        title: CATALOG.swingEvaluation.title,
        reason: `A ${CATALOG.swingEvaluation.minutes}-minute swing evaluation is $${CATALOG.swingEvaluation.amount}.`,
        buttonLabel: CATALOG.swingEvaluation.buttonLabel,
        recurring: false,
        coaches: [],
      };
    case "lessons":
      return {
        id,
        title: recurring ? "Weekly lessons" : CATALOG.lessons.title,
        reason: lessonReason(recurring),
        buttonLabel: CATALOG.lessons.buttonLabel,
        recurring,
        coaches: CATALOG.lessons.coaches,
      };
    case "bay":
      return {
        id,
        title: recurring ? "Weekly bay" : CATALOG.bay.title,
        reason: bayReason(recurring),
        buttonLabel: CATALOG.bay.buttonLabel,
        recurring,
        coaches: [],
      };
    case "events":
      return {
        id,
        title: CATALOG.events.title,
        reason: `${CATALOG.events.priceLabel}.`,
        buttonLabel: CATALOG.events.buttonLabel,
        recurring: false,
        coaches: [],
      };
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

function hasPlayed(profile: Profile): boolean {
  return profile.experience === "few" || profile.experience === "regular";
}

/**
 * Ordered matches for this profile. "Show me another" advances one step down the list.
 * Same-slot does not add a product. It marks bay and lesson matches as a weekly hold.
 */
export function rankRecommendations(profile: Profile, today: Date): Recommendation[] {
  const matched = new Set<ProductId>();
  if (isUnder18(profile.birthDate, today) || profile.intent === "kid") {
    matched.add(CATALOG.juniors.id);
  }
  if (profile.experience === "never" || profile.handicap === "unknown") {
    matched.add(CATALOG.swingEvaluation.id);
  }
  if (profile.intent === "improve" && hasPlayed(profile)) {
    matched.add(CATALOG.lessons.id);
  }
  if (profile.intent === "fun" || profile.company === "friends") {
    matched.add(CATALOG.bay.id);
  }
  if (profile.company === "coworkers") {
    matched.add(CATALOG.events.id);
  }
  const recurringHold = profile.cadence === "same-slot";
  return PRODUCT_ORDER.filter((id) => matched.has(id)).map((id) => describe(id, recurringHold));
}

export function nextRecommendationIndex(index: number, count: number): number {
  if (count <= 1) return 0;
  const safe = Number.isFinite(index) ? index : 0;
  return (safe + 1) % count;
}

export function recommendationAt(list: readonly Recommendation[], index: number): Recommendation | null {
  if (list.length === 0) return null;
  const safe = ((index % list.length) + list.length) % list.length;
  return list[safe] ?? null;
}

export function dollarAmounts(text: string): number[] {
  return [...text.matchAll(/\$(\d+)/g)].map((match) => Number(match[1]));
}
