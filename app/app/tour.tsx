import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { QuestionFooter, RoundButton } from "../src/components/Buttons";
import { CATALOG } from "../src/catalog";
import { photos } from "../src/photos";
import { fonts, theme } from "../src/theme";

const slides = [
  {
    title: "A bay, when you want it.",
    image: photos.green,
    chips: ["Up next", `$${CATALOG.bay.amount}/hour`, "Somerset"],
  },
  {
    title: "A coach in the bay.",
    image: photos.iron,
    chips: [CATALOG.lessons.coaches[0], `$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`, `10-pack $${CATALOG.lessons.packAmount}`],
  },
  {
    title: "Juniors and coworkers.",
    image: photos.swing,
    chips: [`Juniors $${CATALOG.juniors.amount}/mo`, CATALOG.events.priceLabel],
  },
] as const;

export default function TourScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const slide = slides[index] ?? slides[0];
  const last = index === slides.length - 1;

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 12), paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.column}>
        <RoundButton label="Back" direction="back" onPress={() => (index === 0 ? router.back() : setIndex((value) => value - 1))} />
        <View style={styles.heroWrap}>
          <Image source={slide.image} style={styles.hero} accessibilityIgnoresInvertColors accessibilityLabel="" />
          <View style={styles.chips}>
            {slide.chips.map((chip) => (
              <Text key={chip} style={styles.chip}>
                {chip}
              </Text>
            ))}
          </View>
        </View>
        <Text accessibilityRole="header" aria-level={1} style={styles.title}>
          {slide.title}
        </Text>
        <View style={styles.dots}>
          {slides.map((item, dot) => (
            <View key={item.title} style={[styles.dot, dot === index && styles.dotOn]} />
          ))}
        </View>
        <View style={styles.footer}>
          {last ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Sign in" onPress={() => router.push("/sign-in")} style={styles.signIn}>
              <Text style={styles.signInLabel}>Sign in</Text>
            </Pressable>
          ) : (
            <QuestionFooter nextLabel="Continue" onNext={() => setIndex((value) => value + 1)} />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
  },
  column: {
    flex: 1,
    width: "100%",
    maxWidth: theme.maxWidth,
    paddingHorizontal: theme.pad,
    gap: 16,
  },
  heroWrap: {
    borderRadius: 28,
    overflow: "hidden",
    height: 320,
    backgroundColor: theme.sheet,
  },
  hero: {
    width: "100%",
    height: "100%",
  },
  chips: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    overflow: "hidden",
    backgroundColor: theme.card,
    color: theme.ink,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 16,
  },
  title: {
    color: theme.text,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#8A8478",
  },
  dotOn: {
    width: 22,
    backgroundColor: theme.ink,
  },
  footer: {
    marginTop: "auto",
  },
  signIn: {
    minHeight: 52,
    borderRadius: 999,
    backgroundColor: theme.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  signInLabel: {
    color: theme.onLime,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
});
