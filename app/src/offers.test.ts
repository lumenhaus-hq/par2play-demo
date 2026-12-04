import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALLOWED_AMOUNTS, CATALOG } from "./catalog";
import { CHECKOUT_OFFERS, checkoutTotal, optionFor } from "./offers";
import { priceFor } from "./points";

describe("checkout offers", () => {
  it("only uses catalog prices", () => {
    for (const offer of Object.values(CHECKOUT_OFFERS)) {
      for (const option of offer.options) {
        if (option.amount === 0) continue;
        assert.equal(ALLOWED_AMOUNTS.includes(option.amount as (typeof ALLOWED_AMOUNTS)[number]), true, `${offer.id}/${option.id}`);
      }
    }
  });

  it("matches the price the wallet charges for each option", () => {
    for (const offer of Object.values(CHECKOUT_OFFERS)) {
      for (const option of offer.options) {
        assert.equal(priceFor(offer.id, option.id), option.amount, `${offer.id}/${option.id}`);
      }
    }
  });

  it("falls back to the default option", () => {
    assert.equal(optionFor(CHECKOUT_OFFERS.lessons, undefined).id, "pack");
    assert.equal(optionFor(CHECKOUT_OFFERS.lessons, "nope").id, "pack");
    assert.equal(optionFor(CHECKOUT_OFFERS.lessons, "single").amount, CATALOG.lessons.amount);
  });

  it("takes points off up to the balance and the price", () => {
    assert.deepEqual(checkoutTotal(750, 480, true), { redeemed: 480, off: 160, due: 590 });
    assert.deepEqual(checkoutTotal(70, 480, true), { redeemed: 210, off: 70, due: 0 });
    assert.deepEqual(checkoutTotal(100, 10, true), { redeemed: 9, off: 3, due: 97 });
    assert.deepEqual(checkoutTotal(70, 480, false), { redeemed: 0, off: 0, due: 70 });
    assert.deepEqual(checkoutTotal(0, 480, true), { redeemed: 0, off: 0, due: 0 });
  });
});
