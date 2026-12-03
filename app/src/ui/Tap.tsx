import { useState, type ReactNode } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { usePrefersReducedMotion } from "../motion";
import { color } from "./tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

export const tapTiming = { in: 150, out: 120, press: 90 } as const;

type Props = Omit<PressableProps, "style" | "children"> & {
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  /** Pixels the control rises under a fine pointer. */
  lift?: number;
  children?: ReactNode;
};

/** Every pressable control: rises on hover, sinks and shrinks on press, shows a ring on keyboard focus. */
export function Tap({
  style,
  hoverStyle,
  pressedStyle,
  lift = 1,
  disabled,
  children,
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const reduce = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);

  function settle(nextY: number, nextScale: number, ms: number) {
    const duration = reduce ? 0 : ms;
    y.value = withTiming(nextY, { duration, easing: ease });
    scale.value = withTiming(nextScale, { duration, easing: ease });
  }

  const motion = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: scale.value }],
  }));

  const live = !disabled;
  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onHoverIn={(event) => {
        setHovered(true);
        if (live) settle(-lift, 1, tapTiming.in);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        settle(0, 1, tapTiming.out);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        setPressed(true);
        if (live) settle(1, 0.985, tapTiming.press);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        settle(hovered && live ? -lift : 0, 1, tapTiming.out);
        onPressOut?.(event);
      }}
      onFocus={(event) => {
        setFocused(keyboardFocus(event.target));
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        style,
        live && hovered ? hoverStyle : null,
        live && pressed ? pressedStyle : null,
        focused ? focusRing : null,
        motion,
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

/** Web shows the ring for keyboard focus only; native has no pointer focus. */
function keyboardFocus(target: unknown): boolean {
  if (typeof (target as Element | null)?.matches !== "function") return true;
  try {
    return (target as Element).matches(":focus-visible");
  } catch {
    return true;
  }
}

const focusRing: ViewStyle = {
  outlineColor: color.lime,
  outlineStyle: "solid",
  outlineWidth: 2,
  outlineOffset: 2,
};
