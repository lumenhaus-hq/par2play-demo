import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Channel } from "./auth";
import { PLANS, type Offer, type ProductId } from "./catalog";
import { MOCK_MEMBER, type Member } from "./member";
import {
  CADENCES,
  COMPANIES,
  DREAMS,
  EXPERIENCES,
  FOCUSES,
  HANDICAP_MAX,
  HANDICAP_MIN,
  INTENTS,
  LOOKS,
  RHYTHMS,
  SKIN_COUNT,
  WINDOWS,
  emptyProfile,
  type Cadence,
  type Company,
  type Experience,
  type Focus,
  type Handicap,
  type Intent,
  type Profile,
  type WindowId,
} from "./profile";
import { QUESTION_STEPS, type QuestionStep } from "./profile-steps";

const KEY = "par2play.members.v1";

export type NotificationChoice = "allow" | "not-now";

export type Booking = {
  productId: ProductId | "members-day";
  remind: boolean;
  title: string;
  reason: string;
  buttonLabel: string;
  slotId: string;
  slotLabel: string;
  recurring: boolean;
  windows: string[];
  /** Points spent against this booking. */
  redeemedPoints?: number;
  /** Points earned from this booking. */
  earnedPoints?: number;
  variant?: string;
  /** Checked in: it counted toward the hero journey and leaves the upcoming list, but its points stay on the ledger. */
  attended?: boolean;
};

export type Persisted = {
  version: 1;
  contact: string | null;
  channel: Channel | null;
  member: Member | null;
  profile: Profile;
  answered: QuestionStep[];
  notifications: NotificationChoice | null;
  matchIndex: number;
  booking: Booking | null;
  offer: Offer | null;
  onboardingComplete: boolean;
  /** Sessions checked in at the desk; each one unlocks a journey stage. */
  attended: number;
};

export function initialPersisted(): Persisted {
  return {
    version: 1,
    contact: null,
    channel: null,
    member: null,
    profile: emptyProfile(),
    answered: [],
    notifications: null,
    matchIndex: 0,
    booking: null,
    offer: null,
    onboardingComplete: false,
    // The demo member has already finished four stages, so Home opens on the fire streak.
    attended: 4,
  };
}

function oneOf<T extends string>(values: readonly T[], value: unknown): T | null {
  return typeof value === "string" && (values as readonly string[]).includes(value) ? (value as T) : null;
}

function sanitizeProfile(value: unknown): Profile {
  const raw = value && typeof value === "object" ? (value as Partial<Profile>) : {};
  const handicap = sanitizeHandicap(raw.handicap);
  const focus = Array.isArray(raw.focus)
    ? raw.focus.filter((item): item is Focus => oneOf(FOCUSES, item) !== null).slice(0, 2)
    : [];
  const windows = Array.isArray(raw.windows)
    ? raw.windows.filter((item): item is WindowId => oneOf(WINDOWS, item) !== null)
    : [];
  return {
    birthDate: typeof raw.birthDate === "string" ? raw.birthDate : null,
    intent: oneOf(INTENTS, raw.intent),
    experience: oneOf(EXPERIENCES, raw.experience),
    handicap,
    focus,
    company: oneOf(COMPANIES, raw.company),
    windows,
    cadence: oneOf(CADENCES, raw.cadence),
    rhythm: oneOf(RHYTHMS, raw.rhythm),
    look: oneOf(LOOKS, raw.look),
    skin: typeof raw.skin === "number" && raw.skin >= 0 && raw.skin < SKIN_COUNT ? Math.floor(raw.skin) : emptyProfile().skin,
    dream: oneOf(DREAMS, raw.dream),
  };
}

function sanitizeHandicap(value: unknown): Handicap | null {
  if (value === "unknown") return "unknown";
  if (typeof value === "number" && Number.isFinite(value)) {
    const rounded = Math.round(value);
    if (rounded >= HANDICAP_MIN && rounded <= HANDICAP_MAX) return rounded;
  }
  return null;
}

function sanitizeBooking(value: unknown): Booking | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<Booking>;
  if (typeof raw.slotId !== "string" || typeof raw.title !== "string" || typeof raw.reason !== "string") {
    return null;
  }
  const productId = oneOf(
    ["membership", "juniors", "swing-evaluation", "lessons", "bay", "events", "members-day"] as const,
    raw.productId,
  );
  if (!productId) return null;
  return {
    productId,
    title: raw.title,
    reason: raw.reason,
    buttonLabel: typeof raw.buttonLabel === "string" ? raw.buttonLabel : "",
    slotId: raw.slotId,
    slotLabel: typeof raw.slotLabel === "string" ? raw.slotLabel : "",
    recurring: raw.recurring === true,
    windows: Array.isArray(raw.windows) ? raw.windows.filter((item) => typeof item === "string") : [],
    remind: raw.remind === true,
    redeemedPoints: typeof raw.redeemedPoints === "number" && raw.redeemedPoints > 0 ? Math.floor(raw.redeemedPoints) : undefined,
    earnedPoints: typeof raw.earnedPoints === "number" && raw.earnedPoints > 0 ? Math.floor(raw.earnedPoints) : undefined,
    variant: typeof raw.variant === "string" ? raw.variant : undefined,
    attended: raw.attended === true ? true : undefined,
  };
}

function sanitizeOffer(value: unknown): Offer | null {
  if (value === "members-day") return value;
  return PLANS.find((plan) => plan.id === value)?.id ?? null;
}

export function sanitizePersisted(value: unknown): Persisted | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<Persisted>;
  if (raw.version !== 1) return null;
  const channel = raw.channel === "email" || raw.channel === "phone" ? raw.channel : null;
  const member =
    raw.member && typeof raw.member === "object" && typeof raw.member.name === "string"
      ? {
          name: raw.member.name,
          plan: typeof raw.member.plan === "string" ? raw.member.plan : MOCK_MEMBER.plan,
          points:
            typeof raw.member.points === "number" && Number.isFinite(raw.member.points)
              ? Math.max(0, Math.floor(raw.member.points))
              : MOCK_MEMBER.points,
        }
      : null;
  return {
    version: 1,
    contact: typeof raw.contact === "string" ? raw.contact : null,
    channel,
    member,
    profile: sanitizeProfile(raw.profile),
    answered: Array.isArray(raw.answered)
      ? raw.answered.filter((step): step is QuestionStep => oneOf(QUESTION_STEPS, step) !== null)
      : [],
    notifications: raw.notifications === "allow" || raw.notifications === "not-now" ? raw.notifications : null,
    matchIndex: typeof raw.matchIndex === "number" && raw.matchIndex >= 0 ? Math.floor(raw.matchIndex) : 0,
    booking: sanitizeBooking(raw.booking),
    offer: sanitizeOffer(raw.offer),
    onboardingComplete: raw.onboardingComplete === true,
    attended: typeof raw.attended === "number" && raw.attended >= 0 ? Math.floor(raw.attended) : 0,
  };
}

export async function loadPersisted(): Promise<Persisted | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return sanitizePersisted(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export async function savePersisted(state: Persisted): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
