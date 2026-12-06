import { describe, expect, it } from "vitest";
import { ENGLISH_EXTENSION_COPY } from "./extension-copy.ts";


describe("ENGLISH_EXTENSION_COPY", () => {
  it("names the extension by the brand and the words players search the store for, says what it does in the manifest's description, names what the badge opens in words a screen reader speaks, gives the rest of the word the badge's A grows into, the tooltip over the badge, and what the badge offer asks and names", () => {
    expect(ENGLISH_EXTENSION_COPY).toEqual({
      name: "Almost: PoE2 Trade Tool",
      description: "Finds the items on the Path of Exile 2 trade site closest to your guide's item, or the ones that make the build strongest.",
      openInAlmost: "Open in Almost to see items like this one for sale, closest or strongest for the build first, cheapest last",
      badgeWordAfterItsA: "lmost",
      badgeTooltip: "Find on Almost",
      badgeOfferAsk: "Turn it on for",
      badgeHostNames: { mobalytics: "mobalytics.gg", poeNinja: "poe.ninja" },
      badgeOfferChip: expect.any(Function),
    });
  });

  it("speaks a chip's button as turning the badge on for that host", () => {
    expect(ENGLISH_EXTENSION_COPY.badgeOfferChip("mobalytics.gg")).toBe("Turn the Almost badge on for mobalytics.gg");
  });
});
