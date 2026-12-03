/**
 * The only prices and products the members app may show.
 * An owner app can replace this file later. Do not hardcode amounts elsewhere.
 */

export const VENUE_LINE = "Par2Play Somerset, 695 Hamilton Street, Suite G";

export const COACHES = ["Nick Schiavo", "Nick Monticello"] as const;

export const CATALOG = {
  membership: {
    id: "membership",
    title: "Membership",
    amount: 200,
    yearAmount: 2400,
    access: "Up to 1 hour a day",
    buttonLabel: "Book membership",
  },
  juniors: {
    id: "juniors",
    title: "Juniors",
    amount: 249,
    twiceAmount: 399,
    buttonLabel: "See Juniors",
  },
  swingEvaluation: {
    id: "swing-evaluation",
    title: "Swing evaluation",
    amount: 100,
    minutes: 50,
    buttonLabel: "Book swing evaluation",
  },
  lessons: {
    id: "lessons",
    title: "Lessons",
    amount: 100,
    minutes: 30,
    packCount: 10,
    packAmount: 750,
    buttonLabel: "Book lessons",
    coaches: COACHES,
  },
  bay: {
    id: "bay",
    title: "Bay",
    amount: 70,
    buttonLabel: "Book a Bay",
  },
  events: {
    id: "events",
    title: "Events",
    buttonLabel: "See events",
    priceLabel: "Price on request",
  },
  membersDay: {
    id: "members-day",
    title: "Members day",
    /** Owner-confirmed struck value on the free members day. Same figure as a bay hour. */
    strikeAmount: 70,
    priceLabel: "FREE",
    buttonLabel: "Try members day",
  },
} as const;

export type ProductId =
  | typeof CATALOG.membership.id
  | typeof CATALOG.juniors.id
  | typeof CATALOG.swingEvaluation.id
  | typeof CATALOG.lessons.id
  | typeof CATALOG.bay.id
  | typeof CATALOG.events.id;

export const PRODUCT_ORDER = [
  CATALOG.juniors.id,
  CATALOG.swingEvaluation.id,
  CATALOG.lessons.id,
  CATALOG.bay.id,
  CATALOG.events.id,
] as const satisfies readonly ProductId[];

export const ALLOWED_AMOUNTS = [
  CATALOG.membership.amount,
  CATALOG.membership.yearAmount,
  CATALOG.juniors.amount,
  CATALOG.juniors.twiceAmount,
  CATALOG.swingEvaluation.amount,
  CATALOG.lessons.amount,
  CATALOG.lessons.packAmount,
  CATALOG.bay.amount,
] as const;
