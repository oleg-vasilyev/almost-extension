import { describe, expect, it } from "vitest";
import type { GuideBuild } from "../models/guide-build.ts";
import type { GuideSlot } from "../models/guide-slot.ts";
import { itemInAGuideSlot } from "./item-in-a-guide-slot.ts";


const A_VARIANT = "a-variant-only-this-spec-names";

const AN_OTHER_VARIANT = "an-other-variant-only-this-spec-names";

const FIRST_SET = 0;

const SECOND_SET = 1;

const PAST_EVERY_SET = 9;

const A_NODE = 5;

const AN_UNTAKEN_NODE = 8;

const itemNamed = (base: string): Readonly<Record<string, unknown>> => ({ base });

const ITEMS = {
  "1": itemNamed("the first variant's helm"),
  "2": itemNamed("the first set's helm"),
  "3": itemNamed("the second set's helm"),
  "4": itemNamed("the last set's helm"),
  "5": itemNamed("the first set's weapon"),
  "6": itemNamed("the first set's swap weapon"),
  "7": itemNamed("the first set's off hand"),
  "8": itemNamed("the jewel of the passives named as the first set"),
  "9": itemNamed("the jewel of the passives named as the second set"),
  "10": itemNamed("the jewel of the passives in the second place"),
};

const EQUIPMENT_SETS = [
  { name: "the first set's name", items: { Helm: 2, Weapon: 5, Weapon2: 6 } },
  { name: "the second set's name", items: { Helm: 3 } },
  { name: "the last set's name", items: { Helm: 4 } },
];

const PASSIVE_SETS = [
  { name: "the second set's name", history: [A_NODE], jewels: { [A_NODE]: 9, [AN_UNTAKEN_NODE]: 9 } },
  { name: "the first set's name", history: [A_NODE], jewels: { [A_NODE]: 8, [AN_UNTAKEN_NODE]: 8 } },
];

const variantOf = (id: string, equipment: readonly unknown[] = EQUIPMENT_SETS, passives: readonly unknown[] = PASSIVE_SETS): Readonly<Record<string, unknown>> => ({
  id,
  equipment: { variants: equipment },
  passives: { variants: passives },
});

const THE_BUILD: GuideBuild = {
  profiles: [variantOf(AN_OTHER_VARIANT, [{ name: "a set", items: { Helm: 1 } }]), variantOf(A_VARIANT)],
  items: ITEMS,
};

const shownAt = (slot: string, setIndex = FIRST_SET, variantId = A_VARIANT): GuideSlot => ({
  profileId: "a profile only this spec names",
  variantId,
  setIndex,
  slot,
});

const buildWithSets = (equipment: readonly unknown[], passives: readonly unknown[] = PASSIVE_SETS): GuideBuild => ({
  profiles: [variantOf(A_VARIANT, equipment, passives)],
  items: ITEMS,
});

