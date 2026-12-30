import { BuildPageAddressStub } from "@almost/shared/build-page-address/build-page-address.stub.ts";
import { BADGED_ITEM_KINDS, BADGED_SLOTS, type BadgedSlot } from "@almost/shared/models/badged-item.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FoundItem, ItemsFound } from "../almost-badges/models/item-reading.ts";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import { A_CHARACTERS_ADDRESS } from "./models/character-address.ts";
import { WEAPON_TAB_AREA_BY_WEAPON_AREA } from "./models/page-markup.ts";
import { COIN_SLOTS_IN_ORDER, GEAR_SLOTS_BY_AREA, SLOTS_IN_ORDER_BY_FLASK_AREA } from "./models/slots-by-area.ts";
import { PAGE_CODE_KINDS, type PageCodeOn } from "./path-of-building-code-asking/models/page-code.ts";


const address = new BuildPageAddressStub();

vi.mock("@almost/shared/build-page-address/build-page-address.ts", () => address.module);

const codeOnSpy = vi.fn<PageCodeOn>();

const askSpy = vi.fn<() => Promise<boolean>>();

const { poeNinjaItemReading } = await import("./poe-ninja-item-reading.ts");


const NEVER = 0;

const ONCE = 1;

const SWAP_SLOTS_BY_AREA: ReadonlyMap<string, BadgedSlot> = new Map<string, BadgedSlot>([
  ["Weapon", BADGED_SLOTS.swapMainHand],
  ["Offhand", BADGED_SLOTS.swapOffHand],
]);

const THIRD_SET_SLOTS_BY_AREA: ReadonlyMap<string, BadgedSlot> = new Map<string, BadgedSlot>([
  ["Weapon", BADGED_SLOTS.thirdSetMainHand],
  ["Offhand", BADGED_SLOTS.thirdSetOffHand],
]);

const THE_SITE = "https://a-site-only-this-spec-names.test";

const THE_CODE = "a-code-only-this-spec-reads";

const THE_ADDRESS = "https://a-site-only-this-spec-names.test/#an-address-the-stub-gives";

const A_CHARACTER = "/poe2/builds/a-league-only-this-spec-names/character/an-account/a-character";

const A_SHARED_BUILD = "/poe2/pob/a1b2c";

const A_START = `${window.location.pathname}${window.location.search}`;

const THE_JEWEL_HEADING = "Base Jewels";

const THE_VAAL_HEADING = "Vaal body parts";

const THE_COIN_HEADING = "Coins";

const NOTHING: ItemsFound = { seen: NEVER, itemsExpected: true, items: [], suspicions: [] };

const goTo = (path: string): void => {
  window.history.pushState(null, "", path);
};

const gearTile = (area: string, style = `grid-area: ${area}`): string => `<div class="group" id="tile-${area}" style="${style}"></div>`;

const emptyFrame = (area: string): string => `<div id="frame-${area}" style="grid-area: ${area}"></div>`;

const tabsAt = (tabsArea: string, shown: "I" | "II", textOfTwo = "II"): string => {
  const dimmed = "opacity-35";

  return `<div style="grid-area: ${tabsArea}"><div class="${shown === "I" ? "" : dimmed}">I</div><div class="${shown === "II" ? "" : dimmed}">${textOfTwo}</div></div>`;
};

const tabsOf = (weaponArea: string, shown: "I" | "II", textOfTwo = "II"): string =>
  tabsAt(WEAPON_TAB_AREA_BY_WEAPON_AREA.get(weaponArea) ?? "", shown, textOfTwo);

const threeTabsOf = (weaponArea: string, shown: string): string => {
  const tabs = ["I", "II", "III"].map((tab) => `<div class="${tab === shown ? "" : "opacity-35"}">${tab}</div>`).join("");

  return `<div style="grid-area: ${WEAPON_TAB_AREA_BY_WEAPON_AREA.get(weaponArea) ?? ""}">${tabs}</div>`;
};

const bothTabs = (shown: "I" | "II"): string[] => [...WEAPON_TAB_AREA_BY_WEAPON_AREA.keys()].map((area) => tabsOf(area, shown));

const flaskPart = (area: string, tiles: number): string => {
  const holdings = Array.from({ length: tiles }, (_, index) => `<div class="group" id="tile-${area}-${index}"></div>`).join("");

  return `<div style="grid-area: ${area}"><div id="not-a-tile-${area}">no group here</div>${holdings}</div>`;
};

