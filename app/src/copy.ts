import type { Company, Experience, Focus, Intent, WindowId } from "./profile";

export type IconKey =
  | "users"
  | "flag"
  | "zap"
  | "smile"
  | "crosshair"
  | "target"
  | "activity"
  | "gauge"
  | "trophy"
  | "user"
  | "users-round"
  | "briefcase";

export type Option<T extends string> = {
  id: T;
  label: string;
  detail?: string;
  icon?: IconKey;
};

export const PAY_LINE = "Pay at the front desk when you arrive.";
export const CODE_HINT = "Preview build: any 6 digits work.";

export const WELCOME_LINES = ["Work your way to", "your first birdie,", "then hole in one!"] as const;
export const WELCOME_TITLE = WELCOME_LINES.join(" ");
export const MILESTONES = ["First swing", "First birdie", "Hole in one"] as const;

export const EXPERIENCE_OPTIONS: readonly (Option<Experience> & { level: 1 | 2 | 3 })[] = [
  { id: "never", label: "New to golf", detail: "I haven't played a full round", level: 1 },
  { id: "few", label: "A few rounds in", detail: "Range trips and the odd scramble", level: 2 },
  { id: "regular", label: "I play regularly", detail: "I keep score or carry a handicap", level: 3 },
];

export const INTENT_OPTIONS: readonly Option<Intent>[] = [
  { id: "fun", label: "Play for fun", detail: "A bay with friends, no scorecard needed", icon: "users" },
  { id: "improve", label: "Get better", detail: "Lessons and practice with a plan", icon: "flag" },
  { id: "sharp", label: "Keep my game in shape", detail: "Reps through the winter", icon: "zap" },
  { id: "kid", label: "Golf for my kid", detail: "Juniors: weekly 1:1 lessons", icon: "smile" },
];

export const FOCUS_OPTIONS: readonly Option<Focus>[] = [
  { id: "distance", label: "More distance", detail: "Ball speed and carry on the launch monitor", icon: "crosshair" },
  { id: "short-game", label: "Short game", detail: "Chips, pitches and putts inside 50 yards", icon: "target" },
  { id: "consistency", label: "Cleaner contact", detail: "Fewer thin and fat shots", icon: "activity" },
  { id: "break-100", label: "Break 100", detail: "Fewer blow-up holes", icon: "gauge" },
  { id: "break-90", label: "Break 90", detail: "Bogey golf with a few pars", icon: "gauge" },
  { id: "break-80", label: "Break 80", detail: "Tighter wedges and putting", icon: "trophy" },
];

export const COMPANY_OPTIONS: readonly Option<Company>[] = [
  { id: "solo", label: "On my own", detail: "Practice at my own pace", icon: "user" },
  { id: "friends", label: "Friends or family", detail: "Share a bay and split the hour", icon: "users-round" },
  { id: "coworkers", label: "Coworkers", detail: "Team outings and client events", icon: "briefcase" },
];

export const WINDOW_OPTIONS: readonly { id: WindowId; label: string }[] = [
  { id: "weekday-mornings", label: "Weekday mornings" },
  { id: "weekday-evenings", label: "Weekday evenings" },
  { id: "weekends", label: "Weekends" },
];
