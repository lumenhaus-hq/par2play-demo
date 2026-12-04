import { LinearGradient } from "expo-linear-gradient";
import {
  Banknote,
  CalendarDays,
  Clock,
  Coins,
  Flame,
  Gauge,
  Gift,
  GraduationCap,
  PiggyBank,
  Sparkles,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import type { PerkIcon } from "../journey";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, layout, radius, space } from "./tokens";

export type CardIcon = PerkIcon | "calendar" | "save" | "flame" | "star" | "trophy" | "bill";
export type CardItem = { icon: CardIcon; text: string };

const ICON: Record<CardIcon, LucideIcon> = {
  coach: GraduationCap,
  time: Clock,
  learn: Target,
  data: Gauge,
  points: Coins,
  gear: Gift,
  crew: Users,
  calendar: CalendarDays,
  save: PiggyBank,
  flame: Flame,
  star: Sparkles,
  trophy: Trophy,
  bill: Banknote,
};

/** Secondary text on the paper; 9:1 on its near-white. */
export const PAPER_MUTED = "#3A4658";

/** Sky to lime to warm orange, fading to paper: the "what's next" glow. */
export const GLOW_NEXT = ["#9DB8FF", color.lime, "rgba(255,138,61,0.55)", "rgba(245,247,250,0)"] as const;
/** All lime: something already won. */
export const GLOW_WON = [color.lime, "rgba(198,255,26,0.35)", "rgba(245,247,250,0)"] as const;

/** A glow from one accent colour, for cards that need their own identity (Book offerings, events). */
export function glowFrom(base: string, deep: string): readonly string[] {
  return [deep, base, "rgba(245,247,250,0)"];
}

/**
 * The one card: a near-white sheet with a colour glow up top, a title, an optional big
 * value, an optional dark button, and a short icon list. Navy type everywhere for AAA.
 */
export function PaperCard({
  title,
  titleIcon,
  value,
  lines,
  was,
  cta,
  items,
  glow = GLOW_NEXT,
  compact = false,
  level = 2,
  children,
  style,
}: {
  title: string;
  titleIcon?: ReactNode;
  value?: string;
  /** One or two small lines beside the value. */
  lines?: readonly string[];
  /** List price, struck through beside the value. */
  was?: number;
  cta?: { label: string; accessibilityLabel?: string; onPress: () => void };
  items?: readonly CardItem[];
  glow?: readonly string[];
  compact?: boolean;
  /** Heading level of the title, so cards nest under the screen's outline. */
  level?: 2 | 3;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const locations = glow.map((_, index) => index / (glow.length - 1));
  return (
    <View style={[styles.paper, compact && styles.paperCompact, style]}>
      <LinearGradient
        pointerEvents="none"
        colors={glow as unknown as readonly [string, string, ...string[]]}
        locations={locations as unknown as readonly [number, number, ...number[]]}
        style={[styles.glow, compact && styles.glowCompact]}
      />
      <View style={styles.head}>
        <Text kind="heading" tone="onLime" accessibilityRole="header" aria-level={level} style={styles.flex}>
          {title}
        </Text>
        {titleIcon}
      </View>

      {value ? (
        <View style={styles.value}>
          <Text kind={compact ? "title" : "display"} tone="onLime">
            {value}
          </Text>
          {lines || was ? (
            <View style={styles.flex}>
              {was ? <Text kind="caption" strike style={styles.muted}>{`$${was}`}</Text> : null}
              {lines?.map((line, index) => (
                <Text key={line} kind="caption" style={index === 0 ? styles.ink : styles.muted}>
                  {line}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {children}

      {cta ? (
        <Tap
          accessibilityRole="button"
          accessibilityLabel={cta.accessibilityLabel}
          onPress={cta.onPress}
          lift={2}
          style={[styles.cta, compact && styles.ctaCompact]}
          hoverStyle={styles.ctaHover}
        >
          <Text kind="button" align="center">
            {cta.label}
          </Text>
        </Tap>
      ) : null}

      {items && items.length > 0 ? (
        <View style={[styles.items, compact && styles.itemsCompact]}>
          {items.map((item) => {
            const Icon = ICON[item.icon];
            return (
              <View key={item.text} style={styles.item}>
                <Icon color={color.onLime} size={compact ? 16 : 18} strokeWidth={2.2} />
                <Text kind={compact ? "caption" : "label"} style={[styles.ink, styles.flex]}>
                  {item.text}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    borderRadius: radius.card,
    backgroundColor: color.ink,
    overflow: "hidden",
    padding: space[4],
    gap: space[3],
  },
  paperCompact: { padding: space[3], gap: space[2] },
  glow: { position: "absolute", top: 0, left: 0, right: 0, height: 190 },
  glowCompact: { height: 120 },
  head: { flexDirection: "row", alignItems: "center", gap: space[2] },
  flex: { flexShrink: 1 },
  value: { flexDirection: "row", alignItems: "center", gap: space[3] },
  ink: { color: color.onLime },
  muted: { color: PAPER_MUTED },
  cta: {
    minHeight: layout.control,
    borderRadius: radius.control,
    backgroundColor: color.onLime,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[4],
  },
  ctaCompact: { minHeight: 44 },
  ctaHover: { backgroundColor: "#12233D" },
  items: { gap: space[3], paddingTop: space[1] },
  itemsCompact: { gap: space[2], paddingTop: 0 },
  item: { flexDirection: "row", alignItems: "center", gap: space[3] },
});
