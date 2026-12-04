import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BASE_STAGES, badgeState, bookingFor, etaFor, journeyFor, starterIsLesson, streakFor } from "./journey";
import { STARTER_VARIANT } from "./points";
import { emptyProfile, type Profile } from "./profile";

function profile(patch: Partial<Profile> = {}): Profile {
  return { ...emptyProfile(), ...patch };
}

const SKILL_LINES = [
  "Build a grip and setup that repeats",
  "Hit the ball first, then the turf",
  "Lag long putts to tap-in range",
  "Chip it low and let it roll close",
  "Hit a controlled cut",
  "Hit a controlled draw",
  "Splash out of a bunker in one",
  "Pitch it high and stop it fast",
  "Plan a round and post a score",
] as const;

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

  it("names nine skill stages and unlocks a badge, not gear", () => {
    const start = journeyFor("Mason", profile(), 0);
    assert.equal(start.level, "Newcomer");
    assert.equal(start.next.title, "Locked In");
    assert.equal(start.next.mark, "In");
    assert.equal(start.stages.length, 9);
    const four = journeyFor("Atul", profile(), 4);
    assert.equal(four.level, "Bump & Run");
    assert.equal(four.next.title, "Shape Shifter");
    assert.equal(four.next.mark, "Shifter");
    assert.equal(four.next.learn, "Hit a controlled cut");
    assert.equal(badgeState(3, 4), "earned");
    assert.equal(badgeState(4, 4), "next");
    assert.equal(badgeState(5, 4), "locked");
    assert.deepEqual(
      four.stages.map((stage) => stage.learn),
      [...SKILL_LINES],
    );
  });

  it("keeps the skill lines the same for every golfer and adds stars after stage 9", () => {
    const mason = journeyFor("Mason", profile({ intent: "improve", focus: ["break-90"], dream: "long-drive", look: "her" }), 1);
    const ava = journeyFor("Ava", profile({ dream: "long-drive", look: "her" }), 1);
    assert.deepEqual(
      mason.stages.map((stage) => stage.title),
      ava.stages.map((stage) => stage.title),
    );
    assert.equal(mason.stages[8]!.title, "Course Boss");
    const done = journeyFor("Ava", profile({ dream: "long-drive", look: "her" }), BASE_STAGES);
    assert.equal(done.level, "Course Boss");
    assert.equal(done.legend, 0);
    assert.equal(done.next.legend, 1);
    assert.equal(done.stages.length, BASE_STAGES);
    const starred = journeyFor("Ava", profile(), BASE_STAGES + 2);
    assert.equal(starred.legend, 2);
    assert.equal(starred.level, "Course Boss");
    assert.match(starred.nextPerks.at(-1)?.text ?? "", /Add a star to the Course Boss badge/);
  });

  it("keeps the road title from onboarding and a steady pace", () => {
    const mason = profile({ intent: "improve", focus: ["break-90"], company: "friends", rhythm: "weekly" });
    const journey = journeyFor("Mason", mason, 1);
    assert.equal(journey.title, "Mason's road to breaking 90");
    assert.match(journey.tagline, /one visit a week/);
    assert.equal(journey.stages[4]!.learn, "Hit a controlled cut");
    assert.equal(journeyFor("Chris", profile({ dream: "hole-in-one" }), 0).title, "Chris' road to a hole in one");
  });

  it("books the next session from the main goal", () => {
    assert.equal(bookingFor(2, profile({ intent: "kid" })).product, "juniors");
    assert.equal(bookingFor(2, profile({ intent: "fun", company: "friends" })).label, "Book a bay with your friends");
    assert.equal(bookingFor(1, profile({ intent: "improve" })).product, "lessons");
    assert.equal(bookingFor(2, profile({ intent: "improve" })).product, "bay");
  });

  it("prices the next stage and names the badge, not gear", () => {
    const fresh = journeyFor("Mason", profile({ experience: "regular", handicap: 12, intent: "improve", focus: ["short-game"] }), 0);
    assert.equal(fresh.nextBooking.price, "Free");
    assert.equal(fresh.nextBooking.was, 100);
    assert.deepEqual(fresh.nextPerks.map((perk) => perk.icon), ["learn", "coach", "learn"]);
    assert.equal(fresh.nextPerks[2]!.text, "Earn the Locked In badge");
    const rookie = journeyFor("Mason", profile({ intent: "improve", focus: ["short-game"] }), 1);
    assert.equal(rookie.nextBooking.price, "$100");
    assert.equal(rookie.nextPerks[0]!.text, "Hit the ball first, then the turf");
    assert.equal(rookie.nextBooking.per[1], "Earn 100 pts");
    assert.ok(rookie.nextPerks.length <= 3);
    assert.equal(rookie.nextPerks.some((perk) => /iron|cap|glove|shoes|bag|shades|driver|jacket|trophy/i.test(perk.text)), false);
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
