import { STARTING_POINTS } from "./points";

export const MOCK_MEMBER = {
  name: "Mason",
  plan: "Unlimited Practice",
  points: STARTING_POINTS,
} as const;

export type Member = {
  name: string;
  plan: string;
  points: number;
};
