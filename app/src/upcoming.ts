import { CATALOG, COACHES } from "./catalog";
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

/** The next date on or after tomorrow that falls on `weekday` (0 = Sunday). */
export function nextWeekday(today: Date, weekday: number): Date {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  while (date.getDay() !== weekday) date.setDate(date.getDate() + 1);
  return date;
}

export function weekdayShort(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

/** Reads "Tue · 9:00am" into the next matching date and its time. */
export function upcomingFromBooking(booking: Booking, today: Date): Upcoming {
  const [day = "", time = ""] = booking.slotLabel.split(" · ");
  const weekday = WEEKDAYS.findIndex((name) => name === day);
  const lesson = booking.productId === CATALOG.lessons.id;
  const swing = booking.productId === CATALOG.swingEvaluation.id;
  const minutes = lesson ? CATALOG.lessons.minutes : swing ? CATALOG.swingEvaluation.minutes : 60;
  return {
    id: "booking",
    kind: `${booking.title} · ${minutes} min`,
    title: booking.title,
    coach: lesson || swing ? COACHES[0] : null,
    date: nextWeekday(today, weekday < 0 ? today.getDay() : weekday),
    time,
    minutes,
    place: "Bay 1",
  };
}
