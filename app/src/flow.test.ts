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
import { slotsFor } from "./slots";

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
  it("keeps the five questions in order, with match after them", () => {
    assert.deepEqual(stepsFor(profile()).slice(0, 6), ["you", "experience", "looking", "time", "social", "match"]);
    assert.equal(nextStep("experience", profile()), "looking");
    assert.equal(prevStep("social", profile()), "time");
    assert.equal(nextStep("social", profile()), "match");
  });

  it("counts the five questions", () => {
    assert.deepEqual(progressFor("you", profile()), { now: 1, max: 5 });
    assert.deepEqual(progressFor("social", profile()), { now: 5, max: 5 });
    assert.equal(progressFor("match", profile()), null);
  });

  it("clears answers that no longer apply", () => {
    const start = profile({
      experience: "regular",
      handicap: 12,
      intent: "improve",
      focus: ["distance", "short-game", "break-80"],
    });
    const experience = commitStep(start, ["experience"], "experience", { experience: "few" });
    assert.equal(experience.profile.handicap, null);
    const capped = commitStep(start, ["looking"], "looking", {
      intent: "improve",
      focus: ["distance", "short-game", "break-80"],
    });
    assert.deepEqual(capped.profile.focus, ["distance", "short-game"]);
    const looking = commitStep(start, ["looking"], "looking", { intent: "fun" });
    assert.deepEqual(looking.profile.focus, []);
    const skipped = skipStep(start, ["experience"], "experience");
    assert.equal(skipped.profile.experience, null);
    assert.equal(skipped.profile.handicap, null);
  });

  it("resumes at the first unanswered step and returns home when finished", () => {
    const base = {
      contact: "mason@example.com",
      hasMember: true,
      profile: profile(),
      answered: [] as const,
      onboardingComplete: false,
    };
    assert.equal(resumeStep({ ...base, contact: null }), "sign-in");
    assert.equal(resumeStep({ ...base, hasMember: false }), "code");
    assert.equal(resumeStep(base), "you");
    assert.equal(resumeStep({ ...base, answered: ["you", "experience"] }), "looking");
    assert.equal(resumeStep({ ...base, onboardingComplete: true }), "home");
  });
});

describe("slots", () => {
  it("uses the windows they picked", () => {
    assert.deepEqual(
      slotsFor(["weekday-evenings"]).map((slot) => slot.label),
      ["Tue · 6:00pm", "Wed · 7:00pm", "Thu · 5:30pm"],
    );
    assert.equal(slotsFor([]).length, 3);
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
