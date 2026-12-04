/**
 * Example leaderboard for the season board.
 * Initials, names and the three rival lesson counts are example data, not a live board.
 * "You" uses the member's real checked-in lesson count.
 */
export type BoardRow = {
  rank: number;
  initials: string;
  name: string;
  lessons: number;
  you: boolean;
};

const RIVALS: readonly Omit<BoardRow, "rank" | "you">[] = [
  { initials: "MR", name: "M. R.", lessons: 7 },
  { initials: "SK", name: "S. K.", lessons: 6 },
  { initials: "DP", name: "D. P.", lessons: 5 },
];

export function leaderboard(youLessons: number): BoardRow[] {
  const rows = [
    ...RIVALS.map((row) => ({ ...row, you: false })),
    { initials: "AT", name: "You", lessons: Math.max(0, Math.floor(youLessons)), you: true },
  ];
  rows.sort((a, b) => b.lessons - a.lessons || Number(a.you) - Number(b.you));
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

/** Home shows three rows plus you, when you are not already in those three. */
export function leaderboardSnippet(youLessons: number): BoardRow[] {
  const rows = leaderboard(youLessons);
  const top = rows.slice(0, 3);
  const you = rows.find((row) => row.you);
  if (!you || top.some((row) => row.you)) return top;
  return [...top, you];
}
