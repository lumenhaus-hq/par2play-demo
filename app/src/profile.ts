export const INTENTS = ["fun", "improve", "sharp", "kid"] as const;
export type Intent = (typeof INTENTS)[number];

export const EXPERIENCES = ["never", "few", "regular"] as const;
export type Experience = (typeof EXPERIENCES)[number];

export const FOCUSES = [
  "distance",
  "short-game",
  "consistency",
  "break-100",
  "break-90",
  "break-80",
] as const;
export type Focus = (typeof FOCUSES)[number];

export const COMPANIES = ["solo", "friends", "coworkers"] as const;
export type Company = (typeof COMPANIES)[number];

export const WINDOWS = ["weekday-mornings", "weekday-evenings", "weekends"] as const;
export type WindowId = (typeof WINDOWS)[number];

export const CADENCES = ["flexible", "same-slot"] as const;
export type Cadence = (typeof CADENCES)[number];

/** How often they expect to come in; sets the journey's pace. */
export const RHYTHMS = ["weekly", "twice-month", "monthly"] as const;
export type Rhythm = (typeof RHYTHMS)[number];

/** The hero avatar they play as. */
export const LOOKS = ["her", "him"] as const;
export type Look = (typeof LOOKS)[number];
/** Used until they pick one, so Home and Settings show the same golfer. */
export const DEFAULT_LOOK: Look = "him";
export const SKIN_COUNT = 4;

/** The moment the journey builds toward; names the final stage. */
export const DREAMS = ["first-birdie", "break-100", "long-drive", "beat-friends", "hole-in-one"] as const;
export type Dream = (typeof DREAMS)[number];

export type Handicap = number | "unknown";

export type Profile = {
  birthDate: string | null;
  intent: Intent | null;
  experience: Experience | null;
  handicap: Handicap | null;
  focus: Focus[];
  company: Company | null;
  windows: WindowId[];
  cadence: Cadence | null;
  rhythm: Rhythm | null;
  look: Look | null;
  /** Index into the avatar skin tones, 0 to SKIN_COUNT - 1. */
  skin: number;
  dream: Dream | null;
};

export const HANDICAP_MIN = 0;
export const HANDICAP_MAX = 54;
export const FOCUS_MAX = 2;

export function emptyProfile(): Profile {
  return {
    birthDate: null,
    intent: null,
    experience: null,
    handicap: null,
    focus: [],
    company: null,
    windows: [],
    cadence: null,
    rhythm: null,
    look: null,
    skin: 1,
    dream: null,
  };
}

export function parseISODate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function ageOn(birthDate: string | null, today: Date): number | null {
  if (!birthDate) return null;
  const born = parseISODate(birthDate);
  if (!born) return null;
  let age = today.getFullYear() - born.getFullYear();
  const monthDelta = today.getMonth() - born.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < born.getDate())) age -= 1;
  return age;
}

export function isUnder18(birthDate: string | null, today: Date): boolean {
  const age = ageOn(birthDate, today);
  return age !== null && age < 18;
}

export function isFutureDate(iso: string, today: Date): boolean {
  const date = parseISODate(iso);
  if (!date) return true;
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return date.getTime() > todayStart.getTime();
}

export function clampHandicap(value: number): number {
  return Math.min(HANDICAP_MAX, Math.max(HANDICAP_MIN, Math.round(value)));
}
