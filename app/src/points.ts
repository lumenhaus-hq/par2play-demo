import { CATALOG, type ProductId } from "./catalog";

/** Starting balance for a signed-in demo member. */
export const STARTING_POINTS = 480;

/** Redemption rate, assumed until the owner confirms it: this many points take $1 off. */
export const POINTS_PER_DOLLAR = 3;

export type BookableId = ProductId | "members-day";

/** The free first session that opens the hero journey. Only the journey links to it. */
export const STARTER_VARIANT = "starter";

export function priceFor(productId: BookableId, variant?: string): number {
  switch (productId) {
    case "membership":
      return variant === "year" ? CATALOG.membership.yearAmount : CATALOG.membership.amount;
    case "lessons":
      if (variant === STARTER_VARIANT) return 0;
      return variant === "pack" ? CATALOG.lessons.packAmount : CATALOG.lessons.amount;
    case "swing-evaluation":
      return variant === STARTER_VARIANT ? 0 : CATALOG.swingEvaluation.amount;
    case "juniors":
      return variant === "twice" ? CATALOG.juniors.twiceAmount : CATALOG.juniors.amount;
    case "bay":
      return CATALOG.bay.amount;
    case "events":
      return 0;
    case "members-day":
      return 0;
    default: {
      const exhaustive: never = productId;
      return exhaustive;
    }
  }
}

/** Whole dollars a number of points takes off. */
export function pointsToDollars(points: number): number {
  return Math.floor(Math.max(0, points) / POINTS_PER_DOLLAR);
}

/** One point per dollar still paid after the points discount. */
export function earnPoints(spendDollars: number, dollarsOff: number): number {
  return Math.max(0, Math.round(spendDollars) - Math.max(0, dollarsOff));
}

/** The most a balance can take off a price, in whole dollars, and the points that costs. */
export function maxRedeem(balance: number, spendDollars: number): { points: number; dollars: number } {
  if (spendDollars <= 0) return { points: 0, dollars: 0 };
  const dollars = Math.min(pointsToDollars(balance), Math.round(spendDollars));
  return { points: dollars * POINTS_PER_DOLLAR, dollars };
}

export function formatPoints(points: number): string {
  return points.toLocaleString("en-US");
}
