export const MOCK_MEMBER = {
  name: "Mason",
  plan: "Unlimited Practice",
} as const;

export type Member = {
  name: string;
  plan: string;
};
