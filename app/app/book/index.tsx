import { useRouter, type Href } from "expo-router";
import { StyleSheet, View } from "react-native";
import { confirmTarget } from "../../src/book-routes";
import { CATALOG } from "../../src/catalog";
import { offerFeatures } from "../../src/features";
import type { RecommendationId } from "../../src/recommend";
import { useApp } from "../../src/state";
import { BottomNav, PaperCard, PointsWallet, Screen, glowFrom, type CardIcon, type CardItem } from "../../src/ui";
import { color, space } from "../../src/ui/tokens";

/**
 * Each offering owns one glow so the list reads at a glance. Navy type passes AAA on every deep stop;
 * the base is laid at half strength over paper so the muted lines under the price stay AAA too.
 */
const ACCENT = {
  bay: { base: `${color.lime}80`, deep: color.lime, fact: "data" },
  membership: { base: "#E9E2CC80", deep: "#DCD6C4", fact: "time" },
  lessons: { base: "#8FD3FF80", deep: "#8FD3FF", fact: "time" },
  "swing-evaluation": { base: "#FFB54780", deep: "#FFB547", fact: "time" },
  juniors: { base: "#FF9EC780", deep: "#FF9EC7", fact: "coach" },
} as const satisfies Record<string, { base: string; deep: string; fact: CardIcon }>;

type TileId = keyof typeof ACCENT & RecommendationId;

const TILES: readonly { id: TileId; title: string; pitch: string; price: string; per: string; href: Href | null }[] = [
  { id: "bay", title: "Bay", pitch: "Walk in and swing", price: `$${CATALOG.bay.amount}`, per: "an hour", href: null },
  {
    id: "membership",
    title: "Membership",
    pitch: CATALOG.membership.access,
    price: `$${CATALOG.membership.amount}`,
    per: "a month",
    href: "/book/membership",
  },
  {
    id: "lessons",
    title: "Lessons",
    pitch: "1:1 with a PGA coach",
    price: `$${CATALOG.lessons.amount}`,
    per: `${CATALOG.lessons.minutes} min`,
    href: "/book/lessons",
  },
  {
    id: "swing-evaluation",
    title: "Swing eval",
    pitch: "Full Swing camera data",
    price: `$${CATALOG.swingEvaluation.amount}`,
    per: `${CATALOG.swingEvaluation.minutes} min`,
    href: "/book/swing-evaluation",
  },
  {
    id: "juniors",
    title: "Juniors",
    pitch: "A 1:1 lesson every week",
    price: `$${CATALOG.juniors.amount}`,
    per: "a month",
    href: "/book/juniors",
  },
];

/** Save, earn, then the one fact that sells it, from the same numbers the offer screens use. */
function offerItems(id: TileId, balance: number): CardItem[] {
  const [save, earn, fact] = offerFeatures(id, balance);
  return [
    { icon: "save", text: `Save ${save.value} ${save.label}` },
    { icon: "points", text: `Earn ${earn.value} ${earn.label}` },
    { icon: ACCENT[id].fact, text: `${fact.value} ${fact.label}` },
  ];
}

export default function BookHubScreen() {
  const router = useRouter();
  const { state } = useApp();
  const points = state.member?.points ?? 0;
  return (
    <Screen
      title="Book"
      subtitle="Every dollar you pay earns a point."
      hideBack
      headerRight={<PointsWallet points={points} />}
      edgeFooter
      footer={<BottomNav active="book" />}
    >
      <View style={styles.list}>
        {TILES.map((tile) => {
          const accent = ACCENT[tile.id];
          return (
            <PaperCard
              key={tile.id}
              title={tile.title}
              glow={glowFrom(accent.base, accent.deep)}
              value={tile.price}
              lines={[tile.per, tile.pitch]}
              cta={{
                label: "Get started",
                accessibilityLabel: `Get started: ${tile.title}`,
                onPress: () => router.push(tile.href ?? confirmTarget("bay")),
              }}
              items={offerItems(tile.id, points)}
            />
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[4] },
});
