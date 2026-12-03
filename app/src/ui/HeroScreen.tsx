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
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space[5]) }]}>
        <Text kind="title" tone="onSheet">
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
  photo: { width: "100%", maxWidth: layout.maxWidth, flex: 1 },
  sheet: {
    width: "100%",
    maxWidth: layout.maxWidth,
    backgroundColor: color.sheet,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    paddingHorizontal: layout.pad,
    paddingTop: space[6],
    gap: space[3],
  },
  actions: { gap: space[3], marginTop: space[2] },
});