const equipment = (...children: string[]): string => `<div class="_equipment_x1y2z">${children.join("")}</div>`;

const cardOfASection = (id: string, label: string | null): string => {
  const rest = label === null ? "" : `<i>a middle part</i><div>${label}</div>`;

  return `<div class="w-16"><div id="${id}"></div>${rest}</div>`;
};

const sectionOfCards = (heading: string, ...cards: string[]): string => `<div><h3>${heading}</h3>${cards.join("")}</div>`;

const pageOf = (...parts: string[]): void => {
  document.body.innerHTML = parts.join("");
};

const find = (): ItemsFound => poeNinjaItemReading(codeOnSpy).itemsIn(window, THE_SITE);

const keysOf = (found: ItemsFound): string[] => found.items.map((item) => item.key);

const tilesOf = (found: ItemsFound): string[] => found.items.map((item) => item.tile.id);

const slotKey = (slot: string): string => `${BADGED_ITEM_KINDS.slot}:${slot}`;

const jewelKey = (label: string): string => `${BADGED_ITEM_KINDS.jewel}:${label}`;

const ownSlotOf = (area: string): string => slotKey(GEAR_SLOTS_BY_AREA.get(area) ?? "");

const swapSlotOf = (area: string): string => slotKey(SWAP_SLOTS_BY_AREA.get(area) ?? "");

const firstOf = (found: ItemsFound): FoundItem => {
  const item = found.items[NEVER] ?? null;

  if (item === null) {
    throw new Error("The page gave no item.");
  }

  return item;
};

