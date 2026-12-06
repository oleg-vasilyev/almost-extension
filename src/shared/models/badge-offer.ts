export const BADGE_OFFER = {
  attribute: "almostBadgeOffer",
  page: "/badge-offer.html",
  drawnMessage: "almost-badge-offer-drawn",
} as const;

export interface BadgeOfferMessage {
  readonly type: typeof BADGE_OFFER.drawnMessage;
  readonly drawn: boolean;
}
