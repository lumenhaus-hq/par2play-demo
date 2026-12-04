import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { LedgerEntry } from "../dashboard";
import { cutouts } from "../photos";
import { formatPoints, pointsToDollars } from "../points";
import { Tabs } from "./Tabs";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

const TABS = [
  { id: "earned", label: "Earned" },
  { id: "spent", label: "Spent" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** Points card and the earned/spent history. */
export function LoyaltyCard({
  name,
  plan,
  points,
  earned,
  spent,
}: {
  name: string;
  plan: string;
  points: number;
  earned: readonly LedgerEntry[];
  spent: readonly LedgerEntry[];
}) {
  const [tab, setTab] = useState<TabId>("earned");
  const rows = tab === "earned" ? earned : spent;

  return (
    <View style={styles.stack}>
      <LinearGradient colors={[color.lime, color.limePressed]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.flex}>
            <Text kind="label" tone="onLime">
              {name}
            </Text>
            <Text kind="caption" tone="onLime">
              {`${plan} member`}
            </Text>
          </View>
          <Image source={cutouts.ball} style={styles.ball} accessibilityLabel="" aria-hidden />
        </View>
        <View>
          <Text kind="display" tone="onLime">{`${formatPoints(points)} points`}</Text>
          <Text kind="label" tone="onLime">{`Worth $${pointsToDollars(points)} off at checkout`}</Text>
        </View>
      </LinearGradient>

      <Tabs value={tab} options={TABS} onChange={setTab} />
      <View style={styles.list}>
        {rows.length === 0 ? (
          <View style={styles.row}>
            <Text kind="body" tone="muted">
              No points spent yet. Turn on Pay with points at checkout.
            </Text>
          </View>
        ) : (
          rows.map((row) => (
            <View key={row.id} style={styles.row}>
              <View style={styles.flex}>
                <Text kind="label">{row.title}</Text>
                <Text kind="caption" tone="muted">
                  {row.detail}
                </Text>
              </View>
              <View style={[styles.badge, tab === "spent" && styles.badgeSpent]}>
                <Text kind="label" tone={tab === "earned" ? "onLime" : "ink"}>
                  {`${tab === "earned" ? "+" : "-"}${formatPoints(row.points)}`}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[3] },
  flex: { flex: 1 },
  card: { borderRadius: radius.card, padding: space[5], gap: space[6], minHeight: 180, justifyContent: "space-between" },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: space[3] },
  ball: { width: 44, height: 44 },
  list: { gap: space[2] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    backgroundColor: color.card,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: color.line,
    padding: space[4],
  },
  badge: { minWidth: 64, paddingHorizontal: space[3], paddingVertical: 6, borderRadius: radius.pill, backgroundColor: color.lime, alignItems: "center" },
  badgeSpent: { backgroundColor: color.track },
});
