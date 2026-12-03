import type { ReactNode } from "react";
import { Image, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./Text";
import { color, layout, space } from "./tokens";

export function HeroScreen({
  image,
  mark,
  title,
  children,
}: {
  image: number;
  mark: string;
  title: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <Image source={image} style={styles.photo} accessibilityLabel="Golfer finishing a swing" />
      <View style={styles.veil} />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space[5]), paddingTop: Math.max(insets.top, space[6]) }]}>
        <Text kind="mark" tone="lime">
          {mark}
        </Text>
        <Text kind="display" tone="onSheet" accessibilityRole="header" aria-level={1}>
          {title}
        </Text>
        <View style={styles.actions}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.sheet, alignItems: "center" },
  photo: { ...StyleSheet.absoluteFill, width: "100%", maxWidth: layout.maxWidth, alignSelf: "center" },
  veil: {
    ...StyleSheet.absoluteFill,
    maxWidth: layout.maxWidth,
    alignSelf: "center",
    backgroundColor: "rgba(7,20,40,0.42)",
  },
  sheet: {
    flex: 1,
    width: "100%",
    maxWidth: layout.maxWidth,
    justifyContent: "flex-end",
    paddingHorizontal: layout.pad,
    gap: space[3],
  },
  actions: { gap: space[3], marginTop: space[4] },
});
