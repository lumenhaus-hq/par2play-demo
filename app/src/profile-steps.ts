export const QUESTION_STEPS = ["skill", "goals", "rhythm", "hero"] as const;

export type QuestionStep = (typeof QUESTION_STEPS)[number];
