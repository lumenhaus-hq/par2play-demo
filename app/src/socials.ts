import type { Feature } from "./features";
import { CATALOG } from "./catalog";
import type { CheckoutId } from "./offers";
import { photos } from "./photos";

/**
 * Upcoming events and socials for the Members area. Every line restates par2play.com
 * (events, holiday party, leagues pages). The site publishes no dates or prices for
 * these, so none are shown; "when" only says what the site says.
 */
export const EVENTS_PHONE = "(732) 448-2769";
export const EVENTS_TEL = "tel:+17324482769";

export type SocialAction = { kind: "book"; product: CheckoutId; label: string } | { kind: "call"; label: string };

export type Social = {
  id: string;
  tag: string;
  title: string;
  when: string;
  line: string;
  image: number;
  action: SocialAction;
  features: readonly Feature[];
};

export const SOCIALS: readonly Social[] = [
  {
    id: "league",
    tag: "League",
    title: "February league",
    when: "Every other Tuesday · dates soon",
    line: "A host texts the hole and the time. Format and dates are still being set.",
    image: photos.bays,
    action: { kind: "call", label: "Ask about the league" },
    features: [
      { tag: "When", value: "Tue", label: "every other week" },
      { tag: "Status", value: "Soon", label: "format and dates being set" },
    ],
  },
  {
    id: "members-day",
    tag: "Members only",
    title: "Free members day",
    when: "Pick your day",
    line: "A members day on us. You pay nothing.",
    image: photos.lounge,
    action: { kind: "book", product: "members-day", label: "Claim members day" },
    features: [
      { tag: "You pay", value: "FREE", label: "members day" },
      { tag: "You save", value: `$${CATALOG.membersDay.strikeAmount}`, label: "a bay hour's worth" },
    ],
  },
  {
    id: "holiday",
    tag: "Social",
    title: "Holiday parties",
    when: "2 or 3 hours · groups of 6 to 40",
    line: "Reserved bays, SONOS music, karaoke on the TVs, complimentary clubs. BYOB.",
    image: photos.group,
    action: { kind: "call", label: "Plan a party" },
    features: [
      { tag: "Guests", value: "6–40", label: "in a bay or across the venue" },
      { tag: "Time", value: "2–3", label: "hours" },
      { tag: "Per bay", value: "6", label: "guests at most" },
    ],
  },
  {
    id: "team",
    tag: "Social",
    title: "Team & group outings",
    when: "On request",
    line: "A golf pro runs mini-lessons, plus the simulators and casual games.",
    image: photos.storefront,
    action: { kind: "call", label: "Book a group" },
    features: [
      { tag: "Groups", value: "50+", label: "company visits welcome" },
      { tag: "Bays", value: "4", label: "enclosed, with HDTVs" },
    ],
  },
];
