import type { ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import type { Cadence, Company, Experience, Focus, Intent, WindowId } from "./profile";

type IconName = ComponentProps<typeof Ionicons>["name"];

export type Option<T extends string> = {
  id: T;
  label: string;
  icon?: IconName;
};

export const GUARDIAN_LINE = "A parent or guardian can answer.";
export const PAY_LINE = "Card held. Pay at the venue.";
export const CODE_HINT = "Any 6-digit code works in this preview.";

export const INTENT_OPTIONS: readonly Option<Intent>[] = [
  { id: "fun", label: "Have fun with friends", icon: "people-outline" },
  { id: "improve", label: "Get better at golf", icon: "flag-outline" },
  { id: "sharp", label: "Stay sharp off-season", icon: "flash-outline" },
  { id: "kid", label: "Signing up my kid", icon: "happy-outline" },
];

export const EXPERIENCE_OPTIONS: readonly Option<Experience>[] = [
  { id: "never", label: "Never" },
  { id: "few", label: "A few times" },
  { id: "regular", label: "Regularly" },
];

export const FOCUS_OPTIONS: readonly Option<Focus>[] = [
  { id: "distance", label: "Distance" },
  { id: "short-game", label: "Short game" },
  { id: "consistency", label: "Consistency" },
  { id: "break-100", label: "Break 100" },
  { id: "break-90", label: "Break 90" },
  { id: "break-80", label: "Break 80" },
];

export const COMPANY_OPTIONS: readonly Option<Company>[] = [
  { id: "solo", label: "Solo" },
  { id: "friends", label: "Friends or family" },
  { id: "coworkers", label: "Coworkers" },
];

export const WINDOW_OPTIONS: readonly Option<WindowId>[] = [
  { id: "weekday-mornings", label: "Weekday mornings" },
  { id: "weekday-evenings", label: "Weekday evenings" },
  { id: "weekends", label: "Weekends" },
];

export const CADENCE_OPTIONS: readonly Option<Cadence>[] = [
  { id: "flexible", label: "I'm flexible" },
  { id: "same-slot", label: "Same slot every week" },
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
