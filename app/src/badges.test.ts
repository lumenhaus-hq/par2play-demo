import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GLYPH_LOW, GLYPH_SHIFT, NUMBER_CLEARANCE, NUMBER_SIZE, NUMBER_Y, badgeOutline, stageNumberClearsGlyph } from "./badges";

describe("skill badges", () => {
  it("keeps the stage number clear of the arc glyph", () => {
    assert.equal(stageNumberClearsGlyph(), true);
    const glyphBottom = GLYPH_LOW - GLYPH_SHIFT;
    const numberTop = NUMBER_Y - NUMBER_SIZE;
    assert.ok(numberTop - glyphBottom >= NUMBER_CLEARANCE);
  });

  it("uses a shield, a hexagon, then a medallion", () => {
    assert.equal(badgeOutline(1), badgeOutline(3));
    assert.notEqual(badgeOutline(3), badgeOutline(4));
    assert.equal(badgeOutline(4), badgeOutline(6));
    assert.notEqual(badgeOutline(6), badgeOutline(7));
    assert.equal(badgeOutline(7), badgeOutline(9));
  });
});
