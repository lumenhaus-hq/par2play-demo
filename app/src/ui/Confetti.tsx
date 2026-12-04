import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { color } from "./tokens";

const COLORS = [color.lime, "#FFFFFF", "#245BFF", "#FF8A3D", "#FF6B8A", "#14D45E"] as const;
const DURATION = 1900;

/** Deterministic scatter so a burst looks the same on every render of the same piece. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Piece = {
  dx: number;
  up: number;
  fall: number;
  spin: number;
  tilt: number;
  yaw: number;
  delay: number;
  w: number;
  h: number;
  tint: string;
  round: boolean;
};

function pieces(count: number, spread: number): Piece[] {
  return Array.from({ length: count }, (_, index) => {
    const r = (k: number) => noise(index * 7 + k);
    return {
      dx: (r(1) - 0.5) * spread * 2,
      up: 140 + r(2) * 160,
      fall: 380 + r(3) * 260,
      spin: (r(4) - 0.5) * 1080,
      tilt: (r(9) - 0.5) * 160,
      yaw: (r(10) - 0.5) * 200,
      delay: r(5) * 160,
      w: 6 + r(6) * 5,
      h: 9 + r(7) * 7,
      tint: COLORS[index % COLORS.length]!,
      round: r(8) > 0.7,
    };
  });
}

function Bit({ piece, depth }: { piece: Piece; depth: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(piece.delay, withTiming(1, { duration: DURATION, easing: Easing.linear }));
  }, [piece.delay, t]);
  const style = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: p === 0 ? 0 : p < 0.75 ? 1 : 1 - (p - 0.75) * 4,
      transform: [
        { translateX: piece.dx * (1 - (1 - p) * (1 - p) * (1 - p)) },
        { perspective: 600 },
        { translateY: -piece.up * p + piece.fall * p * p },
        { rotate: `${piece.spin * p}deg` },
        { rotateX: `${(depth ? piece.tilt : 0) * p}deg` },
        { rotateY: `${(depth ? piece.yaw : 0) * p}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.bit,
        {
          width: piece.w,
          height: piece.round ? piece.w : piece.h,
          borderRadius: piece.round ? piece.w / 2 : 2,
          backgroundColor: piece.tint,
        },
        style,
      ]}
    />
  );
}

/**
 * A one-shot burst from a point. Remount with a new key to fire again.
 * Callers skip it under reduced motion.
 */
export function Confetti({
  x = "50%",
  y = 120,
  count = 36,
  spread = 180,
  depth = false,
  onDone,
}: {
  x?: `${number}%` | number;
  y?: number;
  count?: number;
  spread?: number;
  /** Tilts each piece so the first unlock reads as a burst, not flat paper. */
  depth?: boolean;
  onDone?: () => void;
}) {
  useEffect(() => {
    if (!onDone) return;
    const timer = setTimeout(onDone, DURATION + 300);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
      <View style={[styles.origin, { left: x, top: y }]}>
        {pieces(count, spread).map((piece, index) => (
          <Bit key={index} piece={piece} depth={depth} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: "absolute", width: 0, height: 0 },
  bit: { position: "absolute" },
});
