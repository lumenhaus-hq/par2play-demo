export const QUESTION_STEPS = ["you", "experience", "looking", "time", "social"] as const;

export type QuestionStep = (typeof QUESTION_STEPS)[number];
