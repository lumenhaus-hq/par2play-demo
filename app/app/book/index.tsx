import { LinearGradient } from "expo-linear-gradient";
import { useRouter, type Href } from "expo-router";
import { ArrowUpRight } from "lucide-react-native";
import { Image, StyleSheet, View } from "react-native";
import { confirmTarget } from "../../src/book-routes";
import { CATALOG } from "../../src/catalog";
import { offerFeatures } from "../../src/features";
import { photos } from "../../src/photos";
import type { RecommendationId } from "../../src/recommend";
import { useApp } from "../../src/state";
import { BottomNav, FeatureGrid, FlipCard, PointsWallet, Screen, Tap, Text } from "../../src/ui";
import { color, radius, space } from "../../src/ui/tokens";

/** Each offering owns one colour so the list reads at a glance; all pass AAA with navy type. */
const ACCENT = {
  bay: { base: color.lime, deep: color.limePressed },
  membership: { base: "#F4F1E8", deep: "#DCD6C4" },
  lessons: { base: "#8FD3FF", deep: "#5FB6F0" },
  "swing-evaluation": { base: "#FFB547", deep: "#F29A1C" },
  juniors: { base: "#FF9EC7", deep: "#F27BAE" },
} as const;

type TileId = keyof typeof ACCENT & RecommendationId;

const TILES: readonly { id: TileId; title: string; kind: string; pitch: string; price: string; per: string; image: number; href: Href | null }[] = [
  { id: "bay", title: "Bay", kind: "Practice", pitch: "Walk in and swing", price: `$${CATALOG.bay.amount}`, per: "an hour", image: photos.bays, href: null },
  {
    id: "membership",
    title: "Membership",
    kind: "Best value",
    pitch: CATALOG.membership.access,
    price: `$${CATALOG.membership.amount}`,
    per: "a month",
    image: photos.lounge,
    href: "/book/membership",
  },
  {
    id: "lessons",
    title: "Lessons",
    kind: "Coaching",
    pitch: "1:1 with a PGA coach",
    price: `$${CATALOG.lessons.amount}`,
    per: `${CATALOG.lessons.minutes} min`,
    image: photos.coach,
    href: "/book/lessons",
  },
  {
    id: "swing-evaluation",
    title: "Swing eval",
    kind: "Start here",
    pitch: "Full Swing camera data",
    price: `$${CATALOG.swingEvaluation.amount}`,
    per: `${CATALOG.swingEvaluation.minutes} min`,
    image: photos.launch,
    href: "/book/swing-evaluation",
  },
  {
    id: "juniors",
    title: "Juniors",
    kind: "Kids",
    pitch: "A 1:1 lesson every week",
    price: `$${CATALOG.juniors.amount}`,
    per: "a month",
    image: photos.juniors,
    href: "/book/juniors",
  },
];

const CARD_HEIGHT = 280;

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
      footer={
        <BottomNav
          active="book"
          onHome={() => router.replace("/home")}
          onBook={() => undefined}
          onSettings={() => router.push("/settings")}
        />
      }
    >
      <View style={styles.list}>
        {TILES.map((tile) => {
          const accent = ACCENT[tile.id];
          const open = () => router.push(tile.href ?? confirmTarget("bay"));
          return (
            <FlipCard
              key={tile.id}
              label={`Show ${tile.title} details`}
              tint={[accent.base, accent.deep]}
              onPressBack={open}
              style={styles.card}
              front={
                <Tap
                  accessibilityRole="button"
                  onPress={open}
                  lift={0}
                  style={[styles.face, { backgroundColor: accent.base }]}
                >
                  <View style={styles.band}>
                    <Image source={tile.image} style={styles.photo} resizeMode="cover" accessibilityLabel="" aria-hidden />
                    <LinearGradient
                      pointerEvents="none"
                      colors={["rgba(0,0,0,0)", `${accent.base}00`, accent.base]}
                      locations={[0, 0.55, 1]}
                      style={StyleSheet.absoluteFill}
                    />
                  </View>
                  <View style={styles.body}>
                    <View style={styles.name}>
                      <Text kind="title" tone="onLime">
                        {tile.title}
                      </Text>
                      <Text kind="label" tone="onLime">
                        {tile.pitch}
                      </Text>
                    </View>
                    <View style={styles.price}>
                      <Text kind="title" tone="onLime" align="right">
                        {tile.price}
                      </Text>
                      <Text kind="caption" tone="onLime" align="right">
                        {tile.per}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.sticker}>
                    <Text kind="caption" style={{ color: accent.base }}>
                      {tile.kind}
                    </Text>
                  </View>
                </Tap>
              }
              back={
                <FeatureGrid
                  title={`Book ${tile.title}`}
                  titleIcon={<ArrowUpRight color={color.onLime} size={20} strokeWidth={2.6} />}
                  features={offerFeatures(tile.id, points)}
                  accent={accent.base}
                />
              }
            />
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[4] },
  card: { height: CARD_HEIGHT },
  face: { flex: 1, borderRadius: radius.card, overflow: "hidden" },
  band: { flex: 1, overflow: "hidden" },
  photo: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    mixBlendMode: "multiply",
    filter: "grayscale(1) contrast(1.15)",
  },
  sticker: {
    position: "absolute",
    top: space[3],
    left: space[3],
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.pill,
    backgroundColor: color.onLime,
    transform: [{ rotate: "-3deg" }],
  },
  body: { flexDirection: "row", alignItems: "flex-end", gap: space[3], paddingHorizontal: space[4], paddingBottom: space[4], paddingTop: space[1] },
  name: { flex: 1, gap: 2 },
  price: { alignItems: "flex-end" },
});
