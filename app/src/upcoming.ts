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

/** The next date on or after tomorrow that falls on `weekday` (0 = Sunday). */
export function nextWeekday(today: Date, weekday: number): Date {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  while (date.getDay() !== weekday) date.setDate(date.getDate() + 1);
  return date;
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
    date: nextWeekday(today, 4),
    time: "6:30pm",
    minutes: CATALOG.lessons.minutes,
    place: "Bay 2",
  };
}

/** Reads "Tue · 9:00am" into the next matching date and its time. */
export function upcomingFromBooking(booking: Booking, today: Date): Upcoming {
  const [day = "", time = ""] = booking.slotLabel.split(" · ");
  const weekday = WEEKDAYS.findIndex((name) => name === day);
  const lesson = booking.productId === CATALOG.lessons.id;
  return {
    id: "booking",
    kind: lesson ? `Lesson · ${CATALOG.lessons.minutes} min` : "Booked",
    title: booking.title,
    coach: lesson ? COACHES[0] : null,
    date: nextWeekday(today, weekday < 0 ? today.getDay() : weekday),
    time,
    minutes: lesson ? CATALOG.lessons.minutes : 60,
    place: "Bay 1",
  };
}
