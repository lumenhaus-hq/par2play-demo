/**
 * Skill-badge geometry, ported from the season board wireframe.
 * The stage number sits in a clear band under the glyph. On the source SVG the
 * number baseline collided with the arc (the stage 5 and 6 balls bottom at y=84
 * and the digits started near y=88). Glyphs shift up; the number stays low.
 */

export const BADGE_W = 100;
export const BADGE_H = 112;
/** How far the glyph group moves up, in viewBox units. */
export const GLYPH_SHIFT = 8;
/** Lowest ink in the unshifted art: the stage 5, 6 and 8 balls (cy 78 + r 6). */
export const GLYPH_LOW = 84;
export const NUMBER_Y = 98;
export const NUMBER_SIZE = 8;
export const NUMBER_CLEARANCE = 8;

export function stageNumberClearsGlyph(): boolean {
  const glyphBottom = GLYPH_LOW - GLYPH_SHIFT;
  const numberTop = NUMBER_Y - NUMBER_SIZE;
  return numberTop - glyphBottom >= NUMBER_CLEARANCE;
}

export const SHIELD = "M50 4 L92 18 V54 C92 80 72 98 50 106 C28 98 8 80 8 54 V18 Z";
export const HEX = "M50 4 L92 28 V82 L50 106 L8 82 V28 Z";

export function medallionPath(): string {
  const points: string[] = [];
  for (let i = 0; i < 32; i += 1) {
    const angle = (i * Math.PI) / 16;
    const radius = i % 2 ? 44 : 48;
    points.push(`${(50 + radius * Math.sin(angle)).toFixed(1)} ${(55 - radius * Math.cos(angle)).toFixed(1)}`);
  }
  return `M${points.join(" L")}Z`;
}

export const MEDALLION = medallionPath();

export function badgeOutline(stage: number): string {
  if (stage <= 3) return SHIELD;
  if (stage <= 6) return HEX;
  return MEDALLION;
}
