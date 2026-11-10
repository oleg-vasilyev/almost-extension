import { describe, expect, it } from "vitest";
import { ENGLISH_EXTENSION_COPY } from "./extension-copy.ts";


describe("ENGLISH_EXTENSION_COPY", () => {
  it("names the extension by the brand and the words players search the store for, says what it does in the manifest's description, names what the badge opens in words a screen reader speaks, gives the rest of the word the badge's A grows into, and the tooltip over the badge", () => {
    expect(ENGLISH_EXTENSION_COPY).toEqual({
      name: "Almost: PoE2 Trade Tool",
      description: "Finds the items for sale on the Path of Exile 2 trade site that come closest to the one your build guide links to.",
      openInAlmost: "Open in Almost to see items like this one for sale, from the closest down to the cheapest",
      badgeWordAfterItsA: "lmost",
      badgeTooltip: "Find on Almost",
    });
  });
});
