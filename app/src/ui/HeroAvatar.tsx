import { useEffect, useId } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { usePrefersReducedMotion } from "../motion";
import type { Look } from "../profile";
import { color } from "./tokens";

export const SKIN_TONES = ["#F6D3B5", "#E0A97E", "#B87A4B", "#7A4A2A"] as const;
const HAIR = ["#6B3E1F", "#2B1B12", "#1A110B", "#120B07"] as const;
const NAVY = color.onLime;
const PANTS = "#24344C";

/**
 * The member's golfer, as a cutout. Stages unlock badges, not clothes.
 * Decorative: the caller describes the hero in text.
 */
export function HeroAvatar({
  look,
  skin,
  size = 160,
  float = true,
  crop = false,
  style,
}: {
  look: Look;
  skin: number;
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

  const skinFill = SKIN_TONES[skin] ?? SKIN_TONES[1];
  const hairFill = HAIR[skin] ?? HAIR[1];
  const polo = color.lime;
  const her = look === "her";

  return (
    <View style={[{ width: size, height: (size * 160) / 120 }, style]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ flex: 1 }, motion]}>
        <Svg width="100%" height="100%" viewBox="0 0 120 160">
          <Defs>
            <RadialGradient id={`aura${id}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={color.lime} stopOpacity={0.4} />
              <Stop offset="0.6" stopColor={color.lime} stopOpacity={0.12} />
              <Stop offset="1" stopColor={color.lime} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          {crop ? null : <Circle cx={60} cy={84} r={60} fill={`url(#aura${id})`} />}
          {crop ? null : <Ellipse cx={60} cy={151} rx={32} ry={5} fill="#000000" opacity={0.35} />}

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
          <Rect x={57} y={99} width={6} height={5} rx={1} fill={color.lime} />

          <G>
            <Ellipse cx={52} cy={148} rx={9} ry={4} fill="#C9D2DC" />
            <Ellipse cx={68} cy={148} rx={9} ry={4} fill="#C9D2DC" />
          </G>

          <Path d="M44 64 Q36 66 33 80 L42 82 Z" fill={polo} />
          <Rect x={34} y={78} width={8} height={24} rx={4} fill={skinFill} />
          <Path d="M76 64 Q84 66 87 80 L78 82 Z" fill={polo} />
          <Rect x={78} y={78} width={8} height={24} rx={4} fill={skinFill} />

          <Path d="M44 63 Q60 57 76 63 L78 102 Q60 106 42 102 Z" fill={polo} />
          <G>
            <Path d="M53 61 L60 68 L58 72 L51 64 Z" fill="#F5F7FA" />
            <Path d="M67 61 L60 68 L62 72 L69 64 Z" fill="#F5F7FA" />
          </G>
          <Circle cx={38} cy={103} r={5} fill={skinFill} />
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
          <G>
            <Path d="M44 34 Q46 22 60 22 Q74 22 76 34 Z" fill={NAVY} />
            <Path d="M56 33 Q78 29 92 36 Q76 40 58 37 Z" fill={color.lime} />
          </G>
          <G>
            <Circle cx={54} cy={41} r={1.9} fill="#1A1A1A" />
            <Circle cx={66} cy={41} r={1.9} fill="#1A1A1A" />
            <Line x1={51.5} y1={36.5} x2={56} y2={36} stroke={hairFill} strokeWidth={1.2} strokeLinecap="round" />
            <Line x1={64} y1={36} x2={68.5} y2={36.5} stroke={hairFill} strokeWidth={1.2} strokeLinecap="round" />
          </G>
          <Circle cx={50} cy={46} r={2.4} fill="#FF7A8A" opacity={0.25} />
          <Circle cx={70} cy={46} r={2.4} fill="#FF7A8A" opacity={0.25} />
          <Path d="M55 47 Q60 51.5 65 47" stroke="#7A3B2A" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </View>
  );
}
