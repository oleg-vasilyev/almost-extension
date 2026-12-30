import { ItemFinderAddressStub } from "@almost/shared/item-finder-address/item-finder-address.stub.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { FoundItem, ItemsFound } from "../almost-badges/models/item-reading.ts";
import type { itemInAGuideSlot } from "./item-in-a-guide-slot/item-in-a-guide-slot.ts";
import type { ItemTile, itemTilesOn, showsEquipment } from "./item-tiles/item-tiles.ts";
import { A_MAXROLL_GUIDES_ADDRESS } from "./models/guide-address.ts";
import { GUIDE_BUILD_KINDS, type GuideBuild, type GuideBuildOf } from "./models/guide-build.ts";
import type { GuideSlot } from "./models/guide-slot.ts";
import type { shownGuideSlotOf } from "./shown-guide-slot/shown-guide-slot.ts";


const address = new ItemFinderAddressStub();

const itemTilesOnSpy = vi.fn<typeof itemTilesOn>();

const showsEquipmentSpy = vi.fn<typeof showsEquipment>();

const shownGuideSlotSpy = vi.fn<typeof shownGuideSlotOf>();

const itemInAGuideSlotSpy = vi.fn<typeof itemInAGuideSlot>();

const buildOfSpy = vi.fn<GuideBuildOf>();

const askSpy = vi.fn<() => Promise<boolean>>();

const anOtherAskSpy = vi.fn<() => Promise<boolean>>();

vi.mock("@almost/shared/item-finder-address/item-finder-address.ts", () => address.module);

vi.mock("./item-tiles/item-tiles.ts", () => ({
  itemTilesOn: (...args: Parameters<typeof itemTilesOn>) => itemTilesOnSpy(...args),
  showsEquipment: (...args: Parameters<typeof showsEquipment>) => showsEquipmentSpy(...args),
}));

vi.mock("./shown-guide-slot/shown-guide-slot.ts", () => ({
  shownGuideSlotOf: (...args: Parameters<typeof shownGuideSlotOf>) => shownGuideSlotSpy(...args),
}));

vi.mock("./item-in-a-guide-slot/item-in-a-guide-slot.ts", () => ({
  itemInAGuideSlot: (...args: Parameters<typeof itemInAGuideSlot>) => itemInAGuideSlotSpy(...args),
}));

const { maxrollItemReading } = await import("./maxroll-item-reading.ts");


const THE_SITE = "https://a-site-only-this-spec-names.test";

const THE_FRAGMENT = "#a fragment only this spec's stub writes";

const A_GUIDE = "/poe2/build-guides/a-guide-only-this-spec-names";

const A_START = `${window.location.pathname}${window.location.search}`;

const A_PROFILE = "a-profile";

const AN_OTHER_PROFILE = "an-other-profile";

const THE_BUILD: GuideBuild = { profiles: "a build only this spec holds" };

const THE_ITEM = { base: "an item only this spec's build gives" };

const NOTHING: ItemsFound = { seen: 0, itemsExpected: false, items: [], suspicions: [] };

const aTile: ItemTile = { tile: document.createElement("div"), slot: "Weapon" };

const anOtherTile: ItemTile = { tile: document.createElement("div"), slot: "Helm" };

const shownOn = (profileId: string, slot: string, variantId = "1"): GuideSlot => ({ profileId, variantId, setIndex: 0, slot });

const A_SHOWN_WEAPON = shownOn(A_PROFILE, "Weapon2");

const goTo = (path: string): void => {
  window.history.pushState(null, "", path);
};

const find = (): ItemsFound => maxrollItemReading(buildOfSpy).itemsIn(window, THE_SITE);

const firstOf = (found: ItemsFound): FoundItem => {
  const item = found.items[0] ?? null;

  if (item === null) {
    throw new Error("The page gave no item.");
  }

  return item;
};

const notAskedWith = (ask: () => Promise<boolean>): ReturnType<GuideBuildOf> => ({ kind: GUIDE_BUILD_KINDS.notAsked, ask });

