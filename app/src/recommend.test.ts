import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALLOWED_AMOUNTS, CATALOG } from "./catalog";
import { emptyProfile, type Profile } from "./profile";
import {
  dollarAmounts,
  nextRecommendationIndex,
  rankRecommendations,
  recommendationsFor,
  whyThisFits,
  type Recommendation,
} from "./recommend";

const today = new Date(2026, 11, 3);

function profile(patch: Partial<Profile> = {}): Profile {
  return { ...emptyProfile(), ...patch };
}

function ids(list: readonly Recommendation[]): string[] {
  return list.map((item) => item.id);
}

describe("rankRecommendations", () => {
  it("sends players under 18 to Juniors first", () => {
    const list = rankRecommendations(profile({ birthDate: "2012-01-01" }), today);
    assert.deepEqual(ids(list), ["juniors"]);
    assert.equal(list[0]?.buttonLabel, CATALOG.juniors.buttonLabel);
    assert.match(list[0]?.reason ?? "", /\$249 a month/);
    assert.equal(list[0]?.recurring, false);
  });

  it("treats a parent signing up a kid as Juniors even when the member is an adult", () => {
    const list = rankRecommendations(
      profile({ birthDate: "1988-04-02", intent: "kid" }),
      today,
    );
    assert.equal(list[0]?.id, "juniors");
  });

  it("books a swing evaluation when they have never played", () => {
    const list = rankRecommendations(
      profile({ birthDate: "1990-04-02", experience: "never", intent: "improve" }),
      today,
    );
    assert.deepEqual(ids(list), ["swing-evaluation"]);
    assert.equal(list[0]?.buttonLabel, "Book swing evaluation");
    assert.match(list[0]?.reason ?? "", /50-minute/);
    assert.match(list[0]?.reason ?? "", /\$100/);
  });

  it("books a swing evaluation when a regular does not know their handicap", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "1990-04-02",
        experience: "regular",
        handicap: "unknown",
        intent: "sharp",
        company: "solo",
      }),
      today,
    );
    assert.deepEqual(ids(list), ["swing-evaluation"]);
  });

  it("offers lessons when they want to get better and have played", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "1990-04-02",
        intent: "improve",
        experience: "few",
        company: "solo",
      }),
      today,
    );
    assert.deepEqual(ids(list), ["lessons"]);
    const lesson = list[0];
    assert.equal(lesson?.buttonLabel, "Book lessons");
    assert.deepEqual(lesson?.coaches, ["Nick Schiavo", "Nick Monticello"]);
    assert.match(lesson?.reason ?? "", /Nick Schiavo or Nick Monticello/);
    assert.match(lesson?.reason ?? "", /\$100/);
    assert.match(lesson?.reason ?? "", /\$750/);
    assert.equal(lesson?.recurring, false);
  });

  it("ranks a swing evaluation ahead of lessons when the handicap is unknown", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "1990-04-02",
        intent: "improve",
        experience: "regular",
        handicap: "unknown",
      }),
      today,
    );
    assert.deepEqual(ids(list), ["swing-evaluation", "lessons"]);
  });

  it("books a bay for fun with friends or family", () => {
    const fromIntent = rankRecommendations(
      profile({ birthDate: "1990-04-02", intent: "fun", experience: "few", company: "solo" }),
      today,
    );
    const fromCompany = rankRecommendations(
      profile({ birthDate: "1990-04-02", intent: "sharp", experience: "regular", handicap: 12, company: "friends" }),
      today,
    );
    assert.deepEqual(ids(fromIntent), ["bay"]);
    assert.deepEqual(ids(fromCompany), ["bay"]);
    assert.equal(fromIntent[0]?.buttonLabel, "Book a Bay");
    assert.match(fromIntent[0]?.reason ?? "", /\$70 an hour/);
  });

  it("turns bay and lesson matches into a weekly hold when they want the same slot", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "1990-04-02",
        intent: "improve",
        experience: "regular",
        handicap: 12,
        company: "friends",
        cadence: "same-slot",
      }),
      today,
    );
    assert.deepEqual(ids(list), ["lessons", "bay"]);
    assert.equal(list[0]?.title, "Weekly lessons");
    assert.equal(list[0]?.recurring, true);
    assert.match(list[0]?.reason ?? "", /same slot held each week/);
    assert.equal(list[1]?.title, "Weekly bay");
    assert.equal(list[1]?.recurring, true);
    assert.equal(list[0]?.buttonLabel, "Book lessons");
    assert.equal(list[1]?.buttonLabel, "Book a Bay");
  });

  it("does not turn a swing evaluation into a weekly hold", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "1990-04-02",
        experience: "never",
        cadence: "same-slot",
      }),
      today,
    );
    assert.equal(list[0]?.id, "swing-evaluation");
    assert.equal(list[0]?.recurring, false);
  });

  it("offers events for coworkers, after a bay when both match", () => {
    const only = rankRecommendations(
      profile({ birthDate: "1990-04-02", company: "coworkers", experience: "regular", handicap: 8 }),
      today,
    );
    assert.deepEqual(ids(only), ["events"]);
    assert.equal(only[0]?.reason, "Price on request.");
    assert.equal(only[0]?.buttonLabel, "See events");
    assert.deepEqual(dollarAmounts(only[0]?.reason ?? ""), []);

    const both = rankRecommendations(
      profile({ birthDate: "1990-04-02", intent: "fun", company: "coworkers", experience: "few" }),
      today,
    );
    assert.deepEqual(ids(both), ["bay", "events"]);
  });

  it("keeps a fixed order when several rules match", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "2014-06-01",
        intent: "improve",
        experience: "never",
        company: "coworkers",
        cadence: "same-slot",
      }),
      today,
    );
    assert.deepEqual(ids(list), ["juniors", "swing-evaluation", "events"]);
  });

  it("returns nothing when no rule matches", () => {
    const list = rankRecommendations(
      profile({
        birthDate: "1990-04-02",
        intent: "sharp",
        experience: "regular",
        handicap: 10,
        company: "solo",
        cadence: "flexible",
      }),
      today,
    );
    assert.deepEqual(list, []);
  });

  it("builds the why line from answers and not from new prices", () => {
    const reason = whyThisFits(
      profile({
        birthDate: "1990-04-02",
        intent: "improve",
        experience: "regular",
        handicap: 12,
        company: "friends",
        cadence: "same-slot",
      }),
      today,
    );
    assert.match(reason, /^Picked because: /);
    assert.match(reason, /get better/);
    assert.match(reason, /regularly/);
    assert.equal(reason.includes("$"), false);
  });

  it("puts the free members day first when they chose it", () => {
    const list = recommendationsFor(profile({ intent: "fun", experience: "few" }), today, "members-day");
    assert.deepEqual(ids(list), ["members-day", "bay"]);
    assert.match(list[0]?.reason ?? "", /\$70/);
  });

  it("leads with Juniors once when a junior plan was chosen", () => {
    const list = recommendationsFor(profile({ intent: "kid", experience: "never" }), today, "junior");
    assert.deepEqual(ids(list), ["juniors", "swing-evaluation"]);
    assert.deepEqual(ids(recommendationsFor(profile({ intent: "fun" }), today, null)), ["bay"]);
  });

  it("moves to the next recommendation and wraps", () => {
    assert.equal(nextRecommendationIndex(0, 3), 1);
    assert.equal(nextRecommendationIndex(2, 3), 0);
    assert.equal(nextRecommendationIndex(0, 1), 0);
    assert.equal(nextRecommendationIndex(0, 0), 0);
  });

  it("uses only catalog prices and the allowed book labels", () => {
    const samples: Profile[] = [
      profile({ birthDate: "2010-01-01", intent: "kid", experience: "never" }),
      profile({ birthDate: "1990-04-02", intent: "improve", experience: "regular", handicap: 15, company: "friends", cadence: "same-slot" }),
      profile({ birthDate: "1990-04-02", intent: "fun", experience: "few", company: "coworkers" }),
      profile({ birthDate: "1990-04-02", experience: "regular", handicap: "unknown", intent: "improve" }),
    ];
    const allowedLabels = new Set([
      "See Juniors",
      "Book swing evaluation",
      "Book lessons",
      "Book a Bay",
      "See events",
    ]);
    for (const sample of samples) {
      for (const item of rankRecommendations(sample, today)) {
        assert.equal(allowedLabels.has(item.buttonLabel), true, item.buttonLabel);
        if (item.buttonLabel.startsWith("Book a ")) {
          assert.equal(item.buttonLabel, "Book a Bay");
        }
        for (const amount of dollarAmounts(`${item.reason} ${item.title}`)) {
          assert.equal(ALLOWED_AMOUNTS.includes(amount as (typeof ALLOWED_AMOUNTS)[number]), true, String(amount));
        }
        if (item.id !== "lessons") assert.deepEqual(item.coaches, []);
      }
    }
  });
});
