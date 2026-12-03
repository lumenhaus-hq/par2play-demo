/** Bridge for DobPicker and older imports. Prefer `src/ui/tokens`. */
export const theme = {
  bg: "#05080C",
  ink: "#F5F7FA",
  card: "#101820",
  cardRaised: "#1A2E14",
  line: "#1C2A38",
  text: "#F5F7FA",
  muted: "#C2CDDC",
  lime: "#C6FF1A",
  onLime: "#071428",
  sheet: "#020806",
  onSheet: "#F5F7FA",
  secondaryBg: "#101820",
  danger: "#FF6B8A",
  disabledBg: "#1A2430",
  track: "#1A2430",
  radius: 24,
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
