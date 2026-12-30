import { describe, expect, it } from "vitest";
import { itemTilesOn, showsEquipment } from "./item-tiles.ts";


const A_TILE = "poe2-PaperdollSlot";

const pageOf = (body: string): Document => {
  const page = document.implementation.createHTMLDocument("a guide");

  page.body.innerHTML = body;

  return page;
};

const tile = (id: string, classes: string): string => `<div id="${id}" class="${classes}"></div>`;

const itemTile = (slot: string): string => tile(slot, `${A_TILE} poe2-slot-${slot} poe2-item-Rare`);

const tab = (text: string): string => `<div role="tablist"><button role="tab">${text}</button></div>`;

const foundOn = (page: Document): readonly (readonly [string, string])[] => itemTilesOn(page).map((found) => [found.tile.id, found.slot] as const);

describe("itemTilesOn", () => {
  it("gives each item's tile with the slot its class names, in the page's order", () => {
    const page = pageOf(itemTile("Helm") + itemTile("Weapon") + itemTile("Jewel12"));

    expect(foundOn(page)).toEqual([
      ["Helm", "Helm"],
      ["Weapon", "Weapon"],
      ["Jewel12", "Jewel12"],
    ]);
    expect(itemTilesOn(page)[0]?.tile).toBe(page.getElementById("Helm"));
  });

  it("reads the slot's name up to the next class, wherever its class stands", () => {
    const page = pageOf(tile("first", `poe2-slot-Belt ${A_TILE}`) + tile("middle", `${A_TILE}\n poe2-slot-Ring2\n poe2-item-Unique`));

    expect(foundOn(page)).toEqual([
      ["first", "Belt"],
      ["middle", "Ring2"],
    ]);
  });

  it.each([
    ["an empty tile", `${A_TILE} poe2-slot-Boots poe2-empty`],
    ["a tile whose class names no slot", `${A_TILE} poe2-item-Rare`],
    ["a tile whose class only ends like a slot's", `${A_TILE} not-poe2-slot-Boots`],
    ["a jewel set inside another item", `${A_TILE} poe2-slot-ItemJewel poe2-item-Rare`],
    ["an element with a slot's class that is no tile", "poe2-slot-Boots poe2-item-Rare"],
  ])("leaves out %s, and keeps the tile beside it", (_case, classes) => {
    const page = pageOf(tile("left-out", classes) + itemTile("Helm"));

    expect(foundOn(page)).toEqual([["Helm", "Helm"]]);
  });

  it("gives none for a page with no tile", () => {
    expect(itemTilesOn(pageOf("<p>a page with no gear</p>"))).toEqual([]);
  });
});

describe("showsEquipment", () => {
  it("is true for a page with an item's tile", () => {
    expect(showsEquipment(pageOf(itemTile("Helm")))).toBe(true);
  });

  it.each(["Equipment", "\n  Equipment \n"])("is true for a page with a tab whose text is %j, though no tile is drawn", (text) => {
    expect(showsEquipment(pageOf(tab(text)))).toBe(true);
  });

  it("is true for the Equipment tab among others", () => {
    expect(showsEquipment(pageOf(tab("Stat Priority") + tab("Equipment")))).toBe(true);
  });

  it.each([
    ["other tabs alone", tab("Stat Priority") + tab("Passives")],
    ["a tab whose text only holds the word", tab("Equipment Priority")],
    ["the word outside a tab", "<h2>Equipment</h2>"],
    ["only a link to the planner", '<a href="/poe2/planner/a-profile?variant=1">Equipment</a>'],
    ["nothing", ""],
  ])("is false for a page with %s", (_case, body) => {
    expect(showsEquipment(pageOf(body))).toBe(false);
  });
});
