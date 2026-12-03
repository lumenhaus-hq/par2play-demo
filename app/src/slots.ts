import type { WindowId } from "./profile";

export type Slot = { id: string; label: string };

export const SLOTS: Record<WindowId, readonly Slot[]> = {
  "weekday-mornings": [
    { id: "tue-0900", label: "Tue · 9:00am" },
    { id: "wed-1000", label: "Wed · 10:00am" },
    { id: "thu-0830", label: "Thu · 8:30am" },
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

export function slotsFor(windows: readonly WindowId[]): Slot[] {
  if (windows.length === 0) {
    return [SLOTS["weekday-mornings"][0], SLOTS["weekday-evenings"][0], SLOTS.weekends[0]];
  }
  return windows.flatMap((windowId) => [...SLOTS[windowId]]);
}
