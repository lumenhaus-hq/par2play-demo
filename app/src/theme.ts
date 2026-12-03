/** Bridge for DobPicker and older imports. Prefer `src/ui/tokens`. */
export const theme = {
  bg: "#F0F4F8",
  ink: "#071428",
  card: "#FFFFFF",
  cardRaised: "#F3FFC7",
  line: "#D5DEE9",
  text: "#071428",
  muted: "#3B4A63",
  lime: "#C6FF1A",
  onLime: "#071428",
  sheet: "#0A1F3D",
  onSheet: "#F0F4F8",
  secondaryBg: "#FFFFFF",
  danger: "#9F1239",
  disabledBg: "#D9E2EC",
  track: "#D9E2EC",
  radius: 28,
  pad: 20,
  maxWidth: 430,
} as const;

export const fonts = {
  body: "OutfitRegular",
  medium: "OutfitMedium",
  semibold: "OutfitSemiBold",
  bold: "OutfitBold",
  display: "SyneBold",
  mark: "PermanentMarker",
} as const;
