import type { ReactNode } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Chip } from "./Chip";
import { color, elevation, radius, space } from "./tokens";

export function Card({
  image,
  chips = [],
  children,
}: {
  image?: number;
  chips?: string[];
  children?: ReactNode;
}) {
  return (
    <View style={styles.card}>
      {image ? <Image source={image} style={styles.image} accessibilityLabel="" /> : null}
      {chips.length > 0 ? (
        <View style={[styles.chips, image ? styles.chipsOver : null]}>
          {chips.map((chip) => (
            <Chip key={chip} label={chip} />
          ))}
        </View>
      ) : null}
      {children ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    overflow: "hidden",
    ...elevation.card,
  },
  image: { width: "100%", height: 180 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2], padding: space[4] },
  chipsOver: { marginTop: -space[4], paddingBottom: 0 },
  body: { padding: space[4], gap: space[2] },
});
