import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { earnPoints, maxRedeem, POINTS_PER_DOLLAR, pointsToDollars, priceFor, STARTING_POINTS } from "./points";

describe("points wallet", () => {
  it("starts members with a demo balance", () => {
    assert.equal(STARTING_POINTS, 480);
  });

  it("prices catalog offers from one place", () => {
    assert.equal(priceFor("membership"), 200);
    assert.equal(priceFor("membership", "year"), 2400);
    assert.equal(priceFor("lessons"), 100);
    assert.equal(priceFor("lessons", "pack"), 750);
    assert.equal(priceFor("swing-evaluation"), 100);
    assert.equal(priceFor("juniors", "twice"), 399);
    assert.equal(priceFor("members-day"), 0);
  });

  it("earns points on the dollars still paid after redeem", () => {
    assert.equal(earnPoints(100, 40), 60);
    assert.equal(earnPoints(70, 70), 0);
    assert.equal(earnPoints(0, 10), 0);
  });

  it("redeems 3 points for each dollar off", () => {
    assert.equal(POINTS_PER_DOLLAR, 3);
    assert.equal(pointsToDollars(480), 160);
    assert.equal(pointsToDollars(2), 0);
  });

  it("caps redeem at the smaller of balance and price", () => {
    assert.deepEqual(maxRedeem(480, 100), { points: 300, dollars: 100 });
    assert.deepEqual(maxRedeem(40, 100), { points: 39, dollars: 13 });
    assert.deepEqual(maxRedeem(100, 0), { points: 0, dollars: 0 });
  });
});
