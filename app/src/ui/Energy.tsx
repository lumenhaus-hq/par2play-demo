import { useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, Stop } from "react-native-svg";
import { color } from "./tokens";

/** A still ball-flight arc behind every screen. Nothing here moves. */
export function Energy({ strong = false }: { strong?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinear id={`trail${id}`} x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={color.lime} stopOpacity={0} />
            <Stop offset="0.6" stopColor={color.lime} stopOpacity={strong ? 0.5 : 0.2} />
            <Stop offset="1" stopColor={color.lime} stopOpacity={strong ? 0.85 : 0.4} />
          </SvgLinear>
        </Defs>
        <Path d="M -8 196 C 20 96, 58 28, 112 46" stroke={`url(#trail${id})`} strokeWidth={0.7} fill="none" strokeLinecap="round" />
        <Circle cx="93" cy="41" r="1.6" fill={color.lime} fillOpacity={strong ? 0.9 : 0.7} />
      </Svg>
    </View>
  );
}
