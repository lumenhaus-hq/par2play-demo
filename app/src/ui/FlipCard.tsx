import { LinearGradient } from "expo-linear-gradient";
import { RefreshCw } from "lucide-react-native";
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Platform, StyleSheet, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import type { Feature } from "../features";
import { selection } from "../haptics";
import { usePrefersReducedMotion } from "../motion";
import { enterEase } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, font, radius as radii, space } from "./tokens";

const FLIP_MS = 620;
/** Hover intent, so a pointer passing over a list does not flip every card it crosses. */
const HOVER_DELAY_MS = 140;
const TOGGLE = 32;

type PointerEventLike = { nativeEvent: { pointerType?: string } };

/** Hidden faces leave the tab order and the accessibility tree; web only, native relies on pointerEvents. */
function setInert(node: ComponentRef<typeof View> | null, inert: boolean) {
  if (Platform.OS !== "web" || !node) return;
  (node as unknown as HTMLElement).inert = inert;
}

/**
 * A card that turns over to a lime back face. A mouse flips it on hover; touch and
 * keyboard use the round button in the corner, which sits beside the faces so no
 * control is nested inside another.
 */
export function FlipCard({
  label,
  front,
  back,
  onPressBack,
  radius = radii.card,
  tint = [color.lime, color.limePressed],
  toggle = "inset",
  flipped: shared,
  style,
}: {
  /** Names the flip button, e.g. "Bay details". */
  label: string;
  front: ReactNode;
  back: ReactNode;
  /** Makes the whole back face one button, named by what it shows. */
  onPressBack?: () => void;
  radius?: number;
  /** Back-face gradient; navy type on it must stay AAA. */
  tint?: readonly [string, string];
  /** "inset" sits over a photo corner; "edge" straddles the top edge so it never covers content. */
  toggle?: "inset" | "edge";
  /** Set by a parent that flips a group of cards together; the card then has no button of its own. */
  flipped?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = usePrefersReducedMotion();
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const flipped = (shared ?? pinned) || hovered;
  /** The back mounts on demand so hidden faces add nothing to the page or its text. */
  const [mounted, setMounted] = useState(false);
  const turn = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frontRef = useRef<ComponentRef<typeof View>>(null);
  const backRef = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    const duration = reduce ? 160 : FLIP_MS;
    turn.value = withTiming(flipped ? 1 : 0, { duration, easing: enterEase });
    setInert(frontRef.current, flipped);
    setInert(backRef.current, !flipped);
    if (flipped) {
      setMounted(true);
      return;
    }
    const unmount = setTimeout(() => setMounted(false), duration);
    return () => clearTimeout(unmount);
  }, [flipped, reduce, turn]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const lift = useAnimatedStyle(() => ({
    transform: [{ scale: reduce ? 1 : interpolate(turn.value, [0, 1], [1, 1.03]) }],
    zIndex: turn.value > 0 ? 2 : 0,
  }));
  const frontFace = useAnimatedStyle(() =>
    reduce
      ? { opacity: 1 - turn.value }
      : {
          transform: [{ perspective: 1400 }, { rotateY: `${turn.value * 180}deg` }],
        },
  );
  const backFace = useAnimatedStyle(() =>
    reduce
      ? { opacity: turn.value }
      : {
          transform: [{ perspective: 1400 }, { rotateY: `${turn.value * 180 - 180}deg` }],
        },
  );
  const spin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value * 180}deg` }],
  }));

  function hoverIn(event: PointerEventLike) {
    if (event.nativeEvent.pointerType !== "mouse") return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setHovered(true), HOVER_DELAY_MS);
  }

  function hoverOut(event: PointerEventLike) {
    if (event.nativeEvent.pointerType !== "mouse") return;
    if (timer.current) clearTimeout(timer.current);
    setHovered(false);
  }

  const backBody = (
    <LinearGradient colors={tint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.backFill, { borderRadius: radius }]}>
      {mounted ? back : null}
    </LinearGradient>
  );

  return (
    <Animated.View style={[styles.host, style, lift]} onPointerEnter={hoverIn} onPointerLeave={hoverOut}>
      <Animated.View style={[styles.face, frontFace]} pointerEvents={flipped ? "none" : "auto"}>
        <View ref={frontRef} style={styles.fill}>
          {front}
        </View>
      </Animated.View>
      <Animated.View style={[styles.face, styles.back, { borderRadius: radius }, backFace]} pointerEvents={flipped ? "auto" : "none"}>
        <View ref={backRef} style={styles.fill}>
          {onPressBack ? (
            <Tap accessibilityRole="button" onPress={onPressBack} lift={0} style={styles.fill}>
              {backBody}
            </Tap>
          ) : (
            backBody
          )}
        </View>
      </Animated.View>
      {shared === undefined ? (
        <Tap
          accessibilityRole="button"
          accessibilityLabel={label}
          aria-pressed={flipped}
          accessibilityState={{ selected: flipped }}
          hitSlop={6}
          onPress={(event: GestureResponderEvent) => {
            event.stopPropagation?.();
            selection();
            if (timer.current) clearTimeout(timer.current);
            setPinned(!flipped);
            setHovered(false);
          }}
          lift={1}
          style={[styles.toggle, toggle === "inset" ? styles.toggleInset : styles.toggleEdge, flipped ? styles.toggleOn : styles.toggleOff]}
          hoverStyle={flipped ? styles.toggleOnHover : styles.toggleOffHover}
        >
          <Animated.View style={spin}>
            <RefreshCw color={flipped ? color.lime : color.onLime} size={16} strokeWidth={2.6} />
          </Animated.View>
        </Tap>
      ) : null}
    </Animated.View>
  );
}

/**
 * The back face: an optional title and big numbers in rows. The first tile is the
 * headline (dark on lime); the rest sit on a light wash. Numbers pop in after the turn.
 */
export function FeatureGrid({
  title,
  titleIcon,
  features,
  columns = 2,
  size = "large",
  accent = color.lime,
}: {
  title?: string;
  titleIcon?: ReactNode;
  /** Headline number colour on the navy tile. */
  accent?: string;
  features: readonly Feature[];
  columns?: number;
  size?: "large" | "medium" | "small";
}) {
  const rows: Feature[][] = [];
  features.forEach((feature, index) => {
    const row = Math.floor(index / columns);
    (rows[row] ??= []).push(feature);
  });
  return (
    <View style={styles.grid}>
      {title ? (
        <View style={styles.gridTitle}>
          <Text kind="heading" tone="onLime">
            {title}
          </Text>
          {titleIcon}
        </View>
      ) : null}
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.gridRow}>
          {row.map((feature, index) => {
            const order = rowIndex * columns + index;
            return (
              <FeatureTile
                key={`${feature.value}-${feature.label}`}
                feature={feature}
                order={order}
                headline={order === 0}
                size={size}
                accent={accent}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const VALUE_SIZE = { large: 40, medium: 32, small: 24 } as const;

function FeatureTile({
  feature,
  order,
  headline,
  size,
  accent,
}: {
  feature: Feature;
  order: number;
  headline: boolean;
  size: keyof typeof VALUE_SIZE;
  accent: string;
}) {
  const reduce = usePrefersReducedMotion();
  const pop = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    pop.value = reduce ? 1 : withDelay(260 + order * 70, withTiming(1, { duration: 420, easing: enterEase }));
  }, [order, pop, reduce]);
  const motion = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pop.value, [0, 1], [0.72, 1]) }],
  }));
  const valueSize = VALUE_SIZE[size];
  return (
    <View style={[styles.tile, headline ? styles.tileHeadline : styles.tilePlain]}>
      {feature.tag ? (
        <Text kind="caption" tone={headline ? "ink" : "onLime"}>
          {feature.tag}
        </Text>
      ) : null}
      <Animated.Text
        numberOfLines={1}
        style={[
          styles.value,
          {
            fontSize: valueSize,
            lineHeight: valueSize + 2,
            color: headline ? accent : color.onLime,
          },
          motion,
        ]}
      >
        {feature.value}
      </Animated.Text>
      <Text kind="caption" tone={headline ? "ink" : "onLime"} numberOfLines={2}>
        {feature.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: "relative" },
  face: { flexGrow: 1, backfaceVisibility: "hidden" },
  back: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    boxShadow: "0 22px 50px -16px rgba(198,255,26,0.6)",
  },
  fill: { flex: 1, alignSelf: "stretch" },
  backFill: { flex: 1, padding: space[3], overflow: "hidden" },
  toggle: {
    position: "absolute",
    width: TOGGLE,
    height: TOGGLE,
    borderRadius: TOGGLE / 2,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
  toggleInset: { top: space[2], right: space[2] },
  toggleEdge: {
    top: -14,
    right: space[4],
    borderWidth: 2,
    borderColor: color.bg,
  },
  toggleOff: { backgroundColor: color.lime },
  toggleOffHover: { backgroundColor: color.limeHover },
  toggleOn: { backgroundColor: color.onLime },
  toggleOnHover: { backgroundColor: "#0D2240" },
  grid: { flex: 1, gap: space[2] },
  gridTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[1],
    paddingRight: TOGGLE + space[2],
    minHeight: TOGGLE - space[1],
  },
  gridRow: { flex: 1, flexDirection: "row", gap: space[2] },
  tile: {
    flex: 1,
    minWidth: 0,
    borderRadius: radii.control - 4,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    justifyContent: "center",
  },
  tileHeadline: { backgroundColor: color.onLime },
  tilePlain: { backgroundColor: "rgba(7,20,40,0.09)" },
  value: { fontFamily: font.display, letterSpacing: -1.2 },
});
