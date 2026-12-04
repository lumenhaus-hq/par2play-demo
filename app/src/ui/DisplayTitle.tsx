import { StyleSheet, Text as NativeText, View, type TextStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Text } from "./Text";
import { accentInk, font, type as scale } from "./tokens";

const SWOOSH_INK = "#D6FF4A";

function split(text: string, accent: string) {
  const at = text.toLowerCase().lastIndexOf(accent.toLowerCase());
  if (!accent || at < 0) return { before: text, hit: "", after: "" };
  return { before: text.slice(0, at), hit: text.slice(at, at + accent.length), after: text.slice(at + accent.length) };
}

function lastWord(text: string) {
  return text.trim().split(/\s+/).pop()?.replace(/[!?.,]+$/, "") ?? "";
}

/**
 * Website display lockup: Archivo 800 title with one word in Permanent Marker
 * and a lime hand underline. Defaults to the last word, like "Golf for Kids".
 */
export function DisplayTitle({
  text,
  accent,
  kind = "display",
  tone = "ink",
  align,
  level = 1,
}: {
  text: string;
  accent?: string | false;
  kind?: "display" | "title";
  tone?: "ink" | "onSheet";
  align?: TextStyle["textAlign"];
  level?: number;
}) {
  const { before, hit, after } = split(text, accent === false ? "" : accent ?? lastWord(text));
  const size = scale[kind].fontSize;
  return (
    <Text kind={kind} tone={tone} align={align} accessibilityRole="header" aria-level={level} accessibilityLabel={hit ? text : undefined}>
      {before}
      {hit ? (
        <View style={styles.accentWrap}>
          <NativeText style={[styles.accent, { fontSize: size, lineHeight: scale[kind].lineHeight, textShadowOffset: { width: 0, height: 0.05 * size } }]}>{hit}</NativeText>
          <Svg
            viewBox="0 0 120 14"
            preserveAspectRatio="none"
            style={[styles.swoosh, { bottom: -0.22 * size, height: 0.38 * size, left: -0.04 * size }]}
            aria-hidden
          >
            <Path d="M2 9 C 22 2, 48 13, 68 6 S 102 3, 118 8" fill="none" stroke={SWOOSH_INK} strokeWidth={3.4} strokeLinecap="round" />
          </Svg>
        </View>
      ) : null}
      {after}
    </Text>
  );
}

const styles = StyleSheet.create({
  accentWrap: { position: "relative" },
  accent: { fontFamily: font.mark, letterSpacing: 0, color: accentInk, textShadowColor: "#06110B", textShadowRadius: 0 },
  swoosh: { position: "absolute", width: "108%", pointerEvents: "none" },
});
