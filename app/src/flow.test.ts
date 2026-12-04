import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateCode, validateContact } from "./auth";
import {
  commitStep,
  nextStep,
  prevStep,
  progressFor,
  resumeStep,
  skipStep,
  stepsFor,
} from "./flow";
import { ageOn, emptyProfile, isUnder18, type Profile } from "./profile";
import { SLOTS, slotsFor, slotWithinHours } from "./slots";

const today = new Date(2026, 11, 3);

function profile(patch: Partial<Profile> = {}): Profile {
  return { ...emptyProfile(), ...patch };
}

describe("age", () => {
  it("turns 18 on the birthday and stays under 18 the day before", () => {
    assert.equal(ageOn("2008-12-03", today), 18);
    assert.equal(isUnder18("2008-12-03", today), false);
    assert.equal(ageOn("2008-12-04", today), 17);
    assert.equal(isUnder18("2008-12-04", today), true);
    assert.equal(ageOn("2008-12-02", today), 18);
    assert.equal(isUnder18(null, today), false);
    assert.equal(ageOn("2008-02-31", today), null);
  });
});

describe("onboarding steps", () => {
  it("runs skill, goals, rhythm and hero, then recommendations", () => {
    assert.deepEqual(stepsFor(profile()), ["skill", "goals", "rhythm", "hero", "match", "book", "home"]);
    assert.equal(nextStep("skill", profile()), "goals");
    assert.equal(prevStep("goals", profile()), "skill");
    assert.equal(nextStep("goals", profile()), "rhythm");
    assert.equal(nextStep("rhythm", profile()), "hero");
    assert.equal(nextStep("hero", profile()), "match");
  });

  it("counts the four question screens", () => {
    assert.deepEqual(progressFor("skill", profile()), { now: 1, max: 4 });
    assert.deepEqual(progressFor("goals", profile()), { now: 2, max: 4 });
    assert.deepEqual(progressFor("hero", profile()), { now: 4, max: 4 });
    assert.equal(progressFor("match", profile()), null);
  });

  it("clears answers that no longer apply", () => {
    const start = profile({
      experience: "regular",
      handicap: 12,
      intent: "improve",
      focus: ["distance", "short-game", "break-80"],
      company: "friends",
    });
    const skill = commitStep(start, ["skill"], "skill", { experience: "few" });
    assert.equal(skill.profile.handicap, null);
    const capped = commitStep(start, ["goals"], "goals", {
      intent: "improve",
      focus: ["distance", "short-game", "break-80"],
    });
    assert.deepEqual(capped.profile.focus, ["distance", "short-game"]);
    const goals = commitStep(start, ["goals"], "goals", { intent: "fun" });
    assert.deepEqual(goals.profile.focus, []);
    const skipped = skipStep(start, ["skill"], "skill");
    assert.equal(skipped.profile.experience, null);
    assert.equal(skipped.profile.handicap, null);
    const skippedGoals = skipStep(start, [], "goals");
    assert.equal(skippedGoals.profile.company, null);
    const hero = profile({ look: "her", dream: "break-100", rhythm: "weekly", windows: ["weekday-evenings"] });
    const skippedHero = skipStep(hero, [], "hero");
    assert.equal(skippedHero.profile.look, null);
    assert.equal(skippedHero.profile.dream, null);
    const skippedRhythm = skipStep(hero, [], "rhythm");
    assert.equal(skippedRhythm.profile.rhythm, null);
    assert.deepEqual(skippedRhythm.profile.windows, []);
  });

  it("resumes at the first unanswered step and returns home when finished", () => {
    const base = {
      contact: "mason@example.com",
      hasMember: true,
      profile: profile(),
      answered: [] as const,
      onboardingComplete: false,
    };
    assert.equal(resumeStep({ ...base, contact: null }), "welcome");
    assert.equal(resumeStep({ ...base, hasMember: false }), "code");
    assert.equal(resumeStep(base), "skill");
    assert.equal(resumeStep({ ...base, answered: ["skill"] }), "goals");
    assert.equal(resumeStep({ ...base, answered: ["skill", "goals"] }), "rhythm");
    assert.equal(resumeStep({ ...base, answered: ["skill", "goals", "rhythm", "hero"] }), "match");
    assert.equal(resumeStep({ ...base, onboardingComplete: true }), "home");
  });
});

describe("slots", () => {
  it("uses the windows they picked, inside 10am to 10pm, and opens the demo on 6:00pm", () => {
    assert.deepEqual(
      slotsFor(["weekday-evenings"]).map((slot) => slot.label),
      ["Tue · 6:00pm", "Wed · 7:00pm", "Thu · 5:30pm"],
    );
    const open = slotsFor([]);
    assert.equal(open.length, 3);
    assert.equal(open[0]?.label, "Tue · 6:00pm");
    const every = Object.values(SLOTS).flat();
    assert.ok(every.every((slot) => slotWithinHours(slot.label)));
    assert.equal(slotWithinHours("Fri · 9:00am"), false);
    assert.equal(slotWithinHours("Thu · 8:30am"), false);
    assert.equal(slotWithinHours("Fri · 6:00pm"), true);
  });
});

describe("auth", () => {
  it("accepts an email or phone and any 6-digit code", () => {
    assert.equal(validateContact("email", "mason@par2play.com"), null);
    assert.equal(validateContact("email", "mason"), "Enter a valid email.");
    assert.equal(validateContact("phone", "(732) 448-2769"), null);
    assert.equal(validateContact("phone", "123"), "Enter a phone number.");
    assert.equal(validateCode("123456"), null);
    assert.equal(validateCode("12345"), "Enter the 6-digit code.");
    assert.equal(validateCode("12ab56"), "Enter the 6-digit code.");
  });
});
