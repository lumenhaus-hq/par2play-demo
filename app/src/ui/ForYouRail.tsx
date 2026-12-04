import { Image, ScrollView, StyleSheet, View } from "react-native";
import { kindLine, priceLine } from "../dashboard";
import type { Recommendation } from "../recommend";
import { heroFor } from "./RecommendationStack";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, elevation, layout, radius, space } from "./tokens";

const CARD_WIDTH = 236;

/** Horizontal rail of suggestions from the recommendation engine, priced from the catalog. */
export function ForYouRail({ items, onOpen }: { items: readonly Recommendation[]; onOpen: (item: Recommendation) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.rail}
      contentContainerStyle={styles.content}
      snapToInterval={CARD_WIDTH + space[3]}
      decelerationRate="fast"
    >
      {items.map((item) => (
        <Tap key={item.id} accessibilityRole="button" onPress={() => onOpen(item)} lift={3} style={styles.card} hoverStyle={styles.hover}>
          <Image source={heroFor[item.id]} style={styles.photo} resizeMode="cover" accessibilityLabel="" aria-hidden />
          <View style={styles.body}>
            <Text kind="eyebrow" tone="muted">
              {kindLine(item.id)}
            </Text>
            <Text kind="heading">{item.title}</Text>
            <Text kind="label" tone="lime">
              {priceLine(item.id)}
            </Text>
          </View>
        </Tap>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rail: { marginHorizontal: -layout.pad },
  content: { paddingHorizontal: layout.pad, gap: space[3] },
  card: {
    width: CARD_WIDTH,
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    overflow: "hidden",
    ...elevation.card,
  },
  hover: { backgroundColor: color.cardHover },
  photo: { width: "100%", height: 140 },
  body: { padding: space[4], gap: 4 },
});
