/**
 * Par2Play Signal — dark void + lime for the members app.
 * Ink and muted stay ≥7:1 on bg, card, bay, and grain gradient stops (WCAG AAA).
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

/**
 * Same files and weights the website renders (public/fonts → assets/fonts):
 * titles and buttons in Archivo 800, body in Barlow 400/600, eyebrows in
 * Chakra Petch 600, and one accent word per title in Permanent Marker 400.
 */
export const font = {
  display: "ArchivoExtraBold",
  mark: "PermanentMarker",
  body: "BarlowRegular",
  semibold: "BarlowSemiBold",
  eyebrow: "ChakraPetchSemiBold",
} as const;

/** Website titles track at -0.025em (page h1) and leave the marker word at 0. */
const em = (size: number, value: number) => Math.round(size * value * 100) / 100;

export const type = {
  display: { fontFamily: font.display, fontSize: 40, lineHeight: 42, letterSpacing: em(40, -0.025) },
  title: { fontFamily: font.display, fontSize: 30, lineHeight: 32, letterSpacing: em(30, -0.025) },
  heading: { fontFamily: font.display, fontSize: 20, lineHeight: 24, letterSpacing: em(20, -0.02) },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: font.semibold, fontSize: 16, lineHeight: 20 },
  button: { fontFamily: font.display, fontSize: 15, lineHeight: 20, letterSpacing: em(15, -0.02) },
  caption: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18 },
  eyebrow: {
    fontFamily: font.eyebrow,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: em(13, 0.16),
    textTransform: "uppercase",
  },
  mark: { fontFamily: font.mark, fontSize: 18, lineHeight: 22, letterSpacing: 0 },
} as const;

/** Marker accent colour on dark canvases (website .display-title--on-dark). */
export const accentInk = "#EAFF6A";
