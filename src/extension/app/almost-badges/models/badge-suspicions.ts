export const BADGE_SUSPICION_SOURCE = "badge";

export const BADGE_SUSPICIONS = {
  noTile: "no-tile",
  unreadableTradeLink: "unreadable-trade-link",
  noTradeLinkSeen: "no-trade-link-seen",
  noItemSeen: "no-item-seen",
  noCodeAnswered: "no-code-answered",
  retriedRegistration: "retried-registration",
} as const;

export type BadgeSuspicion = (typeof BADGE_SUSPICIONS)[keyof typeof BADGE_SUSPICIONS];
