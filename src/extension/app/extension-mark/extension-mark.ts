import { BADGE_OFFER } from "@almost/shared/models/badge-offer.ts";
import { EXTENSION_MARK } from "@almost/shared/models/extension-mark-attribute.ts";


export interface PageRoot {
  readonly dataset: DOMStringMap;
}

export const markThePage = (page: PageRoot, badgeOffer: string | null): void => {
  page.dataset[EXTENSION_MARK.attribute] = EXTENSION_MARK.present;

  if (badgeOffer !== null) {
    page.dataset[BADGE_OFFER.attribute] = badgeOffer;
  }
};
