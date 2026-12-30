import { describe, expect, it } from "vitest";
import { ENGLISH_EXTENSION_COPY } from "./extension-copy.ts";


const A_HOST = "a.host.test";

describe("ENGLISH_EXTENSION_COPY", () => {
  it("names the extension by the brand and the words players search the store for, says what it does in the manifest's description, names what the badge opens in words a screen reader speaks, gives the rest of the word the badge's A grows into, the tooltip over the badge, the badge hosts' names and the words the badge offer's toggles show", () => {
    expect(ENGLISH_EXTENSION_COPY).toEqual({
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
      badgeToggleName: expect.any(Function),
      badgeToggleStateWords: { on: "On", off: "Off", requesting: "Asking" },
      badgeReloadLine: expect.any(Function),
      badgeOutcomes: {
        requesting: expect.any(Function),
        turnedOn: expect.any(Function),
        stayedOff: expect.any(Function),
        turnedOff: expect.any(Function),
      },
    });
  });

  it("speaks a toggle as the Almost badge for its host", () => {
    expect(ENGLISH_EXTENSION_COPY.badgeToggleName(A_HOST)).toBe("Almost badge for a.host.test");
  });

  it("asks the player to reload the host's pages already open", () => {
    expect(ENGLISH_EXTENSION_COPY.badgeReloadLine(A_HOST)).toBe("Reload any a.host.test page already open to see the change.");
  });

  it("speaks each outcome of a toggle's click for its host", () => {
    expect({
      requesting: ENGLISH_EXTENSION_COPY.badgeOutcomes.requesting(A_HOST),
      turnedOn: ENGLISH_EXTENSION_COPY.badgeOutcomes.turnedOn(A_HOST),
      stayedOff: ENGLISH_EXTENSION_COPY.badgeOutcomes.stayedOff(A_HOST),
      turnedOff: ENGLISH_EXTENSION_COPY.badgeOutcomes.turnedOff(A_HOST),
    }).toEqual({
      requesting: "To turn the badge on for a.host.test, choose Allow in the browser's dialog.",
      turnedOn: "The badge is on for a.host.test. Pages already open there show it once reloaded.",
      stayedOff: "The badge stays off for a.host.test.",
      turnedOff: "The badge is off for a.host.test. Pages already open there keep it until reloaded.",
    });
  });
});
