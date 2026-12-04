import type { WindowId } from "./profile";

export type Slot = { id: string; label: string };

/** Venue hours. Booking times stay inside this window, including the ends. */
export const OPEN_MINUTES = 10 * 60;
export const CLOSE_MINUTES = 22 * 60;

export const SLOTS: Record<WindowId, readonly Slot[]> = {
  "weekday-mornings": [
    { id: "tue-1000", label: "Tue · 10:00am" },
    { id: "wed-1100", label: "Wed · 11:00am" },
    { id: "thu-1200", label: "Thu · 12:00pm" },
  ],
  "weekday-evenings": [
    { id: "tue-1800", label: "Tue · 6:00pm" },
    { id: "wed-1900", label: "Wed · 7:00pm" },
    { id: "thu-1730", label: "Thu · 5:30pm" },
  ],
  weekends: [
    { id: "sat-1000", label: "Sat · 10:00am" },
    { id: "sat-1300", label: "Sat · 1:00pm" },
    { id: "sun-1100", label: "Sun · 11:00am" },
  ],
};

export const WINDOW_LABEL: Record<WindowId, string> = {
  "weekday-mornings": "Weekday mornings",
  "weekday-evenings": "Weekday evenings",
  weekends: "Weekends",
};

/** Minutes from midnight for a "h:mmam/pm" clock, or null when the label has none. */
export function clockMinutes(label: string): number | null {
  const match = /(\d{1,2}):(\d{2})\s*(am|pm)/i.exec(label);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3]!.toLowerCase();
  if (meridiem === "pm" && hour !== 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;
  return hour * 60 + minute;
}

export function slotWithinHours(label: string): boolean {
  const minutes = clockMinutes(label);
  return minutes !== null && minutes >= OPEN_MINUTES && minutes <= CLOSE_MINUTES;
}

/** The demo opens on a 6:00pm evening slot. Every offered time is 10am–10pm. */
export function slotsFor(windows: readonly WindowId[]): Slot[] {
  const picked =
    windows.length === 0
      ? [SLOTS["weekday-evenings"][0]!, SLOTS["weekday-mornings"][0]!, SLOTS.weekends[0]!]
      : windows.flatMap((windowId) => [...SLOTS[windowId]]);
  return picked.filter((slot) => slotWithinHours(slot.label));
}
