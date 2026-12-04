import { CATALOG } from "./catalog";
import { maxRedeem, STARTER_VARIANT, type BookableId } from "./points";

/**
 * Checkout options and invoice rows, ported from the website's subpage pricing
 * cards (OfferSheet + JointToggle + PriceInvoice). Prices come from CATALOG only.
 */

export type InvoiceRow = { label: string; value: string };

export type OfferOption = {
  id: string;
  label: string;
  /** Short price under the label, e.g. "$399/mo". */
  price: string;
  amount: number;
  /** Badge over the option, e.g. "Save 25%". */
  note?: string;
  rows: readonly InvoiceRow[];
  /** Struck comparison next to the total. */
  was?: number;
  /** Billing word after the figure, e.g. "/mo". */
  per?: string;
};

export type CheckoutOffer = {
  id: BookableId;
  title: string;
  options: readonly OfferOption[];
  defaultOption: string;
  /** Free first session, reachable only through the hero journey. */
  starter?: OfferOption;
};

const lessonList = CATALOG.lessons.amount * CATALOG.lessons.packCount;
const packSave = Math.round(((lessonList - CATALOG.lessons.packAmount) / lessonList) * 100);

export const CHECKOUT_OFFERS: Record<Exclude<BookableId, "events">, CheckoutOffer> = {
  membership: {
    id: "membership",
    title: "Unlimited practice",
    defaultOption: "month",
    options: [
      {
        id: "month",
        label: "Monthly",
        price: `$${CATALOG.membership.amount}/mo`,
        amount: CATALOG.membership.amount,
        per: "/mo",
        rows: [
          { label: "Offer", value: "Unlimited practice" },
          { label: "Access", value: CATALOG.membership.access },
          { label: "Billing", value: "Monthly, no minimum term" },
        ],
      },
      {
        id: "year",
        label: "Year",
        price: `$${CATALOG.membership.yearAmount.toLocaleString("en-US")}`,
        amount: CATALOG.membership.yearAmount,
        per: "/yr",
        rows: [
          { label: "Offer", value: "Unlimited practice" },
          { label: "Access", value: CATALOG.membership.access },
          { label: "Billing", value: "12 months up front" },
        ],
      },
    ],
  },
  lessons: {
    id: "lessons",
    title: "Lessons",
    defaultOption: "pack",
    starter: {
      id: STARTER_VARIANT,
      label: "First lesson",
      price: "Free",
      amount: 0,
      note: "FREE",
      was: CATALOG.lessons.amount,
      rows: [
        { label: "Offer", value: "First lesson, free" },
        { label: "Session", value: `${CATALOG.lessons.minutes} minutes, 1:1` },
        { label: "Journey", value: "Stage 1: First swing" },
      ],
    },
    options: [
      {
        id: "single",
        label: "1 Lesson",
        price: `$${CATALOG.lessons.amount}`,
        amount: CATALOG.lessons.amount,
        rows: [
          { label: "Offer", value: "Single lesson" },
          { label: "Session", value: `${CATALOG.lessons.minutes} minutes` },
          { label: "Billing", value: "One-time" },
        ],
      },
      {
        id: "pack",
        label: "10 Pack",
        price: `$${CATALOG.lessons.packAmount}`,
        amount: CATALOG.lessons.packAmount,
        note: `Save ${packSave}%`,
        rows: [
          { label: "Offer", value: "10 Pack" },
          { label: "Session", value: `${CATALOG.lessons.packCount} private lessons` },
          { label: "Billing", value: "One-time pack" },
        ],
      },
    ],
  },
  "swing-evaluation": {
    id: "swing-evaluation",
    title: "Swing evaluation",
    defaultOption: "session",
    starter: {
      id: STARTER_VARIANT,
      label: "First evaluation",
      price: "Free",
      amount: 0,
      note: "FREE",
      was: CATALOG.swingEvaluation.amount,
      rows: [
        { label: "Offer", value: "Swing evaluation, free" },
        { label: "Time", value: `${CATALOG.swingEvaluation.minutes} minutes` },
        { label: "Journey", value: "Stage 1: First swing" },
      ],
    },
    options: [
      {
        id: "session",
        label: `${CATALOG.swingEvaluation.minutes} minutes`,
        price: `$${CATALOG.swingEvaluation.amount}`,
        amount: CATALOG.swingEvaluation.amount,
        rows: [
          { label: "Offer", value: "Swing evaluation" },
          { label: "Time", value: `${CATALOG.swingEvaluation.minutes} minutes` },
          { label: "Cameras", value: "Full Swing" },
        ],
      },
    ],
  },
  juniors: {
    id: "juniors",
    title: "Golf for Kids",
    defaultOption: "once",
    options: [
      {
        id: "once",
        label: "Once a week",
        price: `$${CATALOG.juniors.amount}/mo`,
        amount: CATALOG.juniors.amount,
        per: "/mo",
        rows: [
          { label: "Offer", value: "Golf for Kids" },
          { label: "Cadence", value: "Once a week" },
          { label: "Billing", value: "Monthly" },
        ],
      },
      {
        id: "twice",
        label: "Twice a week",
        price: `$${CATALOG.juniors.twiceAmount}/mo`,
        amount: CATALOG.juniors.twiceAmount,
        per: "/mo",
        rows: [
          { label: "Offer", value: "Golf for Kids" },
          { label: "Cadence", value: "Twice a week" },
          { label: "Billing", value: "Monthly" },
        ],
      },
    ],
  },
  bay: {
    id: "bay",
    title: "Bay",
    defaultOption: "hour",
    options: [
      {
        id: "hour",
        label: "1 hour",
        price: `$${CATALOG.bay.amount}`,
        amount: CATALOG.bay.amount,
        rows: [
          { label: "Offer", value: "Bay" },
          { label: "Time", value: "One hour" },
          { label: "Bay", value: "Full Swing simulator" },
        ],
      },
    ],
  },
  "members-day": {
    id: "members-day",
    title: "Free members day",
    defaultOption: "day",
    options: [
      {
        id: "day",
        label: "Members day",
        price: "Free",
        amount: 0,
        note: "FREE",
        was: CATALOG.membersDay.strikeAmount,
        rows: [
          { label: "Offer", value: "Free members day" },
          { label: "Time", value: "Up to one hour" },
          { label: "Bay", value: "Full Swing simulator" },
        ],
      },
    ],
  },
};

export type CheckoutId = keyof typeof CHECKOUT_OFFERS;

export function isCheckoutId(value: string | undefined): value is CheckoutId {
  return value !== undefined && Object.prototype.hasOwnProperty.call(CHECKOUT_OFFERS, value);
}

export function optionFor(offer: CheckoutOffer, optionId: string | undefined): OfferOption {
  if (optionId === STARTER_VARIANT && offer.starter) return offer.starter;
  return offer.options.find((option) => option.id === optionId) ?? offer.options.find((option) => option.id === offer.defaultOption) ?? offer.options[0]!;
}

/** What is due after points, capped at the price and the balance. */
export function checkoutTotal(
  amount: number,
  balance: number,
  usePoints: boolean,
): { redeemed: number; off: number; due: number } {
  const { points, dollars } = usePoints ? maxRedeem(balance, amount) : { points: 0, dollars: 0 };
  return { redeemed: points, off: dollars, due: Math.max(0, amount - dollars) };
}
