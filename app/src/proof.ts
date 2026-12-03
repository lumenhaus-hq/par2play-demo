/**
 * Public proof the website already shows. Do not invent quotes or change the figures.
 * The 4.9 rating and 152 count are owner-stated; quotes are verbatim from
 * golfsim.co (Google reviews) and teebly.io, as listed in the site's src/data/reviews.ts.
 */
export const RATING = { score: 4.9, count: 152, source: "Google" } as const;

export type Review = { quote: string; name: string };

export const REVIEWS: readonly Review[] = [
  { quote: "Great place, great staff, amazing owners.", name: "Tristan" },
  {
    quote: "Thank you for the best coaching experience and for helping me improve so much.",
    name: "Jeric",
  },
];
