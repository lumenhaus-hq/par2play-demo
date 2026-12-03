import { StyleSheet, View } from "react-native";
import type { Fact, GetItem } from "../booking-content";
import { Card } from "./Card";
import { Text } from "./Text";
import { color, space } from "./tokens";

/** Ported webpage story blocks for a booking subpage. */
export function OfferStory({
  lead,
  factsHeading,
  facts,
  get,
}: {
  lead: string;
  factsHeading: string;
  facts: readonly Fact[];
  get: readonly GetItem[];
}) {
  return (
    <View style={styles.stack}>
      <Card>
        <Text kind="body" tone="muted">
          {lead}
        </Text>
      </Card>
      <Card>
        <Text kind="caption" tone="muted">
          {factsHeading}
        </Text>
        {facts.map((fact, index) => (
          <View key={fact.q} style={[styles.fact, index > 0 && styles.rule]}>
            <Text kind="label">{`${index + 1}. ${fact.q}`}</Text>
            <Text kind="body" tone="muted">
              {fact.a}
            </Text>
          </View>
        ))}
      </Card>
      <Card>
        <Text kind="caption" tone="muted">
          What you get
        </Text>
        {get.map((item, index) => (
          <View key={item.title} style={[styles.get, index > 0 && styles.rule]}>
            <Text kind="label">{item.title}</Text>
            <Text kind="body" tone="muted">
              {item.line}
            </Text>
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[3] },
  fact: { gap: 4, paddingTop: space[2] },
  get: { gap: 2, paddingTop: space[2] },
  rule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
});