describe("poeNinjaItemReading", () => {
  beforeEach(() => {
    address.buildPageAddressForSpy.mockClear();
    address.addressIs(THE_ADDRESS);
    codeOnSpy.mockReset();
    codeOnSpy.mockReturnValue({ kind: PAGE_CODE_KINDS.given, code: THE_CODE });
    document.body.replaceChildren();
    goTo(A_CHARACTER);
  });

  afterEach(() => {
    goTo(A_START);
  });

  describe("itemPages", () => {
    it("is the characters' address alone, which the badge's page check reads, so a shared build's page with no item raises nothing", () => {
      expect(poeNinjaItemReading(codeOnSpy).itemPages).toBe(A_CHARACTERS_ADDRESS);
    });
  });

  describe("noItemSuspicion", () => {
    it("is the suspicion of a page left with no item seen", () => {
      expect(poeNinjaItemReading(codeOnSpy).noItemSuspicion).toBe(BADGE_SUSPICIONS.noItemSeen);
    });
  });

  describe("itemsIn", () => {
    describe("where nothing is read", () => {
      it.each(["/poe2/builds/a-league-only-this-spec-names", "/poe2/pob", "/poe2/pob/a1b2c/an-extra-part", "/poe2/builds/a-league/character/an-account"])(
        "finds nothing on %s, though the page holds a tile",
        (path) => {
          pageOf(equipment(gearTile("Helm")));
          goTo(path);

          expect(find()).toEqual(NOTHING);
        },
      );

      it("finds nothing on a character's page whose code has no address to ask it at, so no badge is drawn that could open nothing", () => {
        codeOnSpy.mockReturnValue({ kind: PAGE_CODE_KINDS.nowhere });
        pageOf(equipment(gearTile("Helm")), sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")));

        expect(find()).toEqual(NOTHING);
      });

      it("finds no item, and says no suspicion itself, on a page with a code and nothing else", () => {
        pageOf();

        expect(find()).toEqual(NOTHING);
      });
    });

    describe("the gear", () => {
      it.each([...GEAR_SLOTS_BY_AREA])("reads the %s area as the slot %s, in its own tile", (area, slot) => {
        pageOf(equipment(gearTile(area)));

        const found = find();

        expect(keysOf(found)).toEqual([slotKey(slot)]);
        expect(tilesOf(found)).toEqual([`tile-${area}`]);
        expect(firstOf(found).inTabOrder).toBe(true);
      });

      it("reads every slot of the table once, each from a tile of its own", () => {
        pageOf(equipment(...[...GEAR_SLOTS_BY_AREA.keys()].map((area) => gearTile(area))));

        const keys = keysOf(find());

        expect([...keys].sort()).toEqual([...GEAR_SLOTS_BY_AREA.values()].map(slotKey).sort());
        expect(new Set(keys).size).toBe(GEAR_SLOTS_BY_AREA.size);
      });

      it("skips an empty frame, which has the area and no group", () => {
        pageOf(equipment(emptyFrame("Ring3"), gearTile("Helm")));

        expect(tilesOf(find())).toEqual(["tile-Helm"]);
      });

      it("skips a tile placed at an area the table does not know", () => {
        pageOf(equipment(gearTile("AnAreaOnlyThisSpecNames"), gearTile("Helm")));

        expect(tilesOf(find())).toEqual(["tile-Helm"]);
      });

      it("reads the area from a style holding other declarations around it", () => {
        pageOf(equipment(gearTile("Helm", "margin: 0; grid-area:Helm; width: 5px")));

        expect(tilesOf(find())).toEqual(["tile-Helm"]);
      });

      it("does not read a tile that is not a child of the grid", () => {
        pageOf(equipment(`<div>${gearTile("Helm")}</div>`));

        expect(find()).toEqual(NOTHING);
      });

      it("reads nothing from a page with no grid, and still reads its jewels", () => {
        pageOf(gearTile("Helm"), sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")));

        expect(keysOf(find())).toEqual([jewelKey("A Jewel")]);
      });
    });

    describe("the weapon tabs", () => {
      it.each([...SWAP_SLOTS_BY_AREA])("reads the %s area as the swap slot %s when tab II is shown", (area, swapSlot) => {
        pageOf(equipment(...bothTabs("II"), gearTile(area)));

        expect(keysOf(find())).toEqual([slotKey(swapSlot)]);
      });

      it.each([...SWAP_SLOTS_BY_AREA.keys()])("reads the %s area as its own slot when tab I is shown", (area) => {
        pageOf(equipment(...bothTabs("I"), gearTile(area)));

        expect(keysOf(find())).toEqual([ownSlotOf(area)]);
      });

      it.each([...SWAP_SLOTS_BY_AREA.keys()])("reads the %s area from its own tab group, and not from the other area's", (area) => {
        const otherAreas = [...WEAPON_TAB_AREA_BY_WEAPON_AREA.keys()].filter((other) => other !== area);

        pageOf(equipment(tabsOf(area, "II"), ...otherAreas.map((other) => tabsOf(other, "I")), gearTile(area)));

        expect(keysOf(find())).toEqual([swapSlotOf(area)]);
      });

      it("reads the Offhand as its swap slot and the Weapon as its own when OTab shows II and WTab shows I", () => {
        pageOf(equipment(tabsOf("Weapon", "I"), tabsOf("Offhand", "II"), gearTile("Weapon"), gearTile("Offhand")));

        expect(keysOf(find())).toEqual([ownSlotOf("Weapon"), swapSlotOf("Offhand")]);
      });

      it("reads the Weapon as its swap slot and the Offhand as its own when WTab shows II and OTab shows I", () => {
        pageOf(equipment(tabsOf("Weapon", "II"), tabsOf("Offhand", "I"), gearTile("Weapon"), gearTile("Offhand")));

        expect(keysOf(find())).toEqual([swapSlotOf("Weapon"), ownSlotOf("Offhand")]);
      });

      it.each([...SWAP_SLOTS_BY_AREA.keys()])("reads the %s area as its own slot when the page has the other area's tabs and not its own", (area) => {
        const otherAreas = [...WEAPON_TAB_AREA_BY_WEAPON_AREA.keys()].filter((other) => other !== area);

        pageOf(equipment(...otherAreas.map((other) => tabsOf(other, "II")), gearTile(area)));

        expect(keysOf(find())).toEqual([ownSlotOf(area)]);
      });

      it("reads the weapons as their own slots when the page has no tabs", () => {
        pageOf(equipment(gearTile("Weapon"), gearTile("Offhand")));

        expect(keysOf(find())).toEqual([slotKey(GEAR_SLOTS_BY_AREA.get("Weapon") ?? ""), slotKey(GEAR_SLOTS_BY_AREA.get("Offhand") ?? "")]);
      });

      it.each([...THIRD_SET_SLOTS_BY_AREA])("reads the %s area as the third set's slot %s when tab III is shown", (area, slot) => {
        pageOf(equipment(threeTabsOf(area, "III"), gearTile(area)));

        expect(keysOf(find())).toEqual([slotKey(slot)]);
      });

      it.each([...SWAP_SLOTS_BY_AREA.keys()])("does not read the %s area's tabs I and II, held in one box, as a tab III", (area) => {
        pageOf(equipment(`<div style="grid-area: ${WEAPON_TAB_AREA_BY_WEAPON_AREA.get(area) ?? ""}"><div><div>I</div><div class="opacity-35">II</div></div></div>`, gearTile(area)));

        expect(keysOf(find())).toEqual([ownSlotOf(area)]);
      });

      it("leaves a slot with no swap its own when tab II is shown", () => {
        pageOf(equipment(...bothTabs("II"), gearTile("Helm"), gearTile("Weapon")));

        expect(keysOf(find())).toEqual([ownSlotOf("Helm"), swapSlotOf("Weapon")]);
      });

      it.each([...SWAP_SLOTS_BY_AREA.keys()])("finds tab II of the %s area by its text with the page's whitespace collapsed", (area) => {
        pageOf(equipment(tabsOf(area, "II", "\n   II \n"), gearTile(area)));

        expect(keysOf(find())).toEqual([swapSlotOf(area)]);
      });

      it.each([...SWAP_SLOTS_BY_AREA.keys()])("does not take a div placed elsewhere for the tabs of the %s area", (area) => {
        pageOf(equipment(tabsAt("AnAreaOnlyThisSpecNames", "II"), gearTile(area)));

        expect(keysOf(find())).toEqual([ownSlotOf(area)]);
      });
    });

    describe("the flasks and charms", () => {
      it.each([...SLOTS_IN_ORDER_BY_FLASK_AREA])("reads the tiles of the %s part as %j, in order", (area, slots) => {
        pageOf(equipment(flaskPart(area, slots.length)));

        const found = find();

        expect(keysOf(found)).toEqual(slots.map(slotKey));
        expect(tilesOf(found)).toEqual(slots.map((_, index) => `tile-${area}-${index}`));
        expect(found.items.every((item) => item.inTabOrder)).toBe(true);
      });

      it.each([...SLOTS_IN_ORDER_BY_FLASK_AREA])("skips the tiles of the %s part past its slots", (area, slots) => {
        pageOf(equipment(flaskPart(area, slots.length + ONCE)));

        expect(keysOf(find())).toEqual(slots.map(slotKey));
      });

      it("reads every slot of the table once across the parts", () => {
        pageOf(
          equipment(...[...SLOTS_IN_ORDER_BY_FLASK_AREA].map(([area, slots]) => flaskPart(area, slots.length))),
        );

        const keys = keysOf(find());

        expect([...keys].sort()).toEqual([...SLOTS_IN_ORDER_BY_FLASK_AREA.values()].flat().map(slotKey).sort());
      });

      it("reads a part that holds fewer tiles than it has slots", () => {
        pageOf(equipment(flaskPart("Charms", ONCE)));

        expect(keysOf(find())).toEqual([slotKey(SLOTS_IN_ORDER_BY_FLASK_AREA.get("Charms")?.[NEVER] ?? "")]);
      });
    });

    describe("the jewels", () => {
      it("reads each card under Base Jewels from its tile and its label, out of the Tab order", () => {
        pageOf(
          sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "From Nothing Diamond"), cardOfASection("jewel-2", "Sol Eye Time-Lost Sapphire")),
        );

        const found = find();

        expect(keysOf(found)).toEqual([jewelKey("From Nothing Diamond"), jewelKey("Sol Eye Time-Lost Sapphire")]);
        expect(tilesOf(found)).toEqual(["jewel-1", "jewel-2"]);
        expect(found.items.some((item) => item.inTabOrder)).toBe(false);
      });

      it("takes a card's label from its last child, whatever lies between", () => {
        pageOf(sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")));

        expect(keysOf(find())).toEqual([jewelKey("A Jewel")]);
      });

      it("skips a card with no label", () => {
        pageOf(sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", null), cardOfASection("jewel-2", "A Jewel")));

        expect(tilesOf(find())).toEqual(["jewel-2"]);
      });

      it("skips a card whose label is only whitespace", () => {
        pageOf(sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", " \n  "), cardOfASection("jewel-2", "A Jewel")));

        expect(tilesOf(find())).toEqual(["jewel-2"]);
      });

      it("collapses the whitespace of a label into single spaces", () => {
        pageOf(sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "\n  Sol Eye \n   Time-Lost   Sapphire  ")));

        expect(keysOf(find())).toEqual([jewelKey("Sol Eye Time-Lost Sapphire")]);
      });

      it("finds the heading by its text, with its whitespace collapsed, though another h3 comes first", () => {
        pageOf(
          sectionOfCards(THE_VAAL_HEADING, cardOfASection("vaal-1", "A Vaal Part")),
          sectionOfCards("\n  Base   Jewels ", cardOfASection("jewel-1", "A Jewel")),
        );

        expect(tilesOf(find())).toEqual(["jewel-1"]);
      });

      it("does not read the cards of the Vaal body parts, which come after", () => {
        pageOf(
          sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")),
          sectionOfCards(THE_VAAL_HEADING, cardOfASection("vaal-1", "A Vaal Part")),
        );

        expect(tilesOf(find())).toEqual(["jewel-1"]);
      });

      it("reads no jewel from a page with no Base Jewels heading", () => {
        pageOf(sectionOfCards(THE_VAAL_HEADING, cardOfASection("vaal-1", "A Vaal Part")));

        expect(find()).toEqual(NOTHING);
      });
    });

    describe("the coins", () => {
      it("reads each card under Coins as the coin slot of its place, out of the Tab order", () => {
        pageOf(sectionOfCards(THE_COIN_HEADING, cardOfASection("coin-1", "Slink Away"), cardOfASection("coin-2", "Shademaster")));

        const found = find();

        expect(keysOf(found)).toEqual([slotKey(BADGED_SLOTS.firstCoin), slotKey(BADGED_SLOTS.secondCoin)]);
        expect(tilesOf(found)).toEqual(["coin-1", "coin-2"]);
        expect(found.items.some((item) => item.inTabOrder)).toBe(false);
      });

      it("skips a card with no label, the next card keeping the slot of its own place", () => {
        pageOf(sectionOfCards(THE_COIN_HEADING, cardOfASection("coin-1", null), cardOfASection("coin-2", "Shademaster")));

        const found = find();

        expect(keysOf(found)).toEqual([slotKey(BADGED_SLOTS.secondCoin)]);
        expect(tilesOf(found)).toEqual(["coin-2"]);
      });

      it("skips a card past the coin slots", () => {
        const oneTooMany = Array.from({ length: COIN_SLOTS_IN_ORDER.length + ONCE }, (_, index) => cardOfASection(`coin-${index}`, "A Coin"));

        pageOf(sectionOfCards(THE_COIN_HEADING, ...oneTooMany));

        expect(find().items).toHaveLength(COIN_SLOTS_IN_ORDER.length);
      });

      it("reads no coin as a jewel, nor a jewel as a coin", () => {
        pageOf(sectionOfCards(THE_COIN_HEADING, cardOfASection("coin-1", "Slink Away")), sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")));

        expect(keysOf(find())).toEqual([slotKey(BADGED_SLOTS.firstCoin), jewelKey("A Jewel")]);
      });
    });

    describe("the whole page", () => {
      it("lists the gear first, then the flasks and charms, then the coins, then the jewels", () => {
        pageOf(
          equipment(flaskPart("LifeFlask", ONCE), gearTile("Helm"), ...bothTabs("I"), gearTile("Boots")),
          sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")),
          sectionOfCards(THE_COIN_HEADING, cardOfASection("coin-1", "A Coin")),
          sectionOfCards(THE_VAAL_HEADING, cardOfASection("vaal-1", "A Vaal Part")),
        );

        const found = find();

        expect(tilesOf(found)).toEqual(["tile-Helm", "tile-Boots", "tile-LifeFlask-0", "coin-1", "jewel-1"]);
        expect(found.suspicions).toEqual([]);
      });

      it("counts the items found as the items seen, not the tiles it looked at", () => {
        pageOf(
          equipment(
            gearTile("Helm"),
            gearTile("AnAreaOnlyThisSpecNames"),
            emptyFrame("Boots"),
            flaskPart("Charms", (SLOTS_IN_ORDER_BY_FLASK_AREA.get("Charms")?.length ?? NEVER) + ONCE),
          ),
          sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel"), cardOfASection("jewel-2", null)),
        );

        const found = find();

        expect(found.items.length).toBeGreaterThan(ONCE);
        expect(found.seen).toBe(found.items.length);
      });

      it("sees no item on a page whose tiles all go unread", () => {
        pageOf(equipment(gearTile("AnAreaOnlyThisSpecNames")), sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", null)));

        expect(find().seen).toBe(NEVER);
      });

      it.each([A_SHARED_BUILD, `${A_SHARED_BUILD}/`])("reads a shared build's page at %s as it reads a character's", (path) => {
        pageOf(equipment(gearTile("Helm"), flaskPart("LifeFlask", ONCE)), sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")));
        goTo(path);

        expect(keysOf(find())).toEqual([ownSlotOf("Helm"), slotKey(SLOTS_IN_ORDER_BY_FLASK_AREA.get("LifeFlask")?.[NEVER] ?? ""), jewelKey("A Jewel")]);
      });
    });

    describe("an item's address", () => {
      it("is written only when asked for", () => {
        pageOf(equipment(gearTile("Helm")));

        find();

        expect(address.buildPageAddressForSpy).not.toHaveBeenCalled();
      });

      it("hands the site, the code and the slot to the shared module, and answers what it writes", () => {
        pageOf(equipment(gearTile("Helm")));

        const written = firstOf(find()).address();

        expect(written).toBe(THE_ADDRESS);
        expect(address.buildPageAddressForSpy).toHaveBeenCalledTimes(ONCE);
        expect(address.buildPageAddressForSpy).toHaveBeenCalledWith(THE_SITE, {
          code: THE_CODE,
          item: { kind: BADGED_ITEM_KINDS.slot, slot: GEAR_SLOTS_BY_AREA.get("Helm") },
        });
      });

      it("hands a jewel's label as the item", () => {
        pageOf(sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A  Jewel  Label")));

        firstOf(find()).address();

        expect(address.buildPageAddressForSpy).toHaveBeenCalledWith(THE_SITE, {
          code: THE_CODE,
          item: { kind: BADGED_ITEM_KINDS.jewel, label: "A Jewel Label" },
        });
      });

      it.each([...SWAP_SLOTS_BY_AREA])("hands the swap slot of the %s area when its tab II was shown as it was found", (area, swapSlot) => {
        pageOf(equipment(...bothTabs("II"), gearTile(area)));

        firstOf(find()).address();

        expect(address.buildPageAddressForSpy).toHaveBeenCalledWith(THE_SITE, {
          code: THE_CODE,
          item: { kind: BADGED_ITEM_KINDS.slot, slot: swapSlot },
        });
      });

      it("is the site's own while the code is not asked for yet, and the item's once it is given", () => {
        codeOnSpy.mockReturnValue({ kind: PAGE_CODE_KINDS.notAsked, ask: askSpy });
        pageOf(equipment(gearTile("Helm")));

        const item = firstOf(find());

        expect(item.address()).toBe(THE_SITE);
        expect(address.buildPageAddressForSpy).not.toHaveBeenCalled();

        codeOnSpy.mockReturnValue({ kind: PAGE_CODE_KINDS.given, code: THE_CODE });

        expect(item.address()).toBe(THE_ADDRESS);
      });
    });

    describe("asking for the build", () => {
      it("hands each item the code's own ask, never calling it, while the code is not asked for yet", () => {
        codeOnSpy.mockReturnValue({ kind: PAGE_CODE_KINDS.notAsked, ask: askSpy });
        pageOf(equipment(gearTile("Helm"), gearTile("Boots")), sectionOfCards(THE_JEWEL_HEADING, cardOfASection("jewel-1", "A Jewel")));

        const asks = find().items.map((item) => item.askForItsBuild);

        expect(asks).toEqual([askSpy, askSpy, askSpy]);
        expect(askSpy).not.toHaveBeenCalled();
      });

      it("hands an item nothing to ask once the code is given", () => {
        pageOf(equipment(gearTile("Helm")));

        expect(firstOf(find()).askForItsBuild).toBeNull();
      });

      it("expects items on a page it reads, whether or not one is found", () => {
        pageOf();

        expect(find().itemsExpected).toBe(true);
      });

      it("reads the code of the page it was handed", () => {
        pageOf(equipment(gearTile("Helm")));

        find();

        expect(codeOnSpy).toHaveBeenCalledWith(window);
      });
    });
  });
});
