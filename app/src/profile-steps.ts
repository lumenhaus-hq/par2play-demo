export const QUESTION_STEPS = ["skill", "goals"] as const;

export type QuestionStep = (typeof QUESTION_STEPS)[number];
