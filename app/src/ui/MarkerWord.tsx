import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Text } from "./Text";
import { color, font } from "./tokens";

/** One Permanent Marker word with a hand underline. The only cursive word in a title. */
export function MarkerWord({
  text,
  size,
  color: ink = color.lime,
  align = "left",
}: {
  text: string;
  size: number;
  color?: string;
  align?: "left" | "center";
}) {
  return (
    <View style={[styles.wrap, align === "center" && styles.center]}>
      <Text
        style={{
          fontFamily: font.mark,
          fontSize: size,
          lineHeight: size * 1.05,
          color: ink,
          letterSpacing: 0,
        }}
      >
        {text}
      </Text>
      <Svg
        viewBox="0 0 120 14"
        preserveAspectRatio="none"
        style={{ width: "108%", height: size * 0.28, marginTop: -size * 0.08 }}
        aria-hidden
      >
        <Path d="M2 9 C 22 2, 48 13, 68 6 S 102 3, 118 8" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "flex-start" },
  center: { alignSelf: "center" },
});
