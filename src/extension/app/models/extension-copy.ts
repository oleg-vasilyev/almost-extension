import type { BadgeHostKey } from "./badge-hosts.ts";
import type { BadgeToggleState } from "./badge-toggle-states.ts";


export interface BadgeOutcomesCopy {
  readonly requesting: (hostName: string) => string;
  readonly turnedOn: (hostName: string) => string;
  readonly stayedOff: (hostName: string) => string;
  readonly turnedOff: (hostName: string) => string;
}

export interface ExtensionCopy {
  readonly name: string;
  readonly description: string;
  readonly openInAlmost: string;
  readonly openInAlmostFromMaxroll: string;
  readonly badgeWordAfterItsA: string;
  readonly badgeTooltip: string;
  readonly badgeOpening: string;
  readonly badgeOpeningTooltip: string;
  readonly badgeNoBuild: string;
  readonly badgeNoBuildOnMaxroll: string;
  readonly badgeNoBuildTooltip: string;
  readonly badgeHostNames: Readonly<Record<BadgeHostKey, string>>;
  readonly badgeToggleName: (hostName: string) => string;
  readonly badgeToggleStateWords: Readonly<Record<BadgeToggleState, string>>;
  readonly badgeReloadLine: (hostName: string) => string;
  readonly badgeOutcomes: BadgeOutcomesCopy;
}

export const ENGLISH_EXTENSION_COPY = {
  name: "Almost: PoE2 Trade Tool",
  description: "Finds the items on the Path of Exile 2 trade site closest to your guide's item, or the ones that make the build strongest.",
  openInAlmost: "Open in Almost to see items like this one for sale, closest or strongest for the build first, cheapest last",
  openInAlmostFromMaxroll: "Open in Almost to see items like this one for sale, closest first, cheapest last",
  badgeWordAfterItsA: "lmost",
  badgeTooltip: "Find on Almost",
  badgeOpening: "Opening in Almost…",
  badgeOpeningTooltip: "Opening…",
  badgeNoBuild: "poe.ninja gave no code for this build. Click to try again.",
  badgeNoBuildOnMaxroll: "maxroll.gg gave no items for this guide. Click to try again.",
  badgeNoBuildTooltip: "Failed. Retry?",
  badgeHostNames: { mobalytics: "mobalytics.gg", poeNinja: "poe.ninja", maxroll: "maxroll.gg" },
  badgeToggleName: (hostName) => `Almost badge for ${hostName}`,
  badgeToggleStateWords: { on: "On", off: "Off", requesting: "Asking" },
  badgeReloadLine: (hostName) => `Reload any ${hostName} page already open to see the change.`,
  badgeOutcomes: {
    requesting: (hostName) => `To turn the badge on for ${hostName}, choose Allow in the browser's dialog.`,
    turnedOn: (hostName) => `The badge is on for ${hostName}. Pages already open there show it once reloaded.`,
    stayedOff: (hostName) => `The badge stays off for ${hostName}.`,
    turnedOff: (hostName) => `The badge is off for ${hostName}. Pages already open there keep it until reloaded.`,
  },
} as const satisfies ExtensionCopy;
