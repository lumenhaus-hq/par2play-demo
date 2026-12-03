import { JUNIORS_COPY } from "../../src/booking-content";
import { BookOffer } from "../../src/ui/BookOffer";

export default function BookJuniorsScreen() {
  return <BookOffer tab="juniors" copy={JUNIORS_COPY} factsHeading="How junior golf works" />;
}
