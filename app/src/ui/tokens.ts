/**
 * Par2Play Signal — dark void + lime, matching the website and the gamified home spec.
 * Text colors hold ≥7:1 on the darkest gradient stops (WCAG AAA body).
 */
export const color = {
  bg: "#05080C",
  ink: "#F5F7FA",
  muted: "#C2CDDC",
  line: "#1C2A38",
  card: "#101820",
  lime: "#C6FF1A",
  limeHover: "#B5EC10",
  limePressed: "#A6DA0C",
  cardHover: "#18232E",
  ghostHover: "rgba(245,247,250,0.08)",
  onLime: "#071428",
  sheet: "#020806",
  onSheet: "#F5F7FA",
  danger: "#FF6B8A",
  track: "#1A2430",
  selected: "#1A2E14",
} as const;

export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
} as const;

export const radius = {
  pill: 999,
  card: 24,
  image: 28,
  control: 18,
} as const;

export const elevation = {
  card: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 6,
  },
} as const;

export const layout = {
  pad: space[5],
  maxWidth: 430,
  control: 56,
  icon: 56,
} as const;

export const font = {
  display: "SyneBold",
  displaySoft: "SyneSemiBold",
  mark: "PermanentMarker",
  body: "OutfitRegular",
  medium: "OutfitMedium",
  semibold: "OutfitSemiBold",
  bold: "OutfitBold",
} as const;

export const type = {
  display: { fontFamily: font.display, fontSize: 38, lineHeight: 40, letterSpacing: -0.8 },
  title: { fontFamily: font.display, fontSize: 30, lineHeight: 32, letterSpacing: -0.5 },
  heading: { fontFamily: font.bold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: font.semibold, fontSize: 16, lineHeight: 20 },
  caption: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
  mark: { fontFamily: font.mark, fontSize: 18, lineHeight: 22 },
} as const;
