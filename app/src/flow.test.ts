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
  it("asks handicap only after regularly, and focus only when getting better", () => {
    assert.deepEqual(stepsFor(profile({ experience: "few", intent: "fun" })).slice(0, 6), [
      "hello",
      "dob",
      "intent",
      "played",
      "company",
      "windows",
    ]);
    assert.equal(nextStep("played", profile({ experience: "regular", intent: "fun" })), "handicap");
    assert.equal(nextStep("handicap", profile({ experience: "regular", intent: "fun" })), "company");
    assert.equal(nextStep("played", profile({ experience: "few", intent: "improve" })), "focus");
    assert.equal(
      nextStep("handicap", profile({ experience: "regular", intent: "improve" })),
      "focus",
    );
    assert.equal(prevStep("company", profile({ experience: "few", intent: "fun" })), "played");
    assert.equal(prevStep("focus", profile({ experience: "few", intent: "improve" })), "played");
    assert.equal(prevStep("company", profile({ experience: "regular", intent: "improve" })), "focus");
  });

  it("counts only the questions that apply", () => {
    const answers = profile({ experience: "regular", intent: "improve" });
    assert.deepEqual(progressFor("hello", answers), { now: 1, max: 10 });
    assert.deepEqual(progressFor("notifications", answers), { now: 10, max: 10 });
    assert.equal(progressFor("match", answers), null);
    const shorter = profile({ experience: "few", intent: "fun" });
    assert.deepEqual(progressFor("notifications", shorter), { now: 8, max: 8 });
  });

  it("clears answers that no longer apply", () => {
    const start = profile({
      experience: "regular",
      handicap: 12,
      intent: "improve",
      focus: ["distance", "short-game", "break-80"],
    });
    const played = commitStep(start, ["played", "handicap", "focus"], "played", { experience: "few" });
    assert.equal(played.profile.handicap, null);
    assert.equal(played.answered.includes("handicap"), false);
    const capped = commitStep(start, ["focus"], "focus", {
      focus: ["distance", "short-game", "break-80"],
    });
    assert.deepEqual(capped.profile.focus, ["distance", "short-game"]);

    const intent = commitStep(start, ["intent", "focus"], "intent", { intent: "fun" });
    assert.deepEqual(intent.profile.focus, []);
    assert.equal(intent.answered.includes("focus"), false);

    const skipped = skipStep(start, ["played", "handicap"], "played");
    assert.equal(skipped.profile.experience, null);
    assert.equal(skipped.profile.handicap, null);
    assert.deepEqual(skipped.answered, ["played"]);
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
    assert.equal(resumeStep(base), "hello");
    assert.equal(
      resumeStep({
        ...base,
        profile: profile({ experience: "regular" }),
        answered: ["hello", "dob", "intent", "played"],
      }),
      "handicap",
    );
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
