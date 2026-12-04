import { Platform } from "react-native";
import type { Upcoming } from "./upcoming";

const VENUE = "Par2Play, Somerset NJ";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function stamp(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

/** "6:30pm" on the item's date, as a local Date. */
export function startOf(item: Upcoming): Date {
  const match = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(item.time.trim());
  const start = new Date(item.date);
  if (!match) return start;
  const hour = (Number(match[1]) % 12) + (match[3].toLowerCase() === "pm" ? 12 : 0);
  start.setHours(hour, Number(match[2]), 0, 0);
  return start;
}

export function icsFor(item: Upcoming): string {
  const start = startOf(item);
  const end = new Date(start.getTime() + item.minutes * 60_000);
  const who = item.coach ? ` with ${item.coach}` : "";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Par2Play//Members app//EN",
    "BEGIN:VEVENT",
    `UID:${item.id}-${stamp(start)}@par2play`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${item.title}${who}`,
    `LOCATION:${item.place}, ${VENUE}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Downloads an .ics file on web. Native calendars need a module this demo does not ship. */
export function addToCalendar(item: Upcoming): boolean {
  if (Platform.OS !== "web" || typeof document === "undefined") return false;
  const blob = new Blob([icsFor(item)], { type: "text/calendar" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "par2play.ics";
  link.click();
  URL.revokeObjectURL(link.href);
  return true;
}
