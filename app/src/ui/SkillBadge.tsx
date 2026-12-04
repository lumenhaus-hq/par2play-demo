import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { BADGE_H, BADGE_W, GLYPH_SHIFT, NUMBER_SIZE, NUMBER_Y, badgeOutline } from "../badges";
import type { BadgeState } from "../journey";
import { font, color } from "./tokens";

const GOLD = "#E9C46A";
const NEXT_FILL = "#0B1A10";
const LOCKED_FILL = "#0E1726";
const LOCKED_RIM = "#2A3446";
/** Muted ink that stays AAA on the locked fill. The wireframe grey failed contrast. */
const LOCKED_INK = "#C2CDDC";
const EARNED_INK = "#05080C";

function palette(state: BadgeState): { rim: string; fill: string; ink: string } {
  switch (state) {
    case "earned":
      return { rim: GOLD, fill: color.lime, ink: EARNED_INK };
    case "next":
      return { rim: color.lime, fill: NEXT_FILL, ink: color.lime };
    case "locked":
      return { rim: LOCKED_RIM, fill: LOCKED_FILL, ink: LOCKED_INK };
    default: {
      const exhaustive: never = state;
      return exhaustive;
    }
  }
}

function Glyph({ n, ink }: { n: number; ink: string }) {
  const stroke = { stroke: ink, strokeWidth: 5, fill: "none" as const, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (n) {
    case 1:
      return (
        <G>
          <Path d="M32 80 L66 26" {...stroke} />
          <Rect x={49} y={34} width={16} height={22} rx={7} fill={ink} transform="rotate(32 57 45)" />
        </G>
      );
    case 2:
      return (
        <G>
          <Circle cx={52} cy={54} r={12} fill={ink} />
          <Path d="M28 54h-8M34 36l-6-6M34 72l-6 6M52 30v-8" {...stroke} />
        </G>
      );
    case 3:
      return (
        <G>
          <Ellipse cx={64} cy={72} rx={13} ry={5} fill={ink} />
          <Path d="M64 70V26" {...stroke} />
          <Path d="M64 26l18 7-18 7z" fill={ink} />
          <Circle cx={30} cy={70} r={6} fill={ink} />
        </G>
      );
    case 4:
      return (
        <G>
          <Path d="M20 74 Q42 50 66 70 L80 72" {...stroke} />
          <Circle cx={20} cy={74} r={6} fill={ink} />
        </G>
      );
    case 5:
      return (
        <G>
          <Path d="M42 78 C40 50 48 36 76 28" {...stroke} />
          <Path d="M66 22 l12 6 -8 11" {...stroke} />
          <Circle cx={42} cy={78} r={6} fill={ink} />
        </G>
      );
    case 6:
      return (
        <G>
          <Path d="M58 78 C60 50 52 36 24 28" {...stroke} />
          <Path d="M34 22 l-12 6 8 11" {...stroke} />
          <Circle cx={58} cy={78} r={6} fill={ink} />
        </G>
      );
    case 7:
      return (
        <G>
          <Path d="M16 74 Q33 62 50 74 T84 74" {...stroke} />
          <Circle cx={50} cy={48} r={8} fill={ink} />
          <Path d="M34 56l-6-6M66 56l6-6M50 34v-6" {...stroke} />
        </G>
      );
    case 8:
      return (
        <G>
          <Path d="M20 78 Q50 0 80 78" {...stroke} />
          <Circle cx={20} cy={78} r={6} fill={ink} />
        </G>
      );
    default:
      return (
        <G>
          <Path d="M28 76h44M32 76l-4-30 14 12 8-18 8 18 14-12-4 30z" {...stroke} />
          <Circle cx={50} cy={30} r={5} fill={ink} />
        </G>
      );
  }
}

/** Shield (1–3), hexagon patch (4–6), or medallion (7–9). Decorative; the parent names it. */
export function SkillBadge({
  stage,
  state,
  width = 72,
  stars = 0,
}: {
  /** 1-based stage number drawn on the badge. */
  stage: number;
  state: BadgeState;
  width?: number;
  /** Legend stars on the Course Boss badge. */
  stars?: number;
}) {
  const { rim, fill, ink } = palette(state);
  const outline = badgeOutline(stage);
  const height = (width * BADGE_H) / BADGE_W;
  const starCount = state === "earned" ? Math.max(0, Math.min(stars, 5)) : 0;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${BADGE_W} ${BADGE_H}`} accessible={false}>
      <Path d={outline} fill={rim} />
      <Path d={outline} fill={fill} transform="translate(50 55) scale(0.84) translate(-50 -55)" />
      <G transform={`translate(0 ${-GLYPH_SHIFT})`}>
        <Glyph n={stage} ink={ink} />
      </G>
      <SvgText
        x={50}
        y={NUMBER_Y}
        textAnchor="middle"
        fontFamily={font.eyebrow}
        fontWeight="600"
        fontSize={NUMBER_SIZE}
        fill={ink}
      >
        {String(stage).padStart(2, "0")}
      </SvgText>
      {starCount > 0
        ? Array.from({ length: starCount }, (_, index) => {
            const x = 50 + (index - (starCount - 1) / 2) * 8;
            return <Circle key={index} cx={x} cy={16} r={2.4} fill={GOLD} />;
          })
        : null}
      {state === "locked" ? (
        <G>
          <Rect x={68} y={72} width={20} height={15} rx={4} fill={LOCKED_RIM} />
          <Path d="M72 72v-5a6 6 0 0 1 12 0v5" stroke={LOCKED_INK} strokeWidth={2.4} fill="none" />
        </G>
      ) : null}
    </Svg>
  );
}
