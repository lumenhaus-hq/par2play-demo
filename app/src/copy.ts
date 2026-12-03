import type { Cadence, Company, Experience, Focus, Intent, WindowId } from "./profile";

export type IconKey =
  | "users"
  | "flag"
  | "zap"
  | "smile"
  | "sprout"
  | "footprints"
  | "repeat"
  | "crosshair"
  | "target"
  | "activity"
  | "gauge"
  | "trophy"
  | "user"
  | "users-round"
  | "briefcase"
  | "sunrise"
  | "moon"
  | "calendar"
  | "shuffle"
  | "pin";

export type Option<T extends string> = {
  id: T;
  label: string;
  icon?: IconKey;
};

export const GUARDIAN_LINE = "A parent or guardian can answer.";
export const PAY_LINE = "Card held. Pay at the venue.";
export const CODE_HINT = "Any 6-digit code works in this preview.";

export const INTENT_OPTIONS: readonly Option<Intent>[] = [
  { id: "fun", label: "Have fun with friends", icon: "users" },
  { id: "improve", label: "Get better at golf", icon: "flag" },
  { id: "sharp", label: "Stay sharp off-season", icon: "zap" },
  { id: "kid", label: "Signing up my kid", icon: "smile" },
];

export const EXPERIENCE_OPTIONS: readonly Option<Experience>[] = [
  { id: "never", label: "Never", icon: "sprout" },
  { id: "few", label: "A few times", icon: "footprints" },
  { id: "regular", label: "Regularly", icon: "repeat" },
];

export const FOCUS_OPTIONS: readonly Option<Focus>[] = [
  { id: "distance", label: "Distance", icon: "crosshair" },
  { id: "short-game", label: "Short game", icon: "target" },
  { id: "consistency", label: "Consistency", icon: "activity" },
  { id: "break-100", label: "Break 100", icon: "gauge" },
  { id: "break-90", label: "Break 90", icon: "gauge" },
  { id: "break-80", label: "Break 80", icon: "trophy" },
];

export const COMPANY_OPTIONS: readonly Option<Company>[] = [
  { id: "solo", label: "Solo", icon: "user" },
  { id: "friends", label: "Friends or family", icon: "users-round" },
  { id: "coworkers", label: "Coworkers", icon: "briefcase" },
];

export const WINDOW_OPTIONS: readonly Option<WindowId>[] = [
  { id: "weekday-mornings", label: "Weekday mornings", icon: "sunrise" },
  { id: "weekday-evenings", label: "Weekday evenings", icon: "moon" },
  { id: "weekends", label: "Weekends", icon: "calendar" },
];

export const CADENCE_OPTIONS: readonly Option<Cadence>[] = [
  { id: "flexible", label: "I'm flexible", icon: "shuffle" },
  { id: "same-slot", label: "Same slot every week", icon: "pin" },
];

export function intentTitle(junior: boolean): string {
  return junior ? "What brings them in?" : "What brings you in?";
}

export function playedTitle(junior: boolean): string {
  return junior ? "Have they played?" : "Ever played?";
}

export function handicapTitle(junior: boolean): string {
  return junior ? "Their handicap" : "Handicap";
}

export function focusTitle(junior: boolean): string {
  return junior ? "What should they work on?" : "What to work on";
}

export function companyTitle(junior: boolean): string {
  return junior ? "Who do they play with?" : "Who do you play with?";
}

export function windowsTitle(junior: boolean): string {
  return junior ? "When can they come in?" : "When can you come in?";
}
