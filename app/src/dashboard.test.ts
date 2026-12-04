import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bayHourProgress,
  defaultDay,
  greetingFor,
  homeStats,
  minutesByDay,
  pointsLedger,
  priceLine,
  weekStrip,
} from "./dashboard";
import type { Booking } from "./storage";
import type { Upcoming } from "./upcoming";

const today = new Date(2026, 11, 4, 9, 0);

function session(day: number, minutes = 30): Upcoming {
  return { id: `s${day}`, kind: "Lesson", title: "Lesson", coach: null, date: new Date(2026, 11, day), time: "6:30pm", minutes, place: "Bay 2" };
}

const booking: Booking = {
  productId: "lessons",
  remind: false,
  title: "10 Pack",
  reason: "",
  buttonLabel: "Book lessons",
  slotId: "tue-1800",
  slotLabel: "Tue · 6:00pm",
  recurring: false,
  windows: [],
  redeemedPoints: 480,
  earnedPoints: 590,
};

describe("home dashboard", () => {
  it("greets by time of day", () => {
    assert.equal(greetingFor(new Date(2026, 11, 4, 8)), "Good morning");
    assert.equal(greetingFor(new Date(2026, 11, 4, 13)), "Good afternoon");
    assert.equal(greetingFor(new Date(2026, 11, 4, 19)), "Good evening");
  });

  it("strips days from today", () => {
    const days = weekStrip(today);
    assert.equal(days.length, 5);
    assert.equal(days[0].getDate(), 4);
    assert.equal(days[4].getDate(), 8);
  });

  it("opens on the next session's day, or today", () => {
    assert.equal(defaultDay([session(10), session(8)], today).getDate(), 8);
    assert.equal(defaultDay([], today).getDate(), 4);
  });

  it("counts only booked sessions and real points savings", () => {
    const stats = homeStats([session(8), session(10)], booking, today);
    assert.deepEqual(stats, { sessions: 2, minutes: 60, weeksInARow: 0, savedDollars: 160 });
    assert.deepEqual(homeStats([], null, today), { sessions: 0, minutes: 0, weeksInARow: 0, savedDollars: 0 });
  });

  it("streaks weeks only when this week has a session", () => {
    assert.equal(homeStats([session(5), session(8)], null, today).weeksInARow, 2);
    assert.equal(homeStats([session(8)], null, today).weeksInARow, 0);
  });

  it("charts booked minutes for the next seven days", () => {
    const days = minutesByDay([session(5), session(5, 60), session(20)], today);
    assert.equal(days.length, 7);
    assert.deepEqual(
      days.map((day) => day.minutes),
      [0, 90, 0, 0, 0, 0, 0],
    );
  });

  it("lists earned and spent points from the booking", () => {
    const ledger = pointsLedger(booking);
    assert.deepEqual(
      ledger.earned.map((entry) => entry.points),
      [590, 480],
    );
    assert.equal(ledger.spent[0].detail, "480 points = $160 off");
    assert.deepEqual(pointsLedger(null).spent, []);
  });

  it("measures progress toward a bay hour at 3 pts = $1", () => {
    assert.deepEqual(bayHourProgress(590), { cost: 210, ready: 2, toNext: 40, progress: 170 / 210 });
    assert.deepEqual(bayHourProgress(0), { cost: 210, ready: 0, toNext: 210, progress: 0 });
  });

  it("prices suggestions from the catalog", () => {
    assert.equal(priceLine("lessons"), "$100 · 30 min");
    assert.equal(priceLine("bay"), "$70/hr");
    assert.equal(priceLine("membership"), "$200/mo");
  });
});
