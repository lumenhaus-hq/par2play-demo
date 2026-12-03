import { CATALOG, type ProductId } from "./catalog";

/** Starting balance for a signed-in demo member. */
export const STARTING_POINTS = 480;

/** One point equals one dollar of bookable spend. */
export const POINT_VALUE_DOLLARS = 1;

export type BookableId = ProductId | "members-day";

export function priceFor(productId: BookableId, variant?: string): number {
  switch (productId) {
    case "membership":
      return variant === "year" ? CATALOG.membership.yearAmount : CATALOG.membership.amount;
    case "lessons":
      return variant === "pack" ? CATALOG.lessons.packAmount : CATALOG.lessons.amount;
    case "swing-evaluation":
      return CATALOG.swingEvaluation.amount;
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

/** Points earned after a booking, net of any redemption. */
export function earnPoints(spendDollars: number, redeemed: number): number {
  const net = Math.max(0, Math.round(spendDollars) - Math.max(0, redeemed));
  return net;
}

/** Cap redemption at the visit price and the wallet balance. */
export function maxRedeem(balance: number, spendDollars: number): number {
  if (spendDollars <= 0) return 0;
  return Math.min(Math.max(0, balance), Math.round(spendDollars));
}

export function formatPoints(points: number): string {
  return points.toLocaleString("en-US");
}
