import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BASE_STAGES, bookingFor, journeyFor, starterIsLesson } from "./journey";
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
});
