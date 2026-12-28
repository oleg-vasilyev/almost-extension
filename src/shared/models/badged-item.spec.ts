import { describe, expect, it } from "vitest";
import { BADGED_ITEM_KINDS, BADGED_SLOTS } from "./badged-item.ts";


describe("BADGED_ITEM_KINDS", () => {
  it("names the two places a badged item stands: a gear slot, or a jewel known by its label", () => {
    expect(BADGED_ITEM_KINDS).toEqual({ slot: "slot", jewel: "jewel" });
  });
});

describe("BADGED_SLOTS", () => {
  it("spells each slot as Path of Building's build code names it, and charms 4 to 6 of 1.0 after the first three", () => {
    expect(Object.values(BADGED_SLOTS)).toEqual([
      "Weapon 1",
      "Weapon 2",
      "Weapon 1 Swap",
      "Weapon 2 Swap",
      "Weapon 1 Set 3",
      "Weapon 2 Set 3",
      "Helmet",
      "Body Armour",
      "Gloves",
      "Boots",
      "Amulet",
      "Ring 1",
      "Ring 2",
      "Ring 3",
      "Belt",
      "Prospero's Coin 1",
      "Prospero's Coin 2",
      "Flask 1",
      "Flask 2",
      "Charm 1",
      "Charm 2",
      "Charm 3",
      "Charm 4",
      "Charm 5",
      "Charm 6",
    ]);
  });
});
