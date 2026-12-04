import { Check, Clock, Flag, Gift, Sparkles } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { usePrefersReducedMotion } from "../motion";
import type { OfferOption } from "../offers";
import { formatPoints, POINTS_PER_DOLLAR, pointsToDollars } from "../points";
import { impact } from "../haptics";
import { CutoutIcon } from "./CutoutIcon";
import { enterEase } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, font, radius, space } from "./tokens";

const BADGE_BG = "#10281A";
const BADGE_INK = "#E8FF66";
const ROW_ICONS = [Flag, Clock, Sparkles] as const;

function money(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

/** Website JointToggle: two-up option buttons with an optional tilted badge. */
export function JointToggle({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly OfferOption[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.toggle}>
      {options.map((option) => {
        const on = option.id === value;
        return (
          <Tap
            key={option.id}
            accessibilityRole="radio"
            aria-checked={on}
            accessibilityState={{ checked: on }}
            accessibilityLabel={`${option.label}, ${option.price}${option.note ? `. ${option.note}` : ""}`}
            onPress={() => onChange(option.id)}
            lift={on ? 0 : 1}
            style={[styles.option, on ? styles.optionOn : styles.optionOff]}
            hoverStyle={on ? undefined : styles.optionHover}
          >
            {option.note ? (
              <View style={styles.badge}>
                {option.note === "FREE" ? (
                  <Gift color={BADGE_INK} size={12} strokeWidth={2.6} />
                ) : (
                  <Sparkles color={BADGE_INK} size={12} strokeWidth={2.6} />
                )}
                <Text kind="caption" tone="lime">
                  {option.note}
                </Text>
              </View>
            ) : null}
            <View style={styles.optionText}>
              <Text kind="label" tone={on ? "onLime" : "ink"}>
                {option.label}
              </Text>
              <Text kind="label" tone={on ? "onLime" : "ink"}>
                {option.price}
              </Text>
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

function Figure({ value, reduce }: { value: string; reduce: boolean }) {
  const pop = useSharedValue(1);
  useEffect(() => {
    if (reduce) return;
    pop.value = withSequence(withTiming(0.92, { duration: 0 }), withTiming(1, { duration: 380, easing: enterEase }));
  }, [pop, reduce, value]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }], opacity: 0.4 + pop.value * 0.6 }));
  return <Animated.Text style={[styles.figure, style]}>{value}</Animated.Text>;
}

/** Website PriceInvoice ("scorecard") with a pay-with-points line above the total. */
export function PriceInvoice({
  title,
  option,
  points,
  usePoints,
  onTogglePoints,
  redeemed,
  due,
  action,
}: {
  title: string;
  option: OfferOption;
  points?: number;
  usePoints?: boolean;
  onTogglePoints?: (next: boolean) => void;
  redeemed: number;
  due: number;
  /** Primary button inside the card, styled like the plan card's CTA. */
  action?: { label: string; onPress: () => void; disabled?: boolean };
}) {
  const reduce = usePrefersReducedMotion();
  const free = option.amount === 0;
  const canRedeem = points !== undefined && points > 0 && !free;
  const struck = free ? option.was : redeemed > 0 ? option.amount : undefined;
  const totalText = free ? "FREE" : `${money(due)}${option.per && redeemed === 0 ? option.per : ""}`;
  const earned = Math.max(0, due);

  return (
    <View style={styles.shadow}>
      <LinearGradient colors={[color.lime, color.limePressed]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card} aria-live="polite">
        <Text kind="heading" tone="onLime">{title}</Text>
        <View>
          {option.rows.map((row, index) => {
            const Icon = ROW_ICONS[index % ROW_ICONS.length] ?? Flag;
            return (
              <View key={row.label} style={styles.row}>
                <Icon color={color.onLime} size={18} strokeWidth={2.2} />
                <Text kind="body" tone="onLime">
                  {row.label}
                </Text>
                <View style={styles.rowValue}>
                  <Text kind="label" tone="onLime" align="right">
                    {row.value}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
  
        {points !== undefined && onTogglePoints ? (
          <Tap
            accessibilityRole="checkbox"
            aria-checked={Boolean(usePoints) && canRedeem}
            accessibilityState={{ checked: Boolean(usePoints) && canRedeem, disabled: !canRedeem }}
            accessibilityLabel="Pay with points"
            disabled={!canRedeem}
            onPress={() => onTogglePoints(!usePoints)}
            lift={0}
            style={[styles.points, usePoints && canRedeem && styles.pointsOn]}
            hoverStyle={styles.pointsHover}
          >
            <View style={[styles.box, usePoints && canRedeem && styles.boxOn]}>
              {usePoints && canRedeem ? <Check color={color.onLime} size={16} strokeWidth={3} /> : null}
            </View>
            <View style={styles.pointsText}>
              <Text kind="label" tone="lime">
                Pay with points
              </Text>
              <Text kind="caption">
                {!canRedeem
                  ? free
                    ? "Nothing to pay on this one."
                    : "No points yet."
                  : usePoints
                    ? `${formatPoints(redeemed)} pts = $${pointsToDollars(redeemed)} off · ${formatPoints(points - redeemed)} left`
                    : `${formatPoints(points)} pts available · ${POINTS_PER_DOLLAR} pts = $1`}
              </Text>
            </View>
          </Tap>
        ) : null}
  
        <View style={styles.total}>
          <View>
            <Text kind="label" tone="onLime">
              You pay
            </Text>
            {!free ? (
              <Text kind="caption" tone="onLime">{`Earn ${formatPoints(earned)} pts`}</Text>
            ) : null}
          </View>
          <View style={styles.figureRow}>
            {struck !== undefined ? (
              <Text kind="heading" tone="onLime" strike style={styles.struck}>
                {money(struck)}
              </Text>
            ) : null}
            <Figure value={totalText} reduce={reduce} />
          </View>
        </View>
  
        {action ? (
          <Tap
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(action.disabled) }}
            disabled={action.disabled}
            onPress={() => {
              impact();
              action.onPress();
            }}
            lift={2}
            style={[styles.cta, action.disabled && styles.ctaDisabled]}
            hoverStyle={styles.ctaHover}
          >
            <Text kind="button" tone="lime">
              {action.label}
            </Text>
            <CutoutIcon name="ball" size={22} />
          </Tap>
        ) : null}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: "row", gap: space[2] },
  option: {
    flex: 1,
    minHeight: 56,
    borderRadius: 15,
    borderWidth: 2,
    paddingHorizontal: 11,
    paddingVertical: 8,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  optionOff: { borderColor: "rgba(255,255,255,0.4)", backgroundColor: "transparent" },
  optionHover: { backgroundColor: color.ghostHover },
  optionOn: { borderColor: color.lime, backgroundColor: color.lime },
  optionText: { gap: 0 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    marginBottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: BADGE_BG,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 11,
    borderBottomRightRadius: 7,
    borderBottomLeftRadius: 3,
    transform: [{ rotate: "-2.5deg" }],
  },
  shadow: {
    borderRadius: radius.card,
    boxShadow: "8px 8px 0 0 #0E3B1F, 0 24px 60px -18px rgba(198,255,26,0.55)",
    marginRight: 8,
    marginBottom: 8,
  },
  card: {
    borderRadius: radius.card,
    paddingHorizontal: space[5],
    paddingTop: space[4],
    paddingBottom: space[5],
    gap: space[2],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderBottomColor: "rgba(7,20,40,0.32)",
  },
  rowValue: { flex: 1, alignItems: "flex-end" },
  points: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    minHeight: 52,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderRadius: radius.control,
    backgroundColor: color.onLime,
    borderWidth: 1.5,
    borderColor: color.onLime,
  },
  pointsOn: { borderColor: color.ink },
  pointsHover: { backgroundColor: "#0D2240" },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: color.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: color.lime, borderColor: color.lime },
  pointsText: { flex: 1 },
  total: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: space[3], marginTop: 2 },
  figureRow: { flexDirection: "row", alignItems: "baseline", gap: space[2], flexShrink: 1, justifyContent: "flex-end" },
  figure: {
    fontFamily: font.display,
    fontSize: 46,
    lineHeight: 46,
    letterSpacing: -1.6,
    color: color.onLime,
  },
  struck: { opacity: 0.7 },
  cta: {
    marginTop: space[2],
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: color.onLime,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space[2],
    paddingHorizontal: space[4],
  },
  ctaHover: { backgroundColor: "#0D2240" },
  ctaDisabled: { opacity: 0.6 },
});
