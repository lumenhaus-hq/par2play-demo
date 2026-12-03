import { LinearGradient } from "expo-linear-gradient";
import { ArrowUpRight } from "lucide-react-native";
import { Image, StyleSheet, View } from "react-native";
import { BAY_COUNT, CATALOG, HOURS_LABEL, type Offer } from "../catalog";
import { photos } from "../photos";
import { Rise } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, font, radius, space } from "./tokens";

type Stat = { value: string; unit: string };

function planFacts(offer: Offer | null): { badge: string; stats: Stat[] } {
  const bays = { value: `${BAY_COUNT}`, unit: "bays" };
  switch (offer) {
    case "unlimited":
      return {
        badge: "Member",
        stats: [{ value: `$${CATALOG.membership.amount}`, unit: "a month" }, { value: "1 hr", unit: "a day" }, bays],
      };
    case "junior":
      return {
        badge: "Junior",
        stats: [{ value: `$${CATALOG.juniors.amount}`, unit: "a month" }, { value: "1x", unit: "a week" }, bays],
      };
    case "junior-plus":
      return {
        badge: "Junior",
        stats: [{ value: `$${CATALOG.juniors.twiceAmount}`, unit: "a month" }, { value: "2x", unit: "a week" }, bays],
      };
    case "members-day":
    case null:
      return {
        badge: "Walk-in",
        stats: [{ value: `$${CATALOG.bay.amount}`, unit: "an hour" }, { value: "7", unit: "days a week" }, bays],
      };
    default: {
      const unhandled: never = offer;
      return unhandled;
    }
  }
}

/** Lime card with dark type: the loudest block on home. */
export function PlanCard({ plan, offer, onBook }: { plan: string; offer: Offer | null; onBook: () => void }) {
  const { badge, stats } = planFacts(offer);
  return (
    <Rise>
      <View style={styles.shadow}>
        <View style={styles.card}>
          <View style={styles.band}>
            <Image source={photos.lounge} style={styles.photo} resizeMode="cover" accessibilityLabel="" />
            <LinearGradient
              colors={["rgba(198,255,26,0)", "rgba(198,255,26,0.55)", color.lime]}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.sticker}>
              <Text kind="caption" tone="lime">
                {badge}
              </Text>
            </View>
          </View>

          <View style={styles.body}>
            <Text kind="caption" tone="onLime">
              Your plan
            </Text>
            <Text kind="display" tone="onLime" accessibilityRole="header" aria-level={2} style={styles.name}>
              {plan}
            </Text>
            <View style={styles.stats}>
              {stats.map((stat) => (
                <View key={stat.unit} style={styles.stat}>
                  <Text tone="onLime" style={styles.statValue}>
                    {stat.value}
                  </Text>
                  <Text kind="caption" tone="onLime">
                    {stat.unit}
                  </Text>
                </View>
              ))}
            </View>
            <Text kind="body" tone="onLime">
              {`Open ${HOURS_LABEL}.`}
            </Text>
            <Tap
              accessibilityRole="button"
              accessibilityLabel="Book a bay"
              onPress={onBook}
              lift={2}
              style={styles.cta}
              hoverStyle={styles.ctaHover}
            >
              <Text kind="label" tone="lime">
                Book a bay
              </Text>
              <ArrowUpRight size={20} color={color.lime} aria-hidden />
            </Tap>
          </View>
        </View>
      </View>
    </Rise>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radius.card,
    boxShadow: "8px 8px 0 0 #0E3B1F, 0 24px 60px -18px rgba(198,255,26,0.55)",
    marginRight: 8,
    marginBottom: 8,
  },
  card: { backgroundColor: color.lime, borderRadius: radius.card, overflow: "hidden" },
  band: { height: 128 },
  photo: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    opacity: 0.85,
    mixBlendMode: "multiply",
    filter: "grayscale(1) contrast(1.15)",
  },
  sticker: {
    position: "absolute",
    top: space[4],
    left: space[4],
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.pill,
    backgroundColor: "#10281A",
    transform: [{ rotate: "-3deg" }],
  },
  body: { paddingHorizontal: space[5], paddingBottom: space[5], marginTop: -space[6], gap: space[2] },
  name: { fontSize: 40, lineHeight: 42 },
  stats: {
    flexDirection: "row",
    marginVertical: space[2],
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: color.onLime,
  },
  stat: { flex: 1, paddingVertical: space[3], gap: 2 },
  statValue: { fontFamily: font.display, fontSize: 28, lineHeight: 30 },
  cta: {
    marginTop: space[2],
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: color.onLime,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space[2],
  },
  ctaHover: { backgroundColor: "#0D2240" },
});
