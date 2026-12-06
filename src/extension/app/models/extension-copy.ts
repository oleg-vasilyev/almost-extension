import type { BadgeHostKey } from "./badge-hosts.ts";


export interface ExtensionCopy {
  readonly name: string;
  readonly description: string;
  readonly openInAlmost: string;
  readonly badgeWordAfterItsA: string;
  readonly badgeTooltip: string;
  readonly badgeOfferAsk: string;
  readonly badgeHostNames: Readonly<Record<BadgeHostKey, string>>;
  readonly badgeOfferChip: (hostName: string) => string;
}

export const ENGLISH_EXTENSION_COPY = {
  name: "Almost: PoE2 Trade Tool",
  description: "Finds the items on the Path of Exile 2 trade site closest to your guide's item, or the ones that make the build strongest.",
  openInAlmost: "Open in Almost to see items like this one for sale, closest or strongest for the build first, cheapest last",
  badgeWordAfterItsA: "lmost",
  badgeTooltip: "Find on Almost",
  badgeOfferAsk: "Turn it on for",
  badgeHostNames: { mobalytics: "mobalytics.gg", poeNinja: "poe.ninja" },
  badgeOfferChip: (hostName) => `Turn the Almost badge on for ${hostName}`,
} as const satisfies ExtensionCopy;
