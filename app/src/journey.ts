import { CATALOG } from "./catalog";
import type { CheckoutId } from "./offers";
import { STARTER_VARIANT } from "./points";
import type { Company, Dream, Focus, Look, Profile, Rhythm } from "./profile";

/**
 * The hero journey: every session checked in at the desk unlocks one stage.
 * Stage 1 is a free swing evaluation or a free first lesson, picked from onboarding.
 * Each stage hands the avatar one piece of gear; past the finale, Legend levels keep coming.
 */

export type Gear = "club" | "cap" | "glove" | "shoes" | "bag" | "shades" | "driver" | "jacket" | "trophy";

export type Stage = {
  /** Zero-based; stage n unlocks on the (n + 1)th session. */
  index: number;
  title: string;
  gear: Gear | null;
  gearLabel: string;
  story: string;
  /** What the session behind this stage teaches, in a few words. */
  learn: string;
  /** 0 for the named stages; 1, 2, 3… for Legend levels past the finale. */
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
  /** What the next session gives them: shown as a list on the next-stage card. */
  nextPerks: Perk[];
  gear: Gear[];
  /** Legend levels reached past the finale. */
  legend: number;
};

type Context = { name: string; profile: Profile; starterIsLesson: boolean };

function sentence(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const FOCUS_DRILL: Record<Focus, string> = {
  distance: "more ball speed off the tee",
  "short-game": "chips and pitches inside 50 yards",
  consistency: "cleaner contact, fewer thin shots",
  "break-100": "fewer blow-up holes",
  "break-90": "bogey golf with a few pars",
  "break-80": "tighter wedges and putting",
};

const DREAM_GOAL: Record<Dream, string> = {
  "first-birdie": "a first birdie",
  "break-100": "breaking 100",
  "long-drive": "the long drive",
  "beat-friends": "bragging rights",
  "hole-in-one": "a hole in one",
};

function finaleTitle(dream: Dream | null, look: Look | null): string {
  switch (dream) {
    case "first-birdie":
      return "Birdie Maker";
    case "break-100":
      return "Sub-100 Club";
    case "long-drive":
      return look === "her" ? "Long Drive Queen" : "Long Drive King";
    case "beat-friends":
      return "Bragging Rights";
    case "hole-in-one":
      return "Ace Legend";
    case null:
      return "Legend";
    default: {
      const exhaustive: never = dream;
      return exhaustive;
    }
  }
}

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

type BaseStage = { title: (ctx: Context) => string; gear: Gear; gearLabel: string; story: (ctx: Context) => string; learn: (ctx: Context) => string };

function rookieLearn(profile: Profile): string {
  switch (profile.intent) {
    case "improve":
      return sentence(FOCUS_DRILL[profile.focus[0] ?? "consistency"]);
    case "fun":
      return "Pick a course and play it";
    case "sharp":
      return "Set your winter baseline";
    case "kid":
      return "A first goal to chase";
    case null:
      return "Find your rhythm in the bay";
    default: {
      const exhaustive: never = profile.intent;
      return exhaustive;
    }
  }
}

const BASE: readonly BaseStage[] = [
  {
    title: () => "First Swing",
    gear: "club",
    gearLabel: "Starter iron",
    story: ({ name, starterIsLesson: lesson }) =>
      lesson
        ? `${name} steps into a Full Swing bay for a free first lesson. One coach, one drill, every swing measured.`
        : `${name} steps into a Full Swing bay for a free swing evaluation. ${CATALOG.swingEvaluation.minutes} minutes and the launch monitor reads every swing.`,
    learn: ({ starterIsLesson: lesson }) => (lesson ? "Your first drill" : "Your baseline numbers"),
  },
  {
    title: () => "Rookie",
    gear: "cap",
    gearLabel: "Tour cap",
    story: ({ profile }) => {
      switch (profile.intent) {
        case "improve":
          return `Lesson one with a plan. The drill: ${FOCUS_DRILL[profile.focus[0] ?? "consistency"]}.`;
        case "fun":
          return `An hour in a bay with ${crew(profile.company)}. Pick a course and play.`;
        case "sharp":
          return "Reps on the range screen. You set your winter baseline.";
        case "kid":
          return "Junior lesson one. A coach, a bay and a first goal.";
        case null:
          return "Your first full session. You find your rhythm in the bay.";
        default: {
          const exhaustive: never = profile.intent;
          return exhaustive;
        }
      }
    },
    learn: ({ profile }) => rookieLearn(profile),
  },
  {
    title: () => "Range Regular",
    gear: "glove",
    gearLabel: "Grip glove",
    story: () => "Third visit. The desk knows your name and your bay.",
    learn: () => "A pre-shot routine",
  },
  {
    title: () => "Fairway Finder",
    gear: "shoes",
    gearLabel: "Spike shoes",
    story: () => "Your shots start finding the fairway, and the launch data proves it.",
    learn: () => "More fairways, less rough",
  },
  {
    title: () => "Iron Will",
    gear: "bag",
    gearLabel: "Stand bag",
    story: () => "Five sessions in. You show up even on cold nights.",
    learn: () => "Crisp iron contact",
  },
  {
    title: () => "Birdie Hunter",
    gear: "shades",
    gearLabel: "Pro shades",
    story: ({ profile }) =>
      profile.dream === "first-birdie" ? "You go hunting for that first birdie on a real course in the sim." : "You start going after birdies, not just pars.",
    learn: () => "Go after birdies",
  },
  {
    title: () => "Eagle Eye",
    gear: "driver",
    gearLabel: "Carbon driver",
    story: ({ profile }) => (profile.dream === "long-drive" ? "Ball speed is up. Time to let the driver go." : "You read the green before the green reads you."),
    learn: ({ profile }) => (profile.dream === "long-drive" ? "Let the driver go" : "Read the greens"),
  },
  {
    title: () => "Club Champion",
    gear: "jacket",
    gearLabel: "Champion's jacket",
    story: ({ profile }) => `A full 18 against ${crew(profile.company)}. You play like you belong.`,
    learn: ({ profile }) => `A full 18 against ${crew(profile.company)}`,
  },
  {
    title: ({ profile }) => finaleTitle(profile.dream, profile.look),
    gear: "trophy",
    gearLabel: "The trophy",
    story: ({ profile }) => (profile.dream ? `The moment you came for: ${DREAM_GOAL[profile.dream]}.` : "Nine sessions. You made it."),
    learn: ({ profile }) => (profile.dream ? sentence(`chase ${DREAM_GOAL[profile.dream]}`) : "Finish the journey"),
  },
];

export const BASE_STAGES = BASE.length;

const ROMAN = ["II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] as const;

function legendTitle(level: number): string {
  return `Legend ${ROMAN[level - 1] ?? `+${level}`}`;
}

export function stageAt(index: number, ctx: Context): Stage {
  const base = BASE[index];
  if (base) {
    return { index, title: base.title(ctx), gear: base.gear, gearLabel: base.gearLabel, story: base.story(ctx), learn: base.learn(ctx), legend: 0 };
  }
  const level = index - BASE.length + 1;
  return {
    index,
    title: legendTitle(level),
    gear: null,
    gearLabel: `Legend star ${level}`,
    story: "Every session past the finale adds a star to your hero.",
    learn: "Add a star to your hero",
    legend: level,
  };
}

function pace(rhythm: Rhythm | null, finale: string): string {
  switch (rhythm) {
    case "weekly":
      return `At one visit a week, ${finale} is about ${BASE.length} weeks away.`;
    case "twice-month":
      return `At two visits a month, ${finale} is about ${Math.ceil(BASE.length / 2)} months away.`;
    case "monthly":
      return `At one visit a month, ${finale} is about ${BASE.length} months away.`;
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

/** What the next milestone books. Clicking any locked milestone opens this. */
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

/** What the next session gives them: what they learn, one session fact, and the gear. Three lines, so the card fits one view. */
export function perksFor(stage: Stage, booking: JourneyBooking): Perk[] {
  const gear: Perk = { icon: "gear", text: stage.gear ? `Unlocks the ${stage.gearLabel.toLowerCase()}` : `Unlocks ${stage.gearLabel.toLowerCase()}` };
  const learn: Perk = { icon: "learn", text: stage.learn };
  switch (booking.product) {
    case "swing-evaluation":
      return [learn, { icon: "data", text: "Launch data on every swing" }, gear];
    case "lessons":
      return [learn, { icon: "coach", text: "1:1 with a PGA coach" }, gear];
    case "bay":
      return [learn, { icon: "crew", text: "Room for up to 6" }, gear];
    case "juniors":
      return [learn, { icon: "coach", text: "A coach every week" }, gear];
    case "membership":
    case "members-day":
      return [learn, gear];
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
  const ctx: Context = { name, profile, starterIsLesson: starterIsLesson(profile) };
  const unlocked = Math.max(0, Math.floor(attended));
  const shown = Math.max(BASE.length, unlocked + 1);
  const stages = Array.from({ length: shown }, (_, index) => stageAt(index, ctx));
  const finale = stageAt(BASE.length - 1, ctx).title;
  const next = stages[unlocked] ?? stageAt(unlocked, ctx);
  return {
    title: journeyTitle(name, profile),
    tagline: pace(profile.rhythm, finale),
    stages,
    unlocked,
    level: unlocked === 0 ? "Newcomer" : (stages[unlocked - 1]?.title ?? "Newcomer"),
    next,
    nextBooking: bookingFor(unlocked, profile),
    nextPerks: perksFor(next, bookingFor(unlocked, profile)),
    gear: stages.slice(0, unlocked).flatMap((stage) => (stage.gear ? [stage.gear] : [])),
    legend: Math.max(0, unlocked - BASE.length),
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
