import assert from "node:assert/strict";
import { test } from "node:test";
import { offerFeatures } from "./features";

test("lessons back shows the pack saving and the points it earns", () => {
  const [save, earn] = offerFeatures("lessons", 0);
  assert.deepEqual(save, { tag: "You save", value: "$250", label: "on the 10 pack" });
  assert.deepEqual(earn, { tag: "You earn", value: "750", label: "pts on the pack" });
});

test("points saving uses the member's balance at 3 points to $1", () => {
  assert.deepEqual(offerFeatures("bay", 480)[0], { tag: "You save", value: "$70", label: "with your 480 pts" });
  assert.deepEqual(offerFeatures("membership", 480)[0], { tag: "You save", value: "$160", label: "with your 480 pts" });
  assert.deepEqual(offerFeatures("swing-evaluation", 0)[0], { tag: "You save", value: "$100", label: "with 300 pts" });
});

test("juniors save against four single lessons", () => {
  assert.equal(offerFeatures("juniors", 0)[0].value, "$151");
});

test("every value stays short enough to render huge", () => {
  for (const id of ["bay", "membership", "lessons", "swing-evaluation", "juniors", "members-day", "events"] as const) {
    for (const feature of offerFeatures(id, 480)) assert.ok(feature.value.length <= 6, `${id}: ${feature.value}`);
  }
});
