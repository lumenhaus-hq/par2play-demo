import type { Profile } from "./profile";
import { QUESTION_STEPS, type QuestionStep } from "./profile-steps";

export type { QuestionStep };
export type FlowStep = QuestionStep | "match" | "book" | "members-day" | "home";
export type RouteStep = "welcome" | "tour" | "plans" | "sign-in" | "code" | FlowStep | "settings";

/** Welcome, tour and plans come before sign-in; these steps come after it. */
export function stepsFor(profile: Profile): FlowStep[] {
  void profile;
  return ["skill", "goals", "rhythm", "hero", "match", "book", "home"];
}

export function nextStep(current: FlowStep, profile: Profile): FlowStep | null {
  const steps = stepsFor(profile);
  const index = steps.indexOf(current);
  if (index < 0 || index >= steps.length - 1) return null;
  return steps[index + 1] ?? null;
}

export function prevStep(current: FlowStep, profile: Profile): FlowStep | null {
  const steps = stepsFor(profile);
  const index = steps.indexOf(current);
  if (index <= 0) return null;
  return steps[index - 1] ?? null;
}

export function progressFor(current: FlowStep, profile: Profile): { now: number; max: number } | null {
  const questions = stepsFor(profile).filter((step): step is QuestionStep =>
    (QUESTION_STEPS as readonly string[]).includes(step),
  );
  const index = questions.indexOf(current as QuestionStep);
  if (index < 0) return null;
  return { now: index + 1, max: questions.length };
}

export function hrefFor(step: RouteStep): `/${string}` {
  switch (step) {
    case "welcome":
      return "/welcome";
    case "tour":
      return "/tour";
    case "plans":
      return "/plans";
    case "sign-in":
      return "/sign-in";
    case "code":
      return "/code";
    case "skill":
      return "/skill";
    case "goals":
      return "/goals";
    case "rhythm":
      return "/rhythm";
    case "hero":
      return "/hero";
    case "match":
      return "/match";
    case "book":
      return "/book";
    case "members-day":
      return "/members-day";
    case "home":
      return "/home";
    case "settings":
      return "/settings";
    default: {
      const exhaustive: never = step;
      return exhaustive;
    }
  }
}

export function clearedProfile(profile: Profile, step: QuestionStep): Profile {
  switch (step) {
    case "skill":
      return { ...profile, experience: null, handicap: null };
    case "goals":
      return { ...profile, intent: null, focus: [], company: null };
    case "rhythm":
      return { ...profile, rhythm: null, windows: [] };
    case "hero":
      return { ...profile, look: null, dream: null };
    default: {
      const exhaustive: never = step;
      return exhaustive;
    }
  }
}

export function commitStep(
  profile: Profile,
  answered: readonly QuestionStep[],
  step: QuestionStep,
  patch: Partial<Profile>,
): { profile: Profile; answered: QuestionStep[] } {
  const next: Profile = { ...profile, ...patch };
  if (patch.experience !== undefined && patch.experience !== "regular") next.handicap = null;
  if (patch.intent !== undefined && patch.intent !== "improve") next.focus = [];
  if (patch.focus) next.focus = patch.focus.slice(0, 2);
  const withStep = answered.includes(step) ? [...answered] : [...answered, step];
  return { profile: next, answered: withStep };
}

export function skipStep(
  profile: Profile,
  answered: readonly QuestionStep[],
  step: QuestionStep,
): { profile: Profile; answered: QuestionStep[] } {
  const cleared = clearedProfile(profile, step);
  const withStep = answered.includes(step) ? [...answered] : [...answered, step];
  return { profile: cleared, answered: withStep };
}

export function resumeStep(input: {
  contact: string | null;
  hasMember: boolean;
  profile: Profile;
  answered: readonly QuestionStep[];
  onboardingComplete: boolean;
}): RouteStep {
  if (!input.contact) return "welcome";
  if (!input.hasMember) return "code";
  if (input.onboardingComplete) return "home";
  for (const step of QUESTION_STEPS) {
    if (!input.answered.includes(step)) return step;
  }
  return "match";
}
