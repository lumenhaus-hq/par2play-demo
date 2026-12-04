import { CATALOG, COACHES } from "./catalog";
import type { Focus, Profile } from "./profile";
import type { Booking } from "./storage";

export type Upcoming = {
  id: string;
  kind: string;
  title: string;
  coach: string | null;
  date: Date;
  time: string;
  minutes: number;
  place: string;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const TOPIC: Record<Focus, string> = {
  distance: "Driver speed and carry",
  "short-game": "Chips from tight lies",
  consistency: "Low point and clean contact",
  "break-100": "A plan for blow-up holes",
  "break-90": "Wedges inside 100 yards",
  "break-80": "Putting pace under 20 feet",
};

/** Today if it matches, otherwise the next date on `weekday` (0 = Sunday). */
export function onOrNextWeekday(today: Date, weekday: number): Date {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  while (date.getDay() !== weekday) date.setDate(date.getDate() + 1);
  return date;
}

/** "6:00pm" → "6PM", "5:30pm" → "5:30PM". */
export function compactTime(time: string): string {
  const match = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(time.trim());
  if (!match) return time;
  const hour = match[1];
  const minute = match[2];
  const meridiem = match[3]!.toUpperCase();
  return minute === "00" ? `${hour}${meridiem}` : `${hour}:${minute}${meridiem}`;
}

export function weekdayShort(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

/** Demo lesson that fills Up next, themed by the member's first focus. */
export function sampleLesson(profile: Profile, today: Date): Upcoming {
  const focus = profile.focus[0];
  return {
    id: "sample-lesson",
    kind: `Lesson · ${CATALOG.lessons.minutes} min`,
    title: focus ? TOPIC[focus] : "Chips and pitches",
    coach: COACHES[0],
    date: onOrNextWeekday(today, 5),
    time: "6:00pm",
    minutes: CATALOG.lessons.minutes,
    place: "Bay 2",
  };
}

/** Reads "Tue · 6:00pm" into the matching date (today, if that is the day) and its time. */
export function upcomingFromBooking(booking: Booking, today: Date): Upcoming {
  const [day = "", time = ""] = booking.slotLabel.split(" · ");
  const weekday = WEEKDAYS.findIndex((name) => name === day);
  const lesson = booking.productId === CATALOG.lessons.id;
  return {
    id: "booking",
    kind: lesson ? `Lesson · ${CATALOG.lessons.minutes} min` : "Booked",
    title: booking.title,
    coach: lesson ? COACHES[0] : null,
    date: onOrNextWeekday(today, weekday < 0 ? today.getDay() : weekday),
    time,
    minutes: lesson ? CATALOG.lessons.minutes : 60,
    place: "Bay 1",
  };
}
