import type { ProductId } from "./catalog";
import type { BookTabId } from "./booking-content";

export type ConfirmTarget = {
  pathname: "/book/confirm";
  params: { product: string; variant?: string };
};

export function bookHrefFor(productId: ProductId | "members-day"): `/${string}` {
  switch (productId) {
    case "membership":
      return "/book/membership";
    case "lessons":
      return "/book/lessons";
    case "swing-evaluation":
      return "/book/swing-evaluation";
    case "juniors":
      return "/book/juniors";
    case "bay":
    case "events":
    case "members-day":
      return "/book/confirm";
    default: {
      const exhaustive: never = productId;
      return exhaustive;
    }
  }
}

export function confirmTarget(product: BookTabId | ProductId | "members-day", variant?: string): ConfirmTarget {
  return {
    pathname: "/book/confirm",
    params: variant ? { product, variant } : { product },
  };
}
