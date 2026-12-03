import type { Profile } from "./profile";
import { QUESTION_STEPS, type QuestionStep } from "./profile-steps";

export type { QuestionStep };
export type FlowStep = QuestionStep | "match" | "book" | "home";
export type RouteStep = "sign-in" | "code" | FlowStep | "settings";

export function stepsFor(profile: Profile): FlowStep[] {
  const steps: FlowStep[] = ["hello", "dob", "intent", "played"];
  if (profile.experience === "regular") steps.push("handicap");
  if (profile.intent === "improve") steps.push("focus");
  steps.push("company", "windows", "cadence", "notifications", "match", "book", "home");
  return steps;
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
    case "sign-in":
      return "/sign-in";
    case "code":
      return "/code";
    case "hello":
      return "/hello";
    case "dob":
      return "/dob";
    case "intent":
      return "/intent";
    case "played":
      return "/played";
    case "handicap":
      return "/handicap";
    case "focus":
      return "/focus";
    case "company":
      return "/company";
    case "windows":
      return "/windows";
    case "cadence":
      return "/cadence";
    case "notifications":
      return "/notifications";
    case "match":
      return "/match";
    case "book":
      return "/book";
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
    case "hello":
    case "notifications":
      return profile;
    case "dob":
      return { ...profile, birthDate: null };
    case "intent":
      return { ...profile, intent: null, focus: [] };
    case "played":
      return { ...profile, experience: null, handicap: null };
    case "handicap":
      return { ...profile, handicap: null };
    case "focus":
      return { ...profile, focus: [] };
    case "company":
      return { ...profile, company: null };
    case "windows":
      return { ...profile, windows: [] };
    case "cadence":
      return { ...profile, cadence: null };
    default: {
      const exhaustive: never = step;
      return exhaustive;
    }
  }
}

export function normalizeAnswered(profile: Profile, answered: readonly QuestionStep[]): QuestionStep[] {
  return answered.filter((step) => {
    if (step === "handicap") return profile.experience === "regular";
    if (step === "focus") return profile.intent === "improve";
    return true;
  });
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
  return { profile: next, answered: normalizeAnswered(next, withStep) };
}

export function skipStep(
  profile: Profile,
  answered: readonly QuestionStep[],
  step: QuestionStep,
): { profile: Profile; answered: QuestionStep[] } {
  const cleared = clearedProfile(profile, step);
  const withStep = answered.includes(step) ? [...answered] : [...answered, step];
  return { profile: cleared, answered: normalizeAnswered(cleared, withStep) };
}

export function resumeStep(input: {
  contact: string | null;
  hasMember: boolean;
  profile: Profile;
  answered: readonly QuestionStep[];
  onboardingComplete: boolean;
}): RouteStep {
  if (!input.contact) return "sign-in";
  if (!input.hasMember) return "code";
  if (input.onboardingComplete) return "home";
  for (const step of stepsFor(input.profile)) {
    if (step === "match" || step === "book" || step === "home") return "match";
    if (!input.answered.includes(step)) return step;
  }
  return "match";
}
