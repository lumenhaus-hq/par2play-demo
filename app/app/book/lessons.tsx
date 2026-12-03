import { LESSONS_COPY } from "../../src/booking-content";
import { BookOffer } from "../../src/ui/BookOffer";

export default function BookLessonsScreen() {
  return <BookOffer tab="lessons" copy={LESSONS_COPY} factsHeading="How a lesson works" />;
}
