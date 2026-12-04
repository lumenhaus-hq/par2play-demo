import { Image, ScrollView, StyleSheet, View } from "react-native";
import { kindLine, priceLine } from "../dashboard";
import { offerFeatures } from "../features";
import type { Recommendation } from "../recommend";
import { FeatureGrid, FlipCard } from "./FlipCard";
import { heroFor } from "./RecommendationStack";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, elevation, layout, radius, space } from "./tokens";

const CARD_WIDTH = 260;

/** Horizontal rail of suggestions from the recommendation engine, priced from the catalog. Each card flips to what you save and earn. */
export function ForYouRail({
  items,
  points,
  onOpen,
}: {
  items: readonly Recommendation[];
  points: number;
  onOpen: (item: Recommendation) => void;
}) {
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
        <FlipCard
          key={item.id}
          label={`Show ${item.title} details`}
          style={styles.host}
          onPressBack={() => onOpen(item)}
          back={<FeatureGrid features={offerFeatures(item.id, points)} size="medium" />}
          front={
            <Tap accessibilityRole="button" onPress={() => onOpen(item)} lift={0} style={styles.card} hoverStyle={styles.hover}>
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
          }
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rail: { marginHorizontal: -layout.pad },
  content: { paddingHorizontal: layout.pad, paddingVertical: space[3], gap: space[3] },
  host: { width: CARD_WIDTH },
  card: {
    flex: 1,
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    overflow: "hidden",
    ...elevation.card,
  },
  hover: { backgroundColor: color.cardHover },
  photo: { width: "100%", height: 150 },
  body: { padding: space[4], gap: 4 },
});
