import { CATALOG } from "./catalog";
import type { CheckoutId } from "./offers";
import { STARTER_VARIANT } from "./points";
import type { Company, Dream, Profile, Rhythm } from "./profile";

/**
 * The hero journey: every session checked in at the desk unlocks one skill stage.
 * Stages 1–9 are skills. The reward is a badge, not gear.
 * Past stage 9, further check-ins add stars to the Course Boss badge.
 * Stage names and skill lines are demo copy for Nick Schiavo and Nick Monticello to confirm.
 */

export type BadgeShape = "shield" | "hex" | "medallion";

export type Stage = {
  /** Zero-based; stage n unlocks on the (n + 1)th session. */
  index: number;
  title: string;
  /** Archivo lead, e.g. "Shape". */
  lead: string;
  /** The one marker word, e.g. "Shifter". */
  mark: string;
  /** What this stage trains, in a few words. */
  learn: string;
  shape: BadgeShape;
  /**
   * 0 while the nine skill badges are still in play.
   * On the Course Boss stage, the star the next session adds (1, 2, 3…).
   */
  legend: number;
};

export type JourneyBooking = {
  product: CheckoutId;
  variant?: string;
  label: string;
  detail: string;
  /** Big price on the next-stage card, e.g. "$100" or "Free". */
  price: string;
  /** Small lines beside the price, e.g. ["per lesson", "30 min, 1:1"]. */
  per: readonly [string, string];
  /** List price struck through when the session is free. */
  was?: number;
};

export type PerkIcon = "coach" | "time" | "learn" | "data" | "points" | "gear" | "crew";
export type Perk = { icon: PerkIcon; text: string };

export type Journey = {
  title: string;
  tagline: string;
  stages: Stage[];
  unlocked: number;
  level: string;
  next: Stage;
  nextBooking: JourneyBooking;
  /** What the next session gives them. */
  nextPerks: Perk[];
  /** Stars already on the Course Boss badge, after all nine stages. */
  legend: number;
};

const DREAM_GOAL: Record<Dream, string> = {
  "first-birdie": "a first birdie",
  "break-100": "breaking 100",
  "long-drive": "the long drive",
  "beat-friends": "bragging rights",
  "hole-in-one": "a hole in one",
};

function crew(company: Company | null): string {
  switch (company) {
    case "friends":
      return "your friends";
    case "coworkers":
      return "your team";
    case "solo":
    case null:
      return "a friend";
    default: {
      const exhaustive: never = company;
      return exhaustive;
    }
  }
}

function possessive(name: string): string {
  return name.endsWith("s") ? `${name}'` : `${name}'s`;
}

/** A regular with a handicap starts with a lesson; everyone else starts by getting measured. */
export function starterIsLesson(profile: Profile): boolean {
  return profile.experience === "regular" && typeof profile.handicap === "number" && profile.intent !== "kid";
}

type Skill = { lead: string; mark: string; learn: string; shape: BadgeShape };

/** Demo copy. Coaches confirm the names and the skill lines. */
const SKILLS: readonly Skill[] = [
  { lead: "Locked", mark: "In", learn: "Build a grip and setup that repeats", shape: "shield" },
  { lead: "Pure", mark: "Strike", learn: "Hit the ball first, then the turf", shape: "shield" },
  { lead: "Dead", mark: "Weight", learn: "Lag long putts to tap-in range", shape: "shield" },
  { lead: "Bump &", mark: "Run", learn: "Chip it low and let it roll close", shape: "hex" },
  { lead: "Shape", mark: "Shifter", learn: "Hit a controlled cut", shape: "hex" },
  { lead: "Turn It", mark: "Over", learn: "Hit a controlled draw", shape: "hex" },
  { lead: "Sand", mark: "Blaster", learn: "Splash out of a bunker in one", shape: "medallion" },
  { lead: "Soft", mark: "Landing", learn: "Pitch it high and stop it fast", shape: "medallion" },
  { lead: "Course", mark: "Boss", learn: "Plan a round and post a score", shape: "medallion" },
];

export const BASE_STAGES = SKILLS.length;

