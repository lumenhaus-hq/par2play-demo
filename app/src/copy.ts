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
  detail?: string;
  icon?: IconKey;
};

export const GUARDIAN_LINE = "A parent or guardian can answer.";
export const PAY_LINE = "Card held. Pay at the venue.";
export const CODE_HINT = "Any 6-digit code works in this preview.";

export const INTENT_OPTIONS: readonly Option<Intent>[] = [
  { id: "fun", label: "Just for fun", detail: "Bay time with people you like", icon: "users" },
  { id: "improve", label: "Get better", detail: "Lessons, drills, real progress", icon: "flag" },
  { id: "sharp", label: "Stay sharp", detail: "Off-season reps that count", icon: "zap" },
  { id: "kid", label: "For my kid", detail: "Juniors path at Somerset", icon: "smile" },
];

export const EXPERIENCE_OPTIONS: readonly Option<Experience>[] = [
  { id: "never", label: "Brand new", detail: "Never really played a round", icon: "sprout" },
  { id: "few", label: "A few rounds", detail: "Range or a scramble here and there", icon: "footprints" },
  { id: "regular", label: "I play", detail: "I keep a score or a handicap", icon: "repeat" },
];

/** Shown when they want to get better — golf outcomes, not generic goals. */
export const FOCUS_OPTIONS: readonly Option<Focus>[] = [
  { id: "distance", label: "Add yards off the tee", detail: "Carry more fairway", icon: "crosshair" },
  { id: "short-game", label: "Get up and down", detail: "Around the green and in", icon: "target" },
  { id: "consistency", label: "Strike it flush", detail: "Same contact, every swing", icon: "activity" },
  { id: "break-100", label: "Break 100", detail: "Stop the blow-up holes", icon: "gauge" },
  { id: "break-90", label: "Break 90", detail: "Keep doubles off the card", icon: "gauge" },
  { id: "break-80", label: "Break 80", detail: "Score like you practice", icon: "trophy" },
];

export const COMPANY_OPTIONS: readonly Option<Company>[] = [
  { id: "solo", label: "Just me", detail: "Headphones on, work the bag", icon: "user" },
  { id: "friends", label: "Friends or family", detail: "A bay for your people", icon: "users-round" },
  { id: "coworkers", label: "Coworkers", detail: "Work outing or client hit", icon: "briefcase" },
];

export const WINDOW_OPTIONS: readonly Option<WindowId>[] = [
  { id: "weekday-mornings", label: "Before work", detail: "Weekday mornings in the bay", icon: "sunrise" },
  { id: "weekday-evenings", label: "After work", detail: "Weeknight range session", icon: "moon" },
  { id: "weekends", label: "Weekends", detail: "Saturday or Sunday block", icon: "calendar" },
];

export const CADENCE_OPTIONS: readonly Option<Cadence>[] = [
  { id: "flexible", label: "I'll book as I go", detail: "Different hours week to week", icon: "shuffle" },
  { id: "same-slot", label: "Same hour each week", detail: "Hold my spot on the schedule", icon: "pin" },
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