const given: ReturnType<GuideBuildOf> = { kind: GUIDE_BUILD_KINDS.given, build: THE_BUILD };

describe("maxrollItemReading", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    address.maxrollItemFragmentForSpy.mockReturnValue(THE_FRAGMENT);
    itemTilesOnSpy.mockReturnValue([aTile]);
    showsEquipmentSpy.mockReturnValue(true);
    shownGuideSlotSpy.mockReset();
    shownGuideSlotSpy.mockReturnValue(A_SHOWN_WEAPON);
    itemInAGuideSlotSpy.mockReturnValue(THE_ITEM);
    buildOfSpy.mockReset();
    buildOfSpy.mockReturnValue(notAskedWith(askSpy));
    goTo(A_GUIDE);
  });

  afterEach(() => {
    goTo(A_START);
  });

  describe("itemPages", () => {
    it("is a Maxroll guide's address, which the badge's page check reads", () => {
      expect(maxrollItemReading(buildOfSpy).itemPages).toBe(A_MAXROLL_GUIDES_ADDRESS);
    });
  });

  describe("noItemSuspicion", () => {
    it("is the suspicion of a page left with no item seen", () => {
      expect(maxrollItemReading(buildOfSpy).noItemSuspicion).toBe(BADGE_SUSPICIONS.noItemSeen);
    });
  });

  describe("itemsIn", () => {
    it.each(["/poe2/build-guides", "/poe2/build-guides/a-guide/an-extra-part", "/poe2/planner/a-profile", "/poe1/build-guides/a-guide"])(
      "finds nothing and expects nothing on %s, which is no guide's address",
      (path) => {
        goTo(path);

        expect(find()).toEqual(NOTHING);
      },
    );

    it.each([A_GUIDE, `${A_GUIDE}/`])("reads the items on %s", (path) => {
      goTo(path);

      expect(find().items).toHaveLength(1);
    });

    it("reads the tiles of the page it was handed, and each tile's slot in that window", () => {
      find();

      expect(itemTilesOnSpy).toHaveBeenCalledWith(document);
      expect(shownGuideSlotSpy).toHaveBeenCalledWith(aTile, window);
      expect(showsEquipmentSpy).toHaveBeenCalledWith(document);
    });

    it("gives each tile's item: its tile, the profile and the tile's slot as its key, in the Tab order", () => {
      itemTilesOnSpy.mockReturnValue([aTile, anOtherTile]);
      shownGuideSlotSpy.mockReturnValueOnce(A_SHOWN_WEAPON).mockReturnValueOnce(shownOn(AN_OTHER_PROFILE, "Helm"));

      const found = find();

      expect(found.items.map(({ tile, key, inTabOrder }) => ({ tile, key, inTabOrder }))).toEqual([
        { tile: aTile.tile, key: `${A_PROFILE}:Weapon`, inTabOrder: true },
        { tile: anOtherTile.tile, key: `${AN_OTHER_PROFILE}:Helm`, inTabOrder: true },
      ]);
      expect(found.items[0]?.tile).toBe(aTile.tile);
      expect(found.suspicions).toEqual([]);
    });

    it("leaves out a tile whose guide slot cannot be read, and counts the items found alone as seen", () => {
      itemTilesOnSpy.mockReturnValue([aTile, anOtherTile]);
      shownGuideSlotSpy.mockReturnValueOnce(null).mockReturnValueOnce(shownOn(AN_OTHER_PROFILE, "Helm"));

      const found = find();

      expect(found.items.map((item) => item.tile)).toEqual([anOtherTile.tile]);
      expect(found.seen).toBe(1);
    });

    it.each([true, false])("expects items as the page shows equipment: %s", (shows) => {
      showsEquipmentSpy.mockReturnValue(shows);
      itemTilesOnSpy.mockReturnValue([]);

      expect(find()).toEqual({ seen: 0, itemsExpected: shows, items: [], suspicions: [] });
    });

    describe("what to ask for a tile's build", () => {
      it("is the ask of its own profile's build, never called by the reading", () => {
        itemTilesOnSpy.mockReturnValue([aTile, anOtherTile]);
        shownGuideSlotSpy.mockReturnValueOnce(A_SHOWN_WEAPON).mockReturnValueOnce(shownOn(AN_OTHER_PROFILE, "Helm"));
        buildOfSpy.mockReturnValueOnce(notAskedWith(askSpy)).mockReturnValueOnce(notAskedWith(anOtherAskSpy));

        const found = find();

        expect(found.items[0]?.askForItsBuild).toBe(askSpy);
        expect(found.items[1]?.askForItsBuild).toBe(anOtherAskSpy);
        expect(buildOfSpy.mock.calls).toEqual([[A_PROFILE], [AN_OTHER_PROFILE]]);
        expect(askSpy).not.toHaveBeenCalled();
        expect(anOtherAskSpy).not.toHaveBeenCalled();
      });

      it("is nothing once the build is given", () => {
        buildOfSpy.mockReturnValue(given);

        expect(firstOf(find()).askForItsBuild).toBeNull();
      });
    });

    describe("an item's address", () => {
      it("is written only when asked for", () => {
        buildOfSpy.mockReturnValue(given);

        find();

        expect(itemInAGuideSlotSpy).not.toHaveBeenCalled();
        expect(address.maxrollItemFragmentForSpy).not.toHaveBeenCalled();
      });

      it("is the site's own while the build is not asked for, and the item's once it is given", () => {
        const item = firstOf(find());

        expect(item.address()).toBe(THE_SITE);
        expect(address.maxrollItemFragmentForSpy).not.toHaveBeenCalled();

        buildOfSpy.mockReturnValue(given);

        expect(item.address()).toBe(`${THE_SITE}/${THE_FRAGMENT}`);
        expect(itemInAGuideSlotSpy).toHaveBeenCalledWith(THE_BUILD, A_SHOWN_WEAPON);
        expect(address.maxrollItemFragmentForSpy).toHaveBeenCalledExactlyOnceWith(THE_ITEM);
      });

      it("reads the guide slot anew at each call, as the page shows it then", () => {
        buildOfSpy.mockReturnValue(given);

        const item = firstOf(find());
        const later = shownOn(A_PROFILE, "Weapon", "2");

        shownGuideSlotSpy.mockReturnValue(later);
        item.address();

        expect(shownGuideSlotSpy).toHaveBeenLastCalledWith(aTile, window);
        expect(itemInAGuideSlotSpy).toHaveBeenLastCalledWith(THE_BUILD, later);
      });

      it.each([
        { change: "drew the tile anew and its guide slot cannot be read", shownThen: null },
        { change: "turned the tile to another profile", shownThen: shownOn(AN_OTHER_PROFILE, "Weapon") },
      ])("is still the item last seen on the tile once the page $change", ({ shownThen }) => {
        const item = firstOf(find());

        buildOfSpy.mockImplementation((profileId) => (profileId === A_PROFILE ? given : notAskedWith(askSpy)));
        shownGuideSlotSpy.mockReturnValue(shownThen);

        expect(item.address()).toBe(`${THE_SITE}/${THE_FRAGMENT}`);
        expect(itemInAGuideSlotSpy).toHaveBeenLastCalledWith(THE_BUILD, A_SHOWN_WEAPON);
      });

      it("hands over none for a guide slot that leads to no item, for the item finder to refuse", () => {
        buildOfSpy.mockReturnValue(given);
        itemInAGuideSlotSpy.mockReturnValue(null);

        expect(firstOf(find()).address()).toBe(`${THE_SITE}/${THE_FRAGMENT}`);
        expect(address.maxrollItemFragmentForSpy).toHaveBeenCalledExactlyOnceWith(null);
      });
    });
  });
});
