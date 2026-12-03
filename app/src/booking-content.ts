/**
 * Offer copy ported from the public website subpages
 * (membership, coaching, swing-evaluation, juniors).
 */

import { CATALOG } from "./catalog";

export type Fact = { q: string; a: string };
export type GetItem = { title: string; line: string };

export const BOOK_TABS = [
  { id: "membership", label: "Membership", href: "/book/membership" },
  { id: "lessons", label: "Lessons", href: "/book/lessons" },
  { id: "swing-evaluation", label: "Swing eval", href: "/book/swing-evaluation" },
  { id: "juniors", label: "Juniors", href: "/book/juniors" },
] as const;

export type BookTabId = (typeof BOOK_TABS)[number]["id"];

export const MEMBERSHIP_COPY = {
  title: "Membership",
  eyebrow: "Unlimited Practice",
  lead: `One simple $${CATALOG.membership.amount}/mo plan. Open daily, up to an hour a day.`,
  facts: [
    { q: "Just show up", a: "Walk in whenever you like. No bag required — clubs are waiting." },
    { q: "Settle in", a: "Take your time getting comfortable in the bay. No rush, no pressure." },
    {
      q: "Then it opens up",
      a: "A ton of courses, clubs, and unique experiences — that first pure strike hits different.",
    },
  ] as const satisfies readonly Fact[],
  get: [
    { title: "Ease of Mind", line: `$${CATALOG.membership.amount}/mo. No surprises.` },
    { title: "Flexible Schedule", line: CATALOG.membership.access },
    { title: "Top Equipment", line: "Premium clubs are on hand." },
    { title: "Full Swing tech", line: "Courses and shot analytics in every bay." },
  ] as const satisfies readonly GetItem[],
};

export const LESSONS_COPY = {
  title: "Lessons",
  eyebrow: "PGA coaches",
  lead: `A swing evaluation is $${CATALOG.swingEvaluation.amount} for ${CATALOG.swingEvaluation.minutes} minutes. Start there, or go straight to a lesson.`,
  facts: [
    { q: "Just show up", a: "Come as you are. Clubs are on hand, and your coach meets you at the bay." },
    { q: "Ease into it", a: "Take a few warm swings. Get comfortable before the real work starts." },
    {
      q: "Then it clicks",
      a: "One clean strike with the numbers to prove it — the kind of aha that makes you want the next lesson.",
    },
  ] as const satisfies readonly Fact[],
  get: [
    { title: `${CATALOG.lessons.minutes} minutes`, line: "One private lesson." },
    { title: "PGA coaches", line: `${CATALOG.lessons.coaches.join(" · ")}.` },
    { title: "10-pack", line: `${CATALOG.lessons.packCount} private lessons for $${CATALOG.lessons.packAmount}.` },
    { title: "Four bays", line: "Clubs on hand." },
  ] as const satisfies readonly GetItem[],
};

export const SWING_COPY = {
  title: "Swing evaluation",
  eyebrow: "Full Swing cameras",
  lead: `${CATALOG.swingEvaluation.minutes} minutes on the cameras before a lesson pack.`,
  facts: [
    { q: "Cameras on", a: "Full Swing swing-evaluation cameras in the bay." },
    { q: "PGA read", a: "A coach walks the numbers with you." },
    { q: "Next step", a: "Leave with a clear plan for lessons or practice." },
  ] as const satisfies readonly Fact[],
  get: [
    { title: `${CATALOG.swingEvaluation.minutes} minutes`, line: "On the cameras." },
    { title: "Full Swing", line: "Swing-evaluation cameras." },
    { title: "PGA coaches", line: "Before a lesson pack." },
    { title: "Four bays", line: "Clubs on hand." },
  ] as const satisfies readonly GetItem[],
};

export const JUNIORS_COPY = {
  title: "Junior coaching",
  eyebrow: "Golf for Kids",
  lead: `Once a week $${CATALOG.juniors.amount} a month. Twice a week $${CATALOG.juniors.twiceAmount} a month.`,
  facts: [
    { q: "Just show up", a: "Kids walk in, pick a club, and meet their coach. No fuss." },
    { q: "Settle in", a: "Take your time getting comfortable — staff stay with them in the bay." },
    {
      q: "Then the spark",
      a: "Courses, games, and that first joyful strike when golf suddenly feels like theirs.",
    },
  ] as const satisfies readonly Fact[],
  get: [
    { title: "Once a week", line: `$${CATALOG.juniors.amount} a month.` },
    { title: "Twice a week", line: `$${CATALOG.juniors.twiceAmount} a month.` },
    { title: "One hour", line: "Each session." },
    { title: "Clubs on hand", line: "Same Full Swing bays." },
  ] as const satisfies readonly GetItem[],
};
