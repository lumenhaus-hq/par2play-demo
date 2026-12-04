import type { ReactNode } from "react";
import { Text as NativeText, type StyleProp, type TextStyle } from "react-native";
import { color, type as scale } from "./tokens";

type Kind = keyof typeof scale;

const toneColor = {
  ink: color.ink,
  muted: color.muted,
  onLime: color.onLime,
  onSheet: color.onSheet,
  danger: color.danger,
  lime: color.lime,
} as const;

export function Text({
  kind = "body",
  tone = "ink",
  align,
  strike = false,
  style,
  children,
  accessibilityRole,
  accessibilityLabel,
  numberOfLines,
  ...aria
}: {
  kind?: Kind;
  tone?: keyof typeof toneColor;
  align?: TextStyle["textAlign"];
  strike?: boolean;
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
  accessibilityRole?: "header" | "alert" | "text";
  accessibilityLabel?: string;
  numberOfLines?: number;
  "aria-level"?: number;
}) {
  return (
    <NativeText
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      aria-level={aria["aria-level"]}
      numberOfLines={numberOfLines}
      style={[
        scale[kind],
        {
          color: toneColor[tone],
          textAlign: align,
          textDecorationLine: strike ? "line-through" : "none",
        },
        style,
      ]}
    >
      {children}
    </NativeText>
  );
}
