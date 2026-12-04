import { useEffect, useId } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import type { Gear } from "../journey";
import { usePrefersReducedMotion } from "../motion";
import type { Look } from "../profile";
import { color } from "./tokens";

export const SKIN_TONES = ["#F6D3B5", "#E0A97E", "#B87A4B", "#7A4A2A"] as const;
const HAIR = ["#6B3E1F", "#2B1B12", "#1A110B", "#120B07"] as const;
const NAVY = color.onLime;
const PANTS = "#24344C";
const GOLD = "#FFD24A";

function auraTint(stage: number, legend: number): string {
  if (legend > 0) return GOLD;
  if (stage >= 6) return "#14D45E";
  if (stage >= 3) return color.lime;
  return "#245BFF";
}

function poloFill(stage: number): string {
  if (stage >= 6) return "#F5F7FA";
  if (stage >= 3) return color.lime;
  return "#4B5B73";
}

/**
 * The member's golfer. Gear layers on as journey stages unlock; Legend levels add stars and a gold aura.
 * Decorative: the caller describes the hero in text.
 */
export function HeroAvatar({
  look,
  skin,
  gear,
  legend = 0,
  size = 160,
  float = true,
  crop = false,
  style,
}: {
  look: Look;
  skin: number;
  gear: readonly Gear[];
  legend?: number;
  size?: number;
  float?: boolean;
  /** Drops the glow and ground shadow so the figure reads as a cutout. */
  crop?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const id = useId().replace(/:/g, "");
  const reduce = usePrefersReducedMotion();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (reduce || !float) {
      cancelAnimation(bob);
      bob.value = 0;
      return;
    }
    bob.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(bob);
  }, [bob, float, reduce]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: -3 * bob.value }] }));

  const has = (item: Gear) => gear.includes(item);
  const stage = gear.length;
  const skinFill = SKIN_TONES[skin] ?? SKIN_TONES[1];
  const hairFill = HAIR[skin] ?? HAIR[1];
  const polo = poloFill(stage);
  const her = look === "her";
  const stars = Math.max(0, Math.min(legend, 5));

  return (
    <View style={[{ width: size, height: (size * 160) / 120 }, style]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ flex: 1 }, motion]}>
        <Svg width="100%" height="100%" viewBox="0 0 120 160">
          <Defs>
            <RadialGradient id={`aura${id}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={auraTint(stage, legend)} stopOpacity={0.55} />
              <Stop offset="0.6" stopColor={auraTint(stage, legend)} stopOpacity={0.16} />
              <Stop offset="1" stopColor={auraTint(stage, legend)} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          {crop ? null : <Circle cx={60} cy={84} r={60} fill={`url(#aura${id})`} />}
          {Array.from({ length: stars }, (_, index) => {
            const x = 60 + (index - (stars - 1) / 2) * 13;
            const y = 10 + Math.abs(index - (stars - 1) / 2) * 3;
            return (
              <Path
                key={index}
                d={`M${x} ${y - 5} L${x + 1.6} ${y - 1.6} L${x + 5} ${y - 1.2} L${x + 2.4} ${y + 1.2} L${x + 3.1} ${y + 4.8} L${x} ${y + 3} L${x - 3.1} ${y + 4.8} L${x - 2.4} ${y + 1.2} L${x - 5} ${y - 1.2} L${x - 1.6} ${y - 1.6} Z`}
                fill={GOLD}
              />
            );
          })}
          {crop ? null : <Ellipse cx={60} cy={151} rx={32} ry={5} fill="#000000" opacity={0.35} />}

          {has("bag") ? (
            <G>
              <Rect x={12} y={80} width={20} height={64} rx={7} fill={NAVY} stroke={color.lime} strokeWidth={1.5} />
              <Rect x={12} y={104} width={20} height={6} fill={color.lime} />
              <Line x1={16} y1={80} x2={14} y2={66} stroke="#B8C2CF" strokeWidth={2} />
              <Line x1={22} y1={80} x2={22} y2={63} stroke="#B8C2CF" strokeWidth={2} />
              <Line x1={28} y1={80} x2={31} y2={67} stroke="#B8C2CF" strokeWidth={2} />
              <Rect x={10} y={62} width={8} height={6} rx={2} fill="#101820" />
              <Rect x={18} y={59} width={9} height={6} rx={2} fill={color.lime} />
              <Rect x={27} y={63} width={8} height={6} rx={2} fill="#101820" />
            </G>
          ) : null}

          {her ? <Path d="M70 24 Q90 28 86 56 Q82 46 72 38 Z" fill={hairFill} /> : null}

          {her ? (
            <G>
              <Rect x={48} y={116} width={9} height={30} rx={4} fill={skinFill} />
              <Rect x={63} y={116} width={9} height={30} rx={4} fill={skinFill} />
              <Rect x={48} y={137} width={9} height={6} fill="#F5F7FA" />
              <Rect x={63} y={137} width={9} height={6} fill="#F5F7FA" />
              <Path d="M43 100 L77 100 L82 122 L38 122 Z" fill={PANTS} />
            </G>
          ) : (
            <G>
              <Rect x={47} y={102} width={11} height={44} rx={4} fill={PANTS} />
              <Rect x={62} y={102} width={11} height={44} rx={4} fill={PANTS} />
            </G>
          )}
          <Rect x={43} y={99} width={34} height={5} rx={2} fill="#101820" />
          <Rect x={57} y={99} width={6} height={5} rx={1} fill={has("trophy") ? GOLD : color.lime} />

          {has("shoes") ? (
            <G>
              <Ellipse cx={52} cy={149} rx={10} ry={4.5} fill="#101820" />
              <Ellipse cx={68} cy={149} rx={10} ry={4.5} fill="#101820" />
              <Ellipse cx={52} cy={147} rx={9} ry={4} fill="#F5F7FA" />
              <Ellipse cx={68} cy={147} rx={9} ry={4} fill="#F5F7FA" />
              <Line x1={46} y1={147} x2={56} y2={146} stroke={color.lime} strokeWidth={2} strokeLinecap="round" />
              <Line x1={62} y1={146} x2={72} y2={147} stroke={color.lime} strokeWidth={2} strokeLinecap="round" />
            </G>
          ) : (
            <G>
              <Ellipse cx={52} cy={148} rx={9} ry={4} fill="#C9D2DC" />
              <Ellipse cx={68} cy={148} rx={9} ry={4} fill="#C9D2DC" />
            </G>
          )}

          <Path d="M44 64 Q36 66 33 80 L42 82 Z" fill={has("jacket") ? "#17733A" : polo} />
          <Rect x={34} y={78} width={8} height={24} rx={4} fill={skinFill} />
          <Path d="M76 64 Q84 66 87 80 L78 82 Z" fill={has("jacket") ? "#17733A" : polo} />
          <Rect x={78} y={78} width={8} height={24} rx={4} fill={skinFill} />

          <Path d="M44 63 Q60 57 76 63 L78 102 Q60 106 42 102 Z" fill={has("jacket") ? "#17733A" : polo} />
          {has("jacket") ? (
            <G>
              <Path d="M53 62 L60 80 L67 62 Z" fill={polo} />
              <Path d="M53 62 L60 80 L56 96" stroke={color.lime} strokeWidth={1.4} fill="none" />
              <Path d="M67 62 L60 80 L64 96" stroke={color.lime} strokeWidth={1.4} fill="none" />
              <Circle cx={70} cy={74} r={2.4} fill={GOLD} />
            </G>
          ) : (
            <G>
              <Path d="M53 61 L60 68 L58 72 L51 64 Z" fill="#F5F7FA" opacity={stage >= 6 ? 0.6 : 0.9} />
              <Path d="M67 61 L60 68 L62 72 L69 64 Z" fill="#F5F7FA" opacity={stage >= 6 ? 0.6 : 0.9} />
              {stage >= 6 ? <Rect x={43} y={80} width={35} height={3} fill={color.lime} /> : null}
            </G>
          )}

          {has("trophy") ? (
            <G>
              <Path d="M27 78 L45 78 Q45 93 36 95 Q27 93 27 78 Z" fill={GOLD} />
              <Path d="M27 81 Q21 82 23 88 Q25 91 29 89" stroke={GOLD} strokeWidth={2} fill="none" />
              <Path d="M45 81 Q51 82 49 88 Q47 91 43 89" stroke={GOLD} strokeWidth={2} fill="none" />
              <Rect x={34} y={95} width={4} height={4} fill={GOLD} />
              <Rect x={30} y={99} width={12} height={3} rx={1} fill="#C99A1C" />
            </G>
          ) : null}
          <Circle cx={38} cy={103} r={5} fill={has("glove") ? "#F5F7FA" : skinFill} />
          {has("glove") ? <Line x1={34} y1={101} x2={42} y2={101} stroke={color.lime} strokeWidth={1.5} /> : null}

          {has("driver") ? (
            <G>
              <Line x1={82} y1={96} x2={95} y2={145} stroke="#101820" strokeWidth={2.4} />
              <Ellipse cx={97} cy={146} rx={9} ry={5.5} fill="#101820" stroke={color.lime} strokeWidth={1.6} />
              <Line x1={92} y1={146} x2={101} y2={144} stroke={color.lime} strokeWidth={1} />
            </G>
          ) : has("club") ? (
            <G>
              <Line x1={82} y1={96} x2={92} y2={146} stroke="#B8C2CF" strokeWidth={2} />
              <Path d="M88 144 L99 146 L98 150 L88 149 Z" fill="#C9D2DC" />
            </G>
          ) : null}
          <Circle cx={82} cy={103} r={5} fill={skinFill} />

          <Rect x={55} y={50} width={10} height={13} rx={3} fill={skinFill} />
          <Circle cx={45} cy={41} r={3.2} fill={skinFill} />
          <Circle cx={75} cy={41} r={3.2} fill={skinFill} />
          <Circle cx={60} cy={40} r={15} fill={skinFill} />
          {her ? (
            <G>
              <Path d="M44 41 Q43 22 60 22 Q77 22 76 41 Q72 28 60 29 Q48 28 44 41 Z" fill={hairFill} />
              <Path d="M44 38 Q41 53 47 59 L48 44 Z" fill={hairFill} />
              <Path d="M76 38 Q79 53 73 59 L72 44 Z" fill={hairFill} />
            </G>
          ) : (
            <Path d="M45 39 Q45 23 60 23 Q75 23 75 39 Q72 30 62 31 Q52 30 45 39 Z" fill={hairFill} />
          )}
          {has("cap") ? (
            <G>
              <Path d="M44 35 Q45 19 60 19 Q75 19 76 35 Z" fill={NAVY} />
              <Path d="M58 33 Q78 30 90 36 Q78 39 60 37 Z" fill={color.lime} />
              <Circle cx={57} cy={27} r={2.4} fill={color.lime} />
            </G>
          ) : null}
          {has("shades") ? (
            <G>
              <Rect x={48} y={37} width={10} height={6} rx={2.5} fill={NAVY} />
              <Rect x={62} y={37} width={10} height={6} rx={2.5} fill={NAVY} />
              <Line x1={58} y1={39} x2={62} y2={39} stroke={NAVY} strokeWidth={1.4} />
              <Line x1={50} y1={38.6} x2={53} y2={38.6} stroke={color.lime} strokeWidth={1} />
              <Line x1={64} y1={38.6} x2={67} y2={38.6} stroke={color.lime} strokeWidth={1} />
            </G>
          ) : (
            <G>
              <Circle cx={54} cy={41} r={1.9} fill="#1A1A1A" />
              <Circle cx={66} cy={41} r={1.9} fill="#1A1A1A" />
              <Line x1={51.5} y1={36.5} x2={56} y2={36} stroke={hairFill} strokeWidth={1.2} strokeLinecap="round" />
              <Line x1={64} y1={36} x2={68.5} y2={36.5} stroke={hairFill} strokeWidth={1.2} strokeLinecap="round" />
            </G>
          )}
          <Circle cx={50} cy={46} r={2.4} fill="#FF7A8A" opacity={0.25} />
          <Circle cx={70} cy={46} r={2.4} fill="#FF7A8A" opacity={0.25} />
          <Path d="M55 47 Q60 51.5 65 47" stroke="#7A3B2A" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </View>
  );
}