export function stageAt(index: number): Stage {
  const skill = SKILLS[index];
  if (!skill) {
    const stars = index - BASE_STAGES + 1;
    const boss = SKILLS[BASE_STAGES - 1]!;
    return {
      index,
      title: `${boss.lead} ${boss.mark}`,
      lead: boss.lead,
      mark: boss.mark,
      learn: boss.learn,
      shape: boss.shape,
      legend: stars,
    };
  }
  return {
    index,
    title: `${skill.lead} ${skill.mark}`,
    lead: skill.lead,
    mark: skill.mark,
    learn: skill.learn,
    shape: skill.shape,
    legend: 0,
  };
}

function pace(rhythm: Rhythm | null): string {
  switch (rhythm) {
    case "weekly":
      return `At one visit a week, Course Boss is about ${BASE_STAGES} weeks away.`;
    case "twice-month":
      return `At two visits a month, Course Boss is about ${Math.ceil(BASE_STAGES / 2)} months away.`;
    case "monthly":
      return `At one visit a month, Course Boss is about ${BASE_STAGES} months away.`;
    case null:
      return "Every session you check in unlocks the next stage.";
    default: {
      const exhaustive: never = rhythm;
      return exhaustive;
    }
  }
}

function journeyTitle(name: string, profile: Profile): string {
  const own = possessive(name);
  if (profile.intent === "kid") return `${own} junior: road to ${profile.dream ? DREAM_GOAL[profile.dream] : "a first birdie"}`;
  if (profile.dream) return `${own} road to ${DREAM_GOAL[profile.dream]}`;
  const focus = profile.focus.find((item) => item.startsWith("break-"));
  if (focus) return `${own} road to breaking ${focus.slice("break-".length)}`;
  return `${own} road from first swing to legend`;
}

/** What the next milestone books. */
export function bookingFor(index: number, profile: Profile): JourneyBooking {
  if (index === 0) {
    return starterIsLesson(profile)
      ? {
          product: "lessons",
          variant: STARTER_VARIANT,
          label: "Book your free first lesson",
          detail: `Free · ${CATALOG.lessons.minutes} min, 1:1`,
          price: "Free",
          per: [`first lesson · ${CATALOG.lessons.minutes} min`, "Every swing measured"],
          was: CATALOG.lessons.amount,
        }
      : {
          product: "swing-evaluation",
          variant: STARTER_VARIANT,
          label: "Book your free swing evaluation",
          detail: `Free · ${CATALOG.swingEvaluation.minutes} min`,
          price: "Free",
          per: ["swing evaluation", `${CATALOG.swingEvaluation.minutes} min`],
          was: CATALOG.swingEvaluation.amount,
        };
  }
  const lesson: JourneyBooking = {
    product: "lessons",
    variant: "single",
    label: "Book a lesson",
    detail: `$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`,
    price: `$${CATALOG.lessons.amount}`,
    per: [`per lesson · ${CATALOG.lessons.minutes} min`, `Earn ${CATALOG.lessons.amount} pts`],
  };
  const bay: JourneyBooking = {
    product: "bay",
    label: "Book a bay",
    detail: `$${CATALOG.bay.amount} an hour`,
    price: `$${CATALOG.bay.amount}`,
    per: ["per bay hour", `Earn ${CATALOG.bay.amount} pts`],
  };
  switch (profile.intent) {
    case "kid":
      return {
        product: "juniors",
        label: "Book a junior lesson",
        detail: `$${CATALOG.juniors.amount} a month, weekly`,
        price: `$${CATALOG.juniors.amount}`,
        per: ["per month, weekly", `Earn ${CATALOG.juniors.amount} pts`],
      };
    case "fun":
      return { ...bay, label: profile.company === "friends" || profile.company === "coworkers" ? `Book a bay with ${crew(profile.company)}` : bay.label };
    case "sharp":
      return bay;
    case "improve":
    case null:
      return index % 2 === 1 ? lesson : { ...bay, label: "Book practice in a bay" };
    default: {
      const exhaustive: never = profile.intent;
      return exhaustive;
    }
  }
}

