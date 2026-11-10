export interface ExtensionCopy {
  readonly name: string;
  readonly description: string;
  readonly openInAlmost: string;
  readonly badgeWordAfterItsA: string;
  readonly badgeTooltip: string;
}

export const ENGLISH_EXTENSION_COPY = {
  name: "Almost: PoE2 Trade Tool",
  description: "Finds the items for sale on the Path of Exile 2 trade site that come closest to the one your build guide links to.",
  openInAlmost: "Open in Almost to see items like this one for sale, from the closest down to the cheapest",
  badgeWordAfterItsA: "lmost",
  badgeTooltip: "Find on Almost",
} as const satisfies ExtensionCopy;
