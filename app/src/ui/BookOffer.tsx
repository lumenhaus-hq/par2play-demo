import { useRouter } from "expo-router";
import { useState } from "react";
import { confirmTarget } from "../book-routes";
import type { BookTabId, Fact, GetItem } from "../booking-content";
import { CHECKOUT_OFFERS, optionFor } from "../offers";
import { BookTabs } from "./BookTabs";
import { Button } from "./Button";
import { OfferStory } from "./OfferStory";
import { JointToggle, PriceInvoice } from "./PricingCard";
import { Screen } from "./Screen";

/** A booking subpage: the website pricing card on top, the offer story below. */
export function BookOffer({
  tab,
  copy,
  factsHeading,
}: {
  tab: BookTabId;
  copy: { title: string; eyebrow: string; lead: string; facts: readonly Fact[]; get: readonly GetItem[] };
  factsHeading: string;
}) {
  const router = useRouter();
  const offer = CHECKOUT_OFFERS[tab];
  const [optionId, setOptionId] = useState(offer.defaultOption);
  const option = optionFor(offer, optionId);

  return (
    <Screen
      title={copy.title}
      subtitle={copy.eyebrow}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/book"))}
      belowTitle={<BookTabs active={tab} />}
      footer={<Button label="Check out" onPress={() => router.push(confirmTarget(tab, option.id))} />}
    >
      {offer.options.length > 1 ? (
        <JointToggle label={`${offer.title} options`} options={offer.options} value={option.id} onChange={setOptionId} />
      ) : null}
      <PriceInvoice title={offer.title} option={option} redeemed={0} due={option.amount} />
      <OfferStory lead={copy.lead} factsHeading={factsHeading} facts={copy.facts} get={copy.get} />
    </Screen>
  );
}
