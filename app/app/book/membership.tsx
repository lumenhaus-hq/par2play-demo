import { MEMBERSHIP_COPY } from "../../src/booking-content";
import { BookOffer } from "../../src/ui/BookOffer";

export default function BookMembershipScreen() {
  return <BookOffer tab="membership" copy={MEMBERSHIP_COPY} factsHeading="How membership works" />;
}
