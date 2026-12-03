export const color = {
  bg: "#F6F1E8",
  ink: "#1A1814",
  muted: "#4A453C",
  line: "#E4D9C8",
  card: "#FFFBF5",
  lime: "#D6F04A",
  onLime: "#1A1814",
  sheet: "#1A1814",
  onSheet: "#F6F1E8",
  danger: "#8F1D3B",
  track: "#E7DFD2",
  selected: "#F4F8D0",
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
  control: 16,
} as const;

export const elevation = {
  card: {
    shadowColor: "#1A1814",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
} as const;

export const layout = {
  pad: space[5],
  maxWidth: 430,
  control: 52,
  icon: 56,
} as const;

export const font = {
  display: "FrauncesBold",
  mark: "FrauncesItalic",
  body: "OutfitRegular",
  medium: "OutfitMedium",
  semibold: "OutfitSemiBold",
  bold: "OutfitBold",
} as const;

export const type = {
  display: { fontFamily: font.display, fontSize: 40, lineHeight: 44 },
  title: { fontFamily: font.display, fontSize: 32, lineHeight: 36 },
  heading: { fontFamily: font.bold, fontSize: 22, lineHeight: 28 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
} as const;
