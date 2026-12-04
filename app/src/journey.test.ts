import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BASE_STAGES, bookingFor, etaFor, journeyFor, starterIsLesson, streakFor } from "./journey";
import { STARTER_VARIANT } from "./points";
import { emptyProfile, type Profile } from "./profile";

function profile(patch: Partial<Profile> = {}): Profile {
  return { ...emptyProfile(), ...patch };
}

describe("hero journey", () => {
  it("starts new golfers with a free swing evaluation and regulars with a free lesson", () => {
    assert.equal(starterIsLesson(profile({ experience: "never" })), false);
    assert.equal(starterIsLesson(profile({ experience: "regular", handicap: "unknown" })), false);
    assert.equal(starterIsLesson(profile({ experience: "regular", handicap: 14 })), true);
    assert.deepEqual(bookingFor(0, profile()), {
      product: "swing-evaluation",
      variant: STARTER_VARIANT,
      label: "Book your free swing evaluation",
      detail: "Free · 50 min",
      price: "Free",
      per: ["swing evaluation", "50 min"],
      was: 100,
    });
    assert.equal(bookingFor(0, profile({ experience: "regular", handicap: 14 })).product, "lessons");
  });

  it("unlocks one stage and one piece of gear per session", () => {
    const start = journeyFor("Mason", profile(), 0);
    assert.equal(start.level, "Newcomer");
    assert.equal(start.next.title, "First Swing");
    assert.deepEqual(start.gear, []);
    const three = journeyFor("Mason", profile(), 3);
    assert.equal(three.level, "Range Regular");
    assert.equal(three.next.title, "Fairway Finder");
    assert.deepEqual(three.gear, ["club", "cap", "glove"]);
  });

  it("names the finale after the dream and keeps adding Legend levels", () => {
    const her = profile({ dream: "long-drive", look: "her" });
    const done = journeyFor("Ava", her, BASE_STAGES);
    assert.equal(done.level, "Long Drive Queen");
    assert.equal(done.next.title, "Legend II");
    assert.equal(done.stages.length, BASE_STAGES + 1);
    assert.equal(journeyFor("Ava", her, BASE_STAGES + 2).next.title, "Legend IV");
  });

  it("tells a story from the onboarding answers", () => {
    const mason = profile({ intent: "improve", focus: ["break-90"], company: "friends", rhythm: "weekly" });
    const journey = journeyFor("Mason", mason, 1);
    assert.equal(journey.title, "Mason's road to breaking 90");
    assert.match(journey.tagline, /one visit a week/);
    assert.match(journey.stages[1]!.story, /bogey golf/);
    assert.match(journey.stages[7]!.story, /your friends/);
    assert.equal(journeyFor("Chris", profile({ dream: "hole-in-one" }), 0).title, "Chris' road to a hole in one");
  });

  it("books the next session from the main goal", () => {
    assert.equal(bookingFor(2, profile({ intent: "kid" })).product, "juniors");
    assert.equal(bookingFor(2, profile({ intent: "fun", company: "friends" })).label, "Book a bay with your friends");
    assert.equal(bookingFor(1, profile({ intent: "improve" })).product, "lessons");
    assert.equal(bookingFor(2, profile({ intent: "improve" })).product, "bay");
  });

  it("prices the next stage and lists what it gives", () => {
    const fresh = journeyFor("Mason", profile({ experience: "regular", handicap: 12, intent: "improve", focus: ["short-game"] }), 0);
    assert.equal(fresh.nextBooking.price, "Free");
    assert.equal(fresh.nextBooking.was, 100);
    assert.deepEqual(fresh.nextPerks.map((perk) => perk.icon), ["learn", "coach", "gear"]);
    assert.equal(fresh.nextPerks[2]!.text, "Unlocks the starter iron");
    const rookie = journeyFor("Mason", profile({ intent: "improve", focus: ["short-game"] }), 1);
    assert.equal(rookie.nextBooking.price, "$100");
    assert.equal(rookie.nextPerks[0]!.text, "Chips and pitches inside 50 yards");
    assert.equal(rookie.nextBooking.per[1], "Earn 100 pts");
    assert.ok(rookie.nextPerks.length <= 3);
  });

  it("says how far away each milestone is at their rhythm", () => {
    assert.equal(etaFor(0, 1, "weekly"), null);
    assert.equal(etaFor(1, 1, "weekly"), "Next session");
    assert.equal(etaFor(2, 1, "weekly"), "1 wk away");
    assert.equal(etaFor(8, 1, null), "7 wks away");
    assert.equal(etaFor(4, 1, "twice-month"), "6 wks away");
    assert.equal(etaFor(8, 0, "monthly"), "7 mo away");
  });

  it("cheers the streak by how hot it is", () => {
    assert.deepEqual(streakFor(1, 0, "Atul"), { tone: "start", weeks: 1, lessons: 0, message: "Let's get you started, Atul" });
    assert.equal(streakFor(2, 1, "Atul").tone, "warm");
    assert.equal(streakFor(1, 4, "Atul").tone, "fire");
    assert.equal(streakFor(1, 4, "Atul").message, "You're on fire, Atul. Keep going");
    assert.equal(streakFor(3, 4, "Atul").message, "You're on fire, Atul. Keep going");
    assert.equal(streakFor(0, 2, "Atul").tone, "cold");
    assert.equal(streakFor(-1, 2, "Atul").weeks, 0);
  });
});
