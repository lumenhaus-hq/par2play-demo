import { CATALOG } from "./catalog";
import type { CheckoutId } from "./offers";
import type { CardItem } from "./ui/PaperCard";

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
  title: string;
  when: string;
  /** Glow colours, top then middle; navy type on both clears AAA. */
  glow: readonly [string, string];
  action: SocialAction;
  items: readonly CardItem[];
};

export const SOCIALS: readonly Social[] = [
  {
    id: "league",
    title: "February league",
    when: "Every other Tuesday · dates soon",
    glow: ["#9DB8FF", "rgba(198,255,26,0.6)"],
    action: { kind: "call", label: "Ask about the league" },
    items: [
      { icon: "crew", text: "A host texts the hole and the time" },
      { icon: "calendar", text: "Format and dates being set" },
    ],
  },
  {
    id: "members-day",
    title: "Free members day",
    when: "Pick your day",
    glow: ["#C6FF1A", "rgba(198,255,26,0.4)"],
    action: { kind: "book", product: "members-day", label: "Claim members day" },
    items: [
      { icon: "save", text: `Free, usually $${CATALOG.membersDay.strikeAmount}` },
      { icon: "time", text: "Up to one hour in a bay" },
    ],
  },
  {
    id: "holiday",
    title: "Holiday parties",
    when: "2 or 3 hours · groups of 6 to 40",
    glow: ["#FF9EC7", "rgba(255,181,71,0.55)"],
    action: { kind: "call", label: "Plan a party" },
    items: [
      { icon: "crew", text: "Reserved bays, up to 6 per bay" },
      { icon: "star", text: "SONOS, karaoke on the TVs, BYOB" },
      { icon: "gear", text: "Complimentary clubs" },
    ],
  },
  {
    id: "team",
    title: "Team & group outings",
    when: "On request",
    glow: ["#8FD3FF", "rgba(157,184,255,0.55)"],
    action: { kind: "call", label: "Book a group" },
    items: [
      { icon: "coach", text: "A golf pro runs mini-lessons" },
      { icon: "crew", text: "Company visits, groups of 50 or more" },
      { icon: "star", text: "4 enclosed bays with HDTVs" },
    ],
  },
];