/** What the next session gives them. Three lines, so a card fits one view. Badges are digital. */
export function perksFor(stage: Stage, booking: JourneyBooking): Perk[] {
  const badge: Perk = {
    icon: "learn",
    text: stage.legend > 0 ? `Add a star to the ${stage.title} badge` : `Earn the ${stage.title} badge`,
  };
  const learn: Perk = { icon: "learn", text: stage.learn };
  switch (booking.product) {
    case "swing-evaluation":
      return [learn, { icon: "data", text: "Launch data on every swing" }, badge];
    case "lessons":
      return [learn, { icon: "coach", text: "1:1 with a PGA coach" }, badge];
    case "bay":
      return [learn, badge];
    case "juniors":
      return [learn, { icon: "coach", text: "A coach every week" }, badge];
    case "membership":
    case "members-day":
      return [learn, badge];
    default: {
      const exhaustive: never = booking.product;
      return exhaustive;
    }
  }
}

/** Weeks between visits for each rhythm; with no answer we assume weekly. */
function weeksPerVisit(rhythm: Rhythm | null): number {
  switch (rhythm) {
    case "weekly":
    case null:
      return 1;
    case "twice-month":
      return 2;
    case "monthly":
      return 4;
    default: {
      const exhaustive: never = rhythm;
      return exhaustive;
    }
  }
}

/** Short "how far away" for a milestone: "Next session", "2 wks", "3 mo". Null once unlocked. */
export function etaFor(index: number, unlocked: number, rhythm: Rhythm | null): string | null {
  if (index < unlocked) return null;
  if (index === unlocked) return "Next session";
  const weeks = (index - unlocked) * weeksPerVisit(rhythm);
  if (weeks < 9) return `${weeks} ${weeks === 1 ? "wk" : "wks"} away`;
  return `${Math.round(weeks / 4.3)} mo away`;
}

export function journeyFor(name: string, profile: Profile, attended: number): Journey {
  const unlocked = Math.max(0, Math.floor(attended));
  const stages = SKILLS.map((_, index) => stageAt(index));
  const earnedStars = Math.max(0, unlocked - BASE_STAGES);
  const next = unlocked >= BASE_STAGES ? { ...stages[BASE_STAGES - 1]!, legend: earnedStars + 1 } : stages[unlocked]!;
  const booking = bookingFor(unlocked, profile);
  return {
    title: journeyTitle(name, profile),
    tagline: pace(profile.rhythm),
    stages,
    unlocked,
    level: unlocked === 0 ? "Newcomer" : stages[Math.min(unlocked, BASE_STAGES) - 1]!.title,
    next,
    nextBooking: booking,
    nextPerks: perksFor(next, booking),
    legend: earnedStars,
  };
}

export type StreakTone = "start" | "warm" | "fire" | "cold";
export type Streak = { tone: StreakTone; weeks: number; lessons: number; message: string };

/**
 * The hero card's header. `weeks` is the run of weeks with a session, from this week on;
 * `attended` is sessions checked in so far. Four finished lessons is already on fire.
 */
export function streakFor(weeks: number, attended: number, name: string): Streak {
  const run = Math.max(0, Math.floor(weeks));
  const lessons = Math.max(0, Math.floor(attended));
  const tone: StreakTone = lessons <= 0 ? "start" : run >= 3 || lessons >= 4 ? "fire" : run >= 1 ? "warm" : "cold";
  switch (tone) {
    case "start":
      return { tone, weeks: run, lessons, message: `Let's get you started, ${name}` };
    case "warm":
      return { tone, weeks: run, lessons, message: "Way to go on getting started" };
    case "fire":
      return { tone, weeks: run, lessons, message: `You're on fire, ${name}. Keep going` };
    case "cold":
      return { tone, weeks: run, lessons, message: "Your bay misses you" };
    default: {
      const exhaustive: never = tone;
      return exhaustive;
    }
  }
}

/** Badge state for a skill stage. The shelf shows the current one locked; the hero shows it to-earn. */
export type BadgeState = "earned" | "next" | "locked";

export function badgeState(index: number, unlocked: number): BadgeState {
  if (index < unlocked) return "earned";
  if (index === unlocked) return "next";
  return "locked";
}
