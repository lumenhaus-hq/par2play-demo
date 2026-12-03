/**
 * Offer copy ported from the public website subpages
 * (membership, coaching, swing-evaluation, juniors).
 */

import { CATALOG } from "./catalog";

export type StoryIcon =
  | "footprints"
  | "armchair"
  | "sparkles"
  | "flame"
  | "lightbulb"
  | "camera"
  | "award"
  | "route"
  | "wallet"
  | "clock"
  | "flag"
  | "radar"
  | "timer"
  | "layers"
  | "calendar"
  | "repeat"
  | "smile";

export type Fact = { q: string; a: string; icon: StoryIcon };
export type GetItem = { title: string; line: string; icon: StoryIcon };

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
    { q: "Just show up", a: "Walk in whenever you like. No bag required — clubs are waiting.", icon: "footprints" },
    { q: "Settle in", a: "Take your time getting comfortable in the bay. No rush, no pressure.", icon: "armchair" },
    {
      q: "Then it opens up",
      a: "A ton of courses, clubs, and unique experiences — that first pure strike hits different.",
      icon: "sparkles",
    },
  ] as const satisfies readonly Fact[],
  get: [
    { title: "Ease of Mind", line: `$${CATALOG.membership.amount}/mo. No surprises.`, icon: "wallet" },
    { title: "Flexible Schedule", line: CATALOG.membership.access, icon: "clock" },
    { title: "Top Equipment", line: "Premium clubs are on hand.", icon: "flag" },
    { title: "Full Swing tech", line: "Courses and shot analytics in every bay.", icon: "radar" },
  ] as const satisfies readonly GetItem[],
};

export const LESSONS_COPY = {
  title: "Lessons",
  eyebrow: "PGA coaches",
  lead: `A swing evaluation is $${CATALOG.swingEvaluation.amount} for ${CATALOG.swingEvaluation.minutes} minutes. Start there, or go straight to a lesson.`,
  facts: [
    {
      q: "Just show up",
      a: "Come as you are. Clubs are on hand, and your coach meets you at the bay.",
      icon: "footprints",
    },
    { q: "Ease into it", a: "Take a few warm swings. Get comfortable before the real work starts.", icon: "flame" },
    {
      q: "Then it clicks",
      a: "One clean strike with the numbers to prove it — the kind of aha that makes you want the next lesson.",
      icon: "lightbulb",
    },
  ] as const satisfies readonly Fact[],
  get: [
    { title: `${CATALOG.lessons.minutes} minutes`, line: "One private lesson.", icon: "timer" },
    { title: "PGA coaches", line: `${CATALOG.lessons.coaches.join(" · ")}.`, icon: "award" },
    {
      title: "10-pack",
      line: `${CATALOG.lessons.packCount} private lessons for $${CATALOG.lessons.packAmount}.`,
      icon: "layers",
    },
    { title: "Four bays", line: "Clubs on hand.", icon: "flag" },
  ] as const satisfies readonly GetItem[],
};

export const SWING_COPY = {
  title: "Swing evaluation",
  eyebrow: "Full Swing cameras",
  lead: `${CATALOG.swingEvaluation.minutes} minutes on the cameras before a lesson pack.`,
  facts: [
    { q: "Cameras on", a: "Full Swing swing-evaluation cameras in the bay.", icon: "camera" },
    { q: "PGA read", a: "A coach walks the numbers with you.", icon: "award" },
    { q: "Next step", a: "Leave with a clear plan for lessons or practice.", icon: "route" },
  ] as const satisfies readonly Fact[],
  get: [
    { title: `${CATALOG.swingEvaluation.minutes} minutes`, line: "On the cameras.", icon: "timer" },
    { title: "Full Swing", line: "Swing-evaluation cameras.", icon: "camera" },
    { title: "PGA coaches", line: "Before a lesson pack.", icon: "award" },
    { title: "Four bays", line: "Clubs on hand.", icon: "flag" },
  ] as const satisfies readonly GetItem[],
};

export const JUNIORS_COPY = {
  title: "Junior coaching",
  eyebrow: "Golf for Kids",
  lead: `Once a week $${CATALOG.juniors.amount} a month. Twice a week $${CATALOG.juniors.twiceAmount} a month.`,
  facts: [
    { q: "Just show up", a: "Kids walk in, pick a club, and meet their coach. No fuss.", icon: "footprints" },
    {
      q: "Settle in",
      a: "Take your time getting comfortable — staff stay with them in the bay.",
      icon: "armchair",
    },
    {
      q: "Then the spark",
      a: "Courses, games, and that first joyful strike when golf suddenly feels like theirs.",
      icon: "sparkles",
    },
  ] as const satisfies readonly Fact[],
  get: [
    { title: "Once a week", line: `$${CATALOG.juniors.amount} a month.`, icon: "calendar" },
    { title: "Twice a week", line: `$${CATALOG.juniors.twiceAmount} a month.`, icon: "repeat" },
    { title: "One hour", line: "Each session.", icon: "timer" },
    { title: "Clubs on hand", line: "Same Full Swing bays.", icon: "smile" },
  ] as const satisfies readonly GetItem[],
};
