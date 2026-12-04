import { Check, Clock, Flag, Gift, Sparkles } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { usePrefersReducedMotion } from "../motion";
import type { OfferOption } from "../offers";
import { formatPoints, POINTS_PER_DOLLAR, pointsToDollars } from "../points";
import { enterEase } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, font, radius, space } from "./tokens";

const BADGE_BG = "#10281A";
const BADGE_INK = "#E8FF66";
const HOLE = "#D6FF4A";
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
}: {
  title: string;
  option: OfferOption;
  points?: number;
  usePoints?: boolean;
  onTogglePoints?: (next: boolean) => void;
  redeemed: number;
  due: number;
}) {
  const reduce = usePrefersReducedMotion();
  const free = option.amount === 0;
  const canRedeem = points !== undefined && points > 0 && !free;
  const struck = free ? option.was : redeemed > 0 ? option.amount : undefined;
  const totalText = free ? "FREE" : `${money(due)}${option.per && redeemed === 0 ? option.per : ""}`;
  const earned = Math.max(0, due);

  return (
    <View style={styles.card} aria-live="polite">
      <Text kind="heading">{title}</Text>
      <View>
        {option.rows.map((row, index) => {
          const Icon = ROW_ICONS[index % ROW_ICONS.length] ?? Flag;
          return (
            <View key={row.label} style={styles.row}>
              <Icon color={HOLE} size={18} strokeWidth={2} />
              <Text kind="body" tone="muted">
                {row.label}
              </Text>
              <View style={styles.rowValue}>
                <Text kind="label" align="right">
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
            <Text kind="label">Pay with points</Text>
            <Text kind="caption" tone="muted">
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
          <Text kind="label">You pay</Text>
          {!free ? (
            <Text kind="caption" tone="muted">{`Earn ${formatPoints(earned)} pts`}</Text>
          ) : null}
        </View>
        <View style={styles.figureRow}>
          {struck !== undefined ? (
            <Text kind="heading" tone="muted" strike>
              {money(struck)}
            </Text>
          ) : null}
          <Figure value={totalText} reduce={reduce} />
        </View>
      </View>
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
  card: {
    borderWidth: 2,
    borderColor: "#D7FF5F",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: "rgba(198,255,26,0.08)",
    gap: space[2],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderBottomColor: "rgba(255,255,255,0.32)",
  },
  rowValue: { flex: 1, alignItems: "flex-end" },
  points: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    minHeight: 52,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderRadius: radius.control - 4,
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
  },
  pointsOn: { borderColor: color.lime, backgroundColor: color.selected },
  pointsHover: { backgroundColor: color.cardHover },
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
    color: color.lime,
  },
});
