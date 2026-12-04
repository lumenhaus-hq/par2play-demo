import { Image, StyleSheet } from "react-native";
import { cutouts } from "../photos";

export type CutoutName = keyof typeof cutouts;

/** A golf object cutout used where a stock icon would go. Decorative. */
export function CutoutIcon({ name, size = 20, dim = false }: { name: CutoutName; size?: number; dim?: boolean }) {
  return (
    <Image
      source={cutouts[name]}
      style={[{ width: size, height: size }, dim && styles.dim]}
      resizeMode="contain"
      accessibilityLabel=""
      aria-hidden
    />
  );
}

const styles = StyleSheet.create({
  dim: { opacity: 0.55 },
});
