/**
 * The only prices and products the members app may show.
 * An owner app can replace this file later. Do not hardcode amounts elsewhere.
 */

export const VENUE_LINE = "Par2Play Somerset, 695 Hamilton Street, Suite G";

export const HOURS_LABEL = "10am–10pm daily";
export const BAY_COUNT = 4;
export const COURSE_COUNT = 100;

export const COACHES = ["Nick Schiavo", "Nick Monticello"] as const;

export const CATALOG = {
  juniors: {
    id: "juniors",
    title: "Juniors",
    amount: 249,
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

export type PlanId = "unlimited" | "junior" | "junior-plus";

export type Plan = {
  id: PlanId;
  name: string;
  monthly: number;
  popular: boolean;
  lines: readonly string[];
  note?: string;
};

/** Same plans and prices as the website membership page. Prices include tax. */
export const PLANS: readonly Plan[] = [
  {
    id: "unlimited",
    name: "Unlimited practice",
    monthly: 200,
    popular: true,
    lines: ["Up to 1 hour a day in a Full Swing bay", "Putting green and lounge", "No minimum term"],
    note: "Pays for itself by your third visit.",
  },
  {
    id: "junior",
    name: "Junior",
    monthly: 249,
    popular: false,
    lines: ["One 1:1 lesson each week", "Unlimited facility access"],
  },
  {
    id: "junior-plus",
    name: "Junior twice a week",
    monthly: 399,
    popular: false,
    lines: ["Two lessons each week", "Unlimited facility access"],
  },
];

export function planById(id: PlanId): Plan {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0]!;
}

/** What they picked on the plans screen. */
export type Offer = PlanId | "members-day";

export function offerLabel(offer: Offer | null): string {
  if (offer === null) return "Pay as you go";
  if (offer === "members-day") return "Free members day";
  return planById(offer).name;
}

export const ALLOWED_AMOUNTS = [
  CATALOG.juniors.amount,
  CATALOG.swingEvaluation.amount,
  CATALOG.lessons.amount,
  CATALOG.lessons.packAmount,
  CATALOG.bay.amount,
  ...PLANS.map((plan) => plan.monthly),
] as const;
