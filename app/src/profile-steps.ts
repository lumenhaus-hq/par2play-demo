export const QUESTION_STEPS = [
  "hello",
  "dob",
  "intent",
  "played",
  "handicap",
  "focus",
  "company",
  "windows",
  "cadence",
  "notifications",
] as const;

export type QuestionStep = (typeof QUESTION_STEPS)[number];
