import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowUpRight } from "lucide-react-native";
import { Image, StyleSheet, View } from "react-native";
import { confirmTarget } from "../../src/book-routes";
import { CATALOG } from "../../src/catalog";
import { photos } from "../../src/photos";
import { useApp } from "../../src/state";
import { BottomNav, PointsWallet, Screen, Tap, Text } from "../../src/ui";
import { color, radius, space } from "../../src/ui/tokens";

const TILES = [
  { id: "bay", title: "Bay", price: `$${CATALOG.bay.amount}/hour`, image: photos.bays, href: null },
  { id: "membership", title: "Membership", price: `$${CATALOG.membership.amount}/mo`, image: photos.lounge, href: "/book/membership" },
  { id: "lessons", title: "Lessons", price: `From $${CATALOG.lessons.amount}`, image: photos.coach, href: "/book/lessons" },
  { id: "swing-evaluation", title: "Swing eval", price: `$${CATALOG.swingEvaluation.amount}`, image: photos.launch, href: "/book/swing-evaluation" },
  { id: "juniors", title: "Juniors", price: `From $${CATALOG.juniors.amount}/mo`, image: photos.juniors, href: "/book/juniors" },
] as const;

export default function BookHubScreen() {
  const router = useRouter();
  const { state } = useApp();
  return (
    <Screen
      title="Book"
      subtitle="Every dollar you pay earns a point."
      hideBack
      headerRight={<PointsWallet points={state.member?.points ?? 0} />}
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
      <View style={styles.grid}>
        {TILES.map((tile, index) => (
          <Tap
            key={tile.id}
            accessibilityRole="button"
            onPress={() => router.push(tile.href ?? confirmTarget("bay"))}
            style={[styles.tile, index === 0 && styles.tileWide]}
          >
            <Image source={tile.image} style={styles.photo} resizeMode="cover" accessibilityLabel="" />
            <LinearGradient colors={["rgba(5,8,12,0.05)", "rgba(5,8,12,0.9)"]} locations={[0.2, 1]} style={StyleSheet.absoluteFill} />
            <View style={styles.arrow}>
              <ArrowUpRight color={color.onLime} size={18} strokeWidth={2.6} />
            </View>
            <View style={styles.label}>
              <Text kind={index === 0 ? "title" : "heading"}>{tile.title}</Text>
              <Text kind="label" tone="lime">
                {tile.price}
              </Text>
            </View>
          </Tap>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space[3] },
  tile: {
    width: "47.5%",
    flexGrow: 1,
    height: 168,
    borderRadius: radius.card,
    overflow: "hidden",
    backgroundColor: color.card,
    justifyContent: "flex-end",
  },
  tileWide: { width: "100%", height: 200 },
  photo: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  arrow: {
    position: "absolute",
    top: space[3],
    right: space[3],
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: color.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { padding: space[4], gap: 2 },
});
