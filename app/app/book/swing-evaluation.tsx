import { SWING_COPY } from "../../src/booking-content";
import { BookOffer } from "../../src/ui/BookOffer";

export default function BookSwingEvaluationScreen() {
  return <BookOffer tab="swing-evaluation" copy={SWING_COPY} factsHeading="How a swing evaluation works" />;
}