describe("itemInAGuideSlot", () => {
  describe("which variant and set", () => {
    it("reads the variant by its id, not by its place", () => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt("Helm"))).toEqual(ITEMS["2"]);
      expect(itemInAGuideSlot(THE_BUILD, shownAt("Helm", FIRST_SET, AN_OTHER_VARIANT))).toEqual(ITEMS["1"]);
    });

    it("reads the set at the index shown", () => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt("Helm", SECOND_SET))).toEqual(ITEMS["3"]);
    });

    it("reads the last set when the index runs past them", () => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt("Helm", PAST_EVERY_SET))).toEqual(ITEMS["4"]);
    });
  });

  describe("the weapons", () => {
    it("reads the slot with the weapon set's number as its own item", () => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt("Weapon2"))).toEqual(ITEMS["6"]);
    });

    it.each([
      ["Offhand", ITEMS["5"]],
      ["Offhand2", ITEMS["6"]],
    ])("gives %s without an item of its own the Weapon's of the same set number", (slot, weapon) => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt(slot))).toEqual(weapon);
    });

    it("gives an off hand its own item when it holds one", () => {
      const build = buildWithSets([{ name: "a set", items: { Weapon: 5, Offhand: 7 } }]);

      expect(itemInAGuideSlot(build, shownAt("Offhand"))).toEqual(ITEMS["7"]);
    });

    it("lends the Weapon's item to no other slot", () => {
      const build = buildWithSets([{ name: "a set", items: { Weapon: 5 } }]);

      expect(itemInAGuideSlot(build, shownAt("Weapon"))).toEqual(ITEMS["5"]);
      expect(itemInAGuideSlot(build, shownAt("Helm"))).toBeNull();
    });
  });

  describe("a jewel", () => {
    const THE_JEWEL = `Jewel${A_NODE}`;

    it.each([
      [FIRST_SET, ITEMS["8"]],
      [SECOND_SET, ITEMS["9"]],
    ])("reads it from the passives named as the equipment set at %i, not from the one in the same place", (setIndex, jewel) => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt(THE_JEWEL, setIndex))).toEqual(jewel);
    });

    it("reads it from the passives in the same place when none is named as the set", () => {
      const build = buildWithSets(EQUIPMENT_SETS, [
        { name: "another name", history: [A_NODE], jewels: { [A_NODE]: 8 } },
        { name: "yet another name", history: [A_NODE], jewels: { [A_NODE]: 10 } },
      ]);

      expect(itemInAGuideSlot(build, shownAt(THE_JEWEL, SECOND_SET))).toEqual(ITEMS["10"]);
    });

    it("reads it from the last passives when the set's place runs past them", () => {
      const build = buildWithSets(EQUIPMENT_SETS, [
        { name: "another name", history: [A_NODE], jewels: { [A_NODE]: 8 } },
        { name: "yet another name", history: [A_NODE], jewels: { [A_NODE]: 10 } },
      ]);

      expect(itemInAGuideSlot(build, shownAt(THE_JEWEL, PAST_EVERY_SET))).toEqual(ITEMS["10"]);
    });

    it("gives nothing for a jewel on a node the tree has not taken, though the passives hold it", () => {
      expect(itemInAGuideSlot(THE_BUILD, shownAt(`Jewel${AN_UNTAKEN_NODE}`))).toBeNull();
    });

    it.each([
      ["no history", { jewels: { [A_NODE]: 8 } }],
      ["a history that is no list", { history: String(A_NODE), jewels: { [A_NODE]: 8 } }],
      ["no jewels", { history: [A_NODE] }],
    ])("gives nothing when the passives have %s", (_case, passives) => {
      const build = buildWithSets(EQUIPMENT_SETS, [{ name: "the first set's name", ...passives }]);

      expect(itemInAGuideSlot(build, shownAt(THE_JEWEL))).toBeNull();
    });
  });

  describe("the item handed over", () => {
    const AN_ITEM = {
      base: "a base only this spec's item has",
      rarity: "a rarity",
      explicit: [{ stat: "a stat", values: [1] }],
      implicit: [],
      mods: "parts the site has no use for",
      buildMetadata: "parts the site has no use for",
      customText: "parts the site has no use for",
      name: "parts the site has no use for",
    };

    const THE_BUILD_OF_IT: GuideBuild = { profiles: [variantOf(A_VARIANT, [{ name: "a set", items: { Helm: 11 } }])], items: { "11": AN_ITEM } };

    it("is the item without the parts the site has no use for, every other part untouched", () => {
      expect(itemInAGuideSlot(THE_BUILD_OF_IT, shownAt("Helm"))).toStrictEqual({
        base: AN_ITEM.base,
        rarity: AN_ITEM.rarity,
        explicit: AN_ITEM.explicit,
        implicit: AN_ITEM.implicit,
      });
    });

    it("leaves the build's own item as it was", () => {
      itemInAGuideSlot(THE_BUILD_OF_IT, shownAt("Helm"));

      expect(Object.keys(AN_ITEM)).toContain("name");
      expect(Object.keys(AN_ITEM)).toContain("mods");
    });
  });

  describe("a guide slot that leads to no item", () => {
    const withTheHelmAt = (number: unknown, items: unknown = ITEMS): GuideBuild => ({
      profiles: [variantOf(A_VARIANT, [{ name: "a set", items: { Helm: number } }])],
      items,
    });

    it.each([
      ["a variant the build does not have", THE_BUILD, shownAt("Helm", FIRST_SET, "a variant no build has")],
      ["a slot the set holds nothing in", THE_BUILD, shownAt("Boots")],
      ["an item number no item answers to", withTheHelmAt(99), shownAt("Helm")],
      ["an item number that is no number", withTheHelmAt("2"), shownAt("Helm")],
      ["an item that is no object", withTheHelmAt(1, { "1": "an item written as words" }), shownAt("Helm")],
      ["items that are no object", withTheHelmAt(0, [ITEMS["2"]]), shownAt("Helm")],
    ])("gives nothing for %s", (_case, build, shown) => {
      expect(itemInAGuideSlot(build, shown)).toBeNull();
    });

    it.each([
      ["nothing at all", {}],
      ["profiles that are no list", { profiles: "profiles", items: ITEMS }],
      ["profiles that are no objects", { profiles: [null, "a variant"], items: ITEMS }],
      ["a variant with no sets", { profiles: [{ id: A_VARIANT }], items: ITEMS }],
      ["equipment that is no object", { profiles: [{ id: A_VARIANT, equipment: "equipment" }], items: ITEMS }],
      ["sets that are no list", { profiles: [{ id: A_VARIANT, equipment: { variants: {} } }], items: ITEMS }],
      ["a set with no items", { profiles: [variantOf(A_VARIANT, [{ name: "a set" }], [])], items: ITEMS }],
    ])("gives nothing for a build of a wrong shape: %s", (_case, build: GuideBuild) => {
      expect(itemInAGuideSlot(build, shownAt("Helm"))).toBeNull();
      expect(itemInAGuideSlot(build, shownAt(`Jewel${A_NODE}`))).toBeNull();
    });
  });
});
