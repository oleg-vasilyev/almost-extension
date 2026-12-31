import { ItemFinderAddressStub } from "@almost/shared/item-finder-address/item-finder-address.stub.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { ItemReading, ItemsFound } from "../almost-badges/models/item-reading.ts";
import type { anointOf } from "./anoint-reading/anoint-reading.ts";
import { A_GUIDES_ADDRESS } from "./models/guide-address.ts";


const address = new ItemFinderAddressStub();

const codeInSpy = vi.fn<(page: Document) => string | null>();

const anointOfSpy = vi.fn<typeof anointOf>();

vi.mock("@almost/shared/item-finder-address/item-finder-address.ts", () => address.module);

vi.mock("./path-of-building-code-reading/path-of-building-code-reading.ts", () => ({
  pathOfBuildingCodeIn: (...args: readonly [Document]) => codeInSpy(...args),
}));

const { mobalyticsItemReading } = await import("./mobalytics-item-reading.ts");


const NEVER = 0;

const ONCE = 1;

const TWICE = 2;

const THREE_LINKS = 3;

const THE_SITE = "https://a-site-only-this-spec-names.test";

const THE_ADDRESS = "https://a-site-only-this-spec-names.test/?trade=an-address-the-stub-gives";

const THE_ADDRESS_WITH_AN_ANOINT = "https://a-site-only-this-spec-names.test/?trade=an-address-the-stub-gives&anoint=with-an-anoint";

const AN_ANOINT = "Allocates A Passive Only This Spec Names";

const THE_FRAGMENT = "#a fragment only this spec's stub writes";

const A_CODE = "a code only this spec's guide shows";

const ANOTHER_GUIDES_CODE = "a code only this spec's other guide shows";

const A_RARES_QUERY = { type: "A Base Only The Rare Has" };

const AN_OTHER_RARES_QUERY = { type: "A Base Only The Other Rare Has" };

const A_UNIQUES_QUERY = { name: "A Name Only The Unique Has" };

const AN_OTHER_UNIQUES_QUERY = { type: "A Base Only The Other Unique Has", filters: { type_filters: { filters: { rarity: { option: "unique" } } } } };

const A_SEARCH_ID = "https://www.pathofexile.com/trade2/search/poe2/Standard/Ab12Cd34";

const A_PACKED_QUERY =
  "H4sIAAAAAAAA_2yP0YqDMBBF_-U-B8HoLkl-ZRHJxlkJZBNJYqnI_HuxvljatxkOhzOzo1Rb1wKzIy3VpwiDQm7N9jcQWDx5gfnZUbeFYGDjBIE_HyrlE_gJBnRfgne-NocwSi27Xn3LLw2Bmw0rHYV_H2E6ZvHZUbptVS-1enNkyzzwcMme54yX_TI6W2lOeXv5yjpHpaS8NdnHGczM_BgA8aiUXv8AAAA";

const A_PACKED_LINK = `https://pathofexile2.com/trade/search/poe2/Conquerors%20of%20Wraeclast/${A_PACKED_QUERY}`;

const A_PACKED_LINK_ON_THE_OLDER_ADDRESS = `https://www.pathofexile.com/trade2/search/poe2/Conquerors%20of%20Wraeclast/${A_PACKED_QUERY}`;

const SEARCH_PATH = "https://www.pathofexile.com/trade2/search/poe2/Standard";

const THE_START = `${window.location.pathname}${window.location.search}`;

const A_GUIDE = "/poe-2/builds/a-guide-only-this-spec-names";

const A_CREATORS_GUIDE = "/poe-2/profile/a-creator-only-this-spec-names/builds/a-guide-only-this-spec-names";

const A_GUIDE_WITH_A_SLASH = `${A_GUIDE}/`;

const NOT_A_GUIDE = "/poe-2/tier-list";

const A_GUIDES_SUBPAGE = `${A_GUIDE}/an-extra-segment`;

const goTo = (path: string): void => {
  window.history.pushState(null, "", path);
};

const hrefOf = (search: unknown): string => `${SEARCH_PATH}?q=${encodeURIComponent(JSON.stringify(search))}`;

const A_RARES_LINK = hrefOf({ query: A_RARES_QUERY });

const AN_OTHER_RARES_LINK = hrefOf({ query: AN_OTHER_RARES_QUERY });

const A_UNIQUES_LINK = hrefOf({ query: A_UNIQUES_QUERY });

const AN_OTHER_UNIQUES_LINK = hrefOf({ query: AN_OTHER_UNIQUES_QUERY });

const AN_UNREADABLE_LINK = `${SEARCH_PATH}?q=%7Bnot-json`;

const tileOf = (href: string): HTMLElement => {
  const tile = document.createElement("div");

  tile.innerHTML = `<img src="item.png" alt=""><div><a href="${href}">trade</a></div>`;

  return tile;
};

const bareOf = (href: string): HTMLElement => {
  const bare = document.createElement("div");

  bare.innerHTML = `<div><a href="${href}">trade</a></div>`;

  return bare;
};

const sharedTileOf = (...hrefs: string[]): HTMLElement => {
  const shared = document.createElement("div");

  shared.innerHTML = `<img src="item.png" alt="">${hrefs.map((href) => `<div><a href="${href}">trade</a></div>`).join("")}`;

  return shared;
};

const popupOf = (...tiles: HTMLElement[]): HTMLElement => {
  const popup = document.createElement("div");

  popup.setAttribute("data-tippy-root", "");
  popup.append(...tiles);

  return popup;
};

let reading: ItemReading;

const readOn = (...elements: HTMLElement[]): ItemsFound => {
  document.body.append(...elements);

  return reading.itemsIn(window, THE_SITE);
};

describe("mobalyticsItemReading", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    reading = mobalyticsItemReading(anointOfSpy);
    anointOfSpy.mockResolvedValue(null);
    address.addressIs(THE_ADDRESS);
    address.itemFinderAddressWithAnAnointForSpy.mockReturnValue(THE_ADDRESS_WITH_AN_ANOINT);
    address.pathOfBuildingCodeFragmentForSpy.mockReturnValue(THE_FRAGMENT);
    codeInSpy.mockReturnValue(null);
    document.body.replaceChildren();
    goTo(A_GUIDE);
  });

  afterEach(() => {
    goTo(THE_START);
  });

  describe("what it hands the badge about the page", () => {
    it("names the guides' addresses as the pages it reads, and a guide with no trade link as its suspicion", () => {
      expect(reading.itemPages).toBe(A_GUIDES_ADDRESS);
      expect(reading.noItemSuspicion).toBe(BADGE_SUSPICIONS.noTradeLinkSeen);
    });
  });

  describe("itemsIn", () => {
    describe("which links give an item", () => {
      it("gives the tile, the link and the tab order, for a link with a query", () => {
        const tile = tileOf(A_RARES_LINK);

        const found = readOn(tile);

        expect(found).toEqual({
          seen: ONCE,
          items: [{ tile, key: A_RARES_LINK, address: expect.any(Function), inTabOrder: true, readAheadOfAPress: expect.any(Function), askForItsBuild: null }],
          suspicions: [],
          itemsExpected: true,
        });
        expect(found.items[NEVER]?.tile).toBe(tile);
      });

      it.each([
        ["on the trade site's newer address, pathofexile2.com, as mobalytics writes it", A_PACKED_LINK],
        ["on the trade site's older address", A_PACKED_LINK_ON_THE_OLDER_ADDRESS],
      ])("gives the tile, the link and the tab order, for a link that packs its query into its path %s", (_case, href) => {
        const tile = tileOf(href);

        expect(readOn(tile)).toEqual({ seen: ONCE, items: [{ tile, key: href, address: expect.any(Function), inTabOrder: true, readAheadOfAPress: expect.any(Function), askForItsBuild: null }], suspicions: [], itemsExpected: true });
      });

      it("gives each item its own tile and its own link", () => {
        const first = tileOf(A_RARES_LINK);
        const second = tileOf(AN_OTHER_RARES_LINK);

        const found = readOn(first, second);

        expect(found.items.map((item) => item.key)).toEqual([A_RARES_LINK, AN_OTHER_RARES_LINK]);
        expect(found.items[NEVER]?.tile).toBe(first);
        expect(found.items[ONCE]?.tile).toBe(second);
      });

      it.each([
        ["a name", A_UNIQUES_LINK],
        ["the rarity unique", AN_OTHER_UNIQUES_LINK],
      ])("gives a unique's link, which names %s, an item, as it gives the rare beside it", (_case, href) => {
        const aUnique = tileOf(href);
        const aRare = tileOf(A_RARES_LINK);

        const found = readOn(aUnique, aRare);

        expect(found.items.map((item) => item.key)).toEqual([href, A_RARES_LINK]);
        expect(found.items[NEVER]?.tile).toBe(aUnique);
        expect(found.items[ONCE]?.tile).toBe(aRare);
      });

      it("leaves a link to another page alone, and does not count it", () => {
        const other = tileOf(`https://example.test/trade2/search/poe2/Standard?q=${encodeURIComponent(JSON.stringify({ query: {} }))}`);
        const aRare = tileOf(A_RARES_LINK);

        const found = readOn(other, aRare);

        expect(found.seen).toBe(ONCE);
        expect(found.items.map((item) => item.key)).toEqual([A_RARES_LINK]);
        expect(found.suspicions).toEqual([]);
      });

      it("leaves out the popup a guide opens over an item, though it holds the item's image and its trade link, and reads the tile under it", () => {
        const aRare = tileOf(A_RARES_LINK);
        const popup = popupOf(tileOf(A_RARES_LINK));

        const found = readOn(aRare, popup);

        expect(found.seen).toBe(ONCE);
        expect(found.items).toHaveLength(ONCE);
        expect(found.items[NEVER]?.tile).toBe(aRare);
        expect(found.suspicions).toEqual([]);
      });

      it("takes as the tile the first ancestor that holds the item's image, not the wrapper above it or the box below", () => {
        const wrapper = document.createElement("section");
        const tile = tileOf(A_RARES_LINK);

        wrapper.append(tile);

        const found = readOn(wrapper);

        expect(found.items).toHaveLength(ONCE);
        expect(found.items[NEVER]?.tile).toBe(tile);
        expect(found.items[NEVER]?.tile).not.toBe(wrapper);
        expect(found.items[NEVER]?.tile).not.toBe(tile.querySelector("div"));
      });

      it("writes no address until it is asked for one", () => {
        readOn(tileOf(A_RARES_LINK));

        expect(address.itemFinderAddressForSpy).not.toHaveBeenCalled();
        expect(codeInSpy).not.toHaveBeenCalled();
      });

      it("opens no item's card while it looks for the items", () => {
        readOn(tileOf(A_RARES_LINK));

        expect(anointOfSpy).not.toHaveBeenCalled();
      });
    });

    describe("a link with no tile of its own", () => {
      it("gives no item and raises noTile, when the page holds no picture above the link", () => {
        const found = readOn(bareOf(A_RARES_LINK));

        expect(found).toEqual({ seen: ONCE, items: [], suspicions: [BADGE_SUSPICIONS.noTile], itemsExpected: true });
        expect(address.itemFinderAddressForSpy).not.toHaveBeenCalled();
      });

      it("raises noTile for each link, when the nearest box holding a picture holds another trade link too", () => {
        const found = readOn(sharedTileOf(A_RARES_LINK, AN_OTHER_RARES_LINK));

        expect(found).toEqual({ seen: TWICE, items: [], suspicions: [BADGE_SUSPICIONS.noTile, BADGE_SUSPICIONS.noTile], itemsExpected: true });
      });

      it("raises noTile for the link whose nearest picture is shared, and gives the link with a picture of its own", () => {
        const section = document.createElement("section");
        const own = tileOf(A_RARES_LINK);
        const second = document.createElement("a");

        second.setAttribute("href", AN_OTHER_RARES_LINK);
        section.append(own, second);

        const found = readOn(section);

        expect(found.seen).toBe(TWICE);
        expect(found.items).toHaveLength(ONCE);
        expect(found.items[NEVER]?.tile).toBe(own);
        expect(found.suspicions).toEqual([BADGE_SUSPICIONS.noTile]);
      });

      it("raises nothing for a normal tile, with one picture and one link", () => {
        expect(readOn(tileOf(A_RARES_LINK)).suspicions).toEqual([]);
      });

      it("raises nothing for a link in the popup a guide opens over an item, which is no tile of the guide's", () => {
        const found = readOn(tileOf(A_RARES_LINK), popupOf(tileOf(AN_OTHER_RARES_LINK)));

        expect(found.suspicions).toEqual([]);
      });

      it("raises noTile for a unique's link with no tile, as for any other link", () => {
        expect(readOn(bareOf(A_UNIQUES_LINK)).suspicions).toEqual([BADGE_SUSPICIONS.noTile]);
      });

      it("raises noTile, and not unreadableTradeLink, for a link with no tile whose q cannot be read", () => {
        expect(readOn(bareOf(AN_UNREADABLE_LINK)).suspicions).toEqual([BADGE_SUSPICIONS.noTile]);
      });

      it("raises noTile for a search-id link with no tile, though a link with no q raises nothing else", () => {
        expect(readOn(bareOf(A_SEARCH_ID)).suspicions).toEqual([BADGE_SUSPICIONS.noTile]);
      });
    });

    describe("a link whose q cannot be read", () => {
      it.each([
        ["a q that is no JSON", AN_UNREADABLE_LINK],
        ["a q that is JSON with no query", hrefOf({ other: A_RARES_QUERY })],
        ["a q that is JSON and no object", hrefOf("a bare string")],
        ["a q that is JSON and an array", hrefOf([A_RARES_QUERY])],
        ["a q that is null", hrefOf(null)],
      ])("gives no item and raises unreadableTradeLink, for %s", (_case, href) => {
        const found = readOn(tileOf(href));

        expect(found).toEqual({ seen: ONCE, items: [], suspicions: [BADGE_SUSPICIONS.unreadableTradeLink], itemsExpected: true });
      });

      it.each([
        ["a search id that is no packed query", A_SEARCH_ID],
        ["an address that is no URL", "https://www.pathofexile.com/trade2/search/%"],
      ])("gives no item and raises nothing, for a link with %s and so no q", (_case, href) => {
        const found = readOn(tileOf(href));

        expect(found).toEqual({ seen: ONCE, items: [], suspicions: [], itemsExpected: true });
      });
    });

    describe("on either address a guide has", () => {
      const FORMS = [
        ["a guide's own address", A_GUIDE],
        ["a creator's guide's address", A_CREATORS_GUIDE],
        ["a guide's address with a trailing slash", A_GUIDE_WITH_A_SLASH],
      ] as const;

      it.each(FORMS)("raises noTile on %s", (_form, path) => {
        goTo(path);

        const found = readOn(sharedTileOf(A_RARES_LINK, AN_OTHER_RARES_LINK));

        expect(found.suspicions).toEqual([BADGE_SUSPICIONS.noTile, BADGE_SUSPICIONS.noTile]);
      });

      it.each(FORMS)("raises unreadableTradeLink on %s", (_form, path) => {
        goTo(path);

        const found = readOn(tileOf(AN_UNREADABLE_LINK));

        expect(found.suspicions).toEqual([BADGE_SUSPICIONS.unreadableTradeLink]);
      });
    });

    describe("on an address that is not a guide's", () => {
      const ADDRESSES = [
        ["a page that is no guide", NOT_A_GUIDE],
        ["a guide's address with an extra path segment", A_GUIDES_SUBPAGE],
      ] as const;

      it.each(ADDRESSES)("raises nothing for a link with no tile, on %s, while its neighbour's tile still gives an item", (_address, path) => {
        const shared = sharedTileOf(A_UNIQUES_LINK, AN_OTHER_RARES_LINK);
        const aRare = tileOf(A_RARES_LINK);

        goTo(path);

        const found = readOn(shared, aRare);

        expect(found.seen).toBe(THREE_LINKS);
        expect(found.items).toHaveLength(ONCE);
        expect(found.items[NEVER]?.tile).toBe(aRare);
        expect(found.suspicions).toEqual([]);
      });

      it.each(ADDRESSES)("raises nothing for a link whose q cannot be read, on %s, while its neighbour's tile still gives an item", (_address, path) => {
        const unreadable = tileOf(AN_UNREADABLE_LINK);
        const aRare = tileOf(A_RARES_LINK);

        goTo(path);

        const found = readOn(unreadable, aRare);

        expect(found.seen).toBe(TWICE);
        expect(found.items).toHaveLength(ONCE);
        expect(found.items[NEVER]?.tile).toBe(aRare);
        expect(found.suspicions).toEqual([]);
      });
    });

    describe("how many trade links it saw", () => {
      it("counts the page's guide trade links, those that give an item and those that give none alike", () => {
        const found = readOn(tileOf(A_RARES_LINK), tileOf(A_UNIQUES_LINK), tileOf(A_SEARCH_ID));

        expect(found.seen).toBe(THREE_LINKS);
        expect(found.items).toHaveLength(TWICE);
      });

      it("leaves the links in a popup out of the count", () => {
        const found = readOn(tileOf(AN_OTHER_RARES_LINK), popupOf(tileOf(A_RARES_LINK)));

        expect(found.seen).toBe(ONCE);
      });

      it("counts none for a page with no guide trade link", () => {
        expect(readOn(document.createElement("p"))).toEqual({ seen: NEVER, items: [], suspicions: [], itemsExpected: true });
      });

      it("counts again at each reading", () => {
        const first = readOn(tileOf(A_RARES_LINK));
        const second = readOn(tileOf(AN_OTHER_RARES_LINK), tileOf(A_UNIQUES_LINK));

        expect([first.seen, second.seen]).toEqual([ONCE, THREE_LINKS]);
      });
    });

    describe("the address an item opens", () => {
      it("is the address the shared module writes for the site and the guide's own link", () => {
        const found = readOn(tileOf(A_RARES_LINK));

        const opened = found.items[NEVER]?.address();

        expect(opened).toBe(THE_ADDRESS);
        expect(address.itemFinderAddressForSpy).toHaveBeenCalledExactlyOnceWith(THE_SITE, A_RARES_LINK);
      });

      it("is the address for the link of its own item, for each item", () => {
        address.itemFinderAddressForSpy.mockImplementation((_site, link) => `an address of ${link}`);

        const found = readOn(tileOf(A_RARES_LINK), tileOf(AN_OTHER_RARES_LINK));

        expect(found.items.map((item) => item.address())).toEqual([`an address of ${A_RARES_LINK}`, `an address of ${AN_OTHER_RARES_LINK}`]);
      });
    });

    describe("the item's anoint, read ahead of a press", () => {
      const readAheadOf = async ({ items }: ItemsFound): Promise<void> => {
        await items[NEVER]?.readAheadOfAPress?.();
      };

      it("is read off the item's own tile, and carried by the address beside the guide's link from then on", async () => {
        const tile = tileOf(A_RARES_LINK);
        const found = readOn(tile);

        anointOfSpy.mockResolvedValue(AN_ANOINT);
        await readAheadOf(found);

        expect(anointOfSpy).toHaveBeenCalledExactlyOnceWith(tile, window);
        expect(found.items[NEVER]?.address()).toBe(THE_ADDRESS_WITH_AN_ANOINT);
        expect(address.itemFinderAddressWithAnAnointForSpy).toHaveBeenCalledExactlyOnceWith(THE_SITE, A_RARES_LINK, AN_ANOINT);
      });

      it("stands before the guide's code, which stays in the fragment", async () => {
        const found = readOn(tileOf(A_RARES_LINK));

        anointOfSpy.mockResolvedValue(AN_ANOINT);
        codeInSpy.mockReturnValue(A_CODE);
        await readAheadOf(found);

        expect(found.items[NEVER]?.address()).toBe(`${THE_ADDRESS_WITH_AN_ANOINT}${THE_FRAGMENT}`);
      });

      it("is kept for the same tile and link when the page is read again", async () => {
        const tile = tileOf(A_RARES_LINK);

        anointOfSpy.mockResolvedValue(AN_ANOINT);
        await readAheadOf(readOn(tile));

        expect(readOn(tile).items[NEVER]?.address()).toBe(THE_ADDRESS_WITH_AN_ANOINT);
      });

      it("is not carried by the other item's address", async () => {
        const found = readOn(tileOf(A_RARES_LINK), tileOf(AN_OTHER_RARES_LINK));

        anointOfSpy.mockResolvedValue(AN_ANOINT);
        await readAheadOf(found);

        expect(found.items[ONCE]?.address()).toBe(THE_ADDRESS);
      });

      it("is dropped once the tile holds another link, as when a guide shows its other weapon set in the same place", async () => {
        const tile = tileOf(A_RARES_LINK);

        anointOfSpy.mockResolvedValue(AN_ANOINT);
        await readAheadOf(readOn(tile));
        tile.querySelector("a")?.setAttribute("href", AN_OTHER_RARES_LINK);

        expect(readOn(tile).items[NEVER]?.address()).toBe(THE_ADDRESS);
      });

      it("is dropped when the next reading finds none, as when a guide's other variant has the same link and no anoint", async () => {
        const found = readOn(tileOf(A_RARES_LINK));

        anointOfSpy.mockResolvedValueOnce(AN_ANOINT);
        await readAheadOf(found);
        await readAheadOf(found);

        expect(found.items[NEVER]?.address()).toBe(THE_ADDRESS);
      });
    });

    describe("the guide's Path of Building code", () => {
      it("adds the fragment the shared module writes for the code the page shows, after the address", () => {
        codeInSpy.mockReturnValue(A_CODE);

        const found = readOn(tileOf(A_RARES_LINK));

        expect(found.items[NEVER]?.address()).toBe(`${THE_ADDRESS}${THE_FRAGMENT}`);
        expect(codeInSpy).toHaveBeenCalledExactlyOnceWith(document);
        expect(address.pathOfBuildingCodeFragmentForSpy).toHaveBeenCalledExactlyOnceWith(A_CODE);
      });

      it("opens the address alone on a guide that shows no code", () => {
        const found = readOn(tileOf(A_RARES_LINK));

        expect(found.items[NEVER]?.address()).toBe(THE_ADDRESS);
        expect(address.pathOfBuildingCodeFragmentForSpy).not.toHaveBeenCalled();
      });

      it("reads the code again each time the address is asked for, so one that appears later is taken", () => {
        const found = readOn(tileOf(A_RARES_LINK));

        const before = found.items[NEVER]?.address();

        codeInSpy.mockReturnValue(A_CODE);

        const after = found.items[NEVER]?.address();

        expect(before).toBe(THE_ADDRESS);
        expect(after).toBe(`${THE_ADDRESS}${THE_FRAGMENT}`);
      });

      it("drops the code once the page shows none, as on a guide reached from one that had one", () => {
        codeInSpy.mockReturnValue(A_CODE);

        const found = readOn(tileOf(A_RARES_LINK));

        const before = found.items[NEVER]?.address();

        codeInSpy.mockReturnValue(null);

        const after = found.items[NEVER]?.address();

        expect(before).toBe(`${THE_ADDRESS}${THE_FRAGMENT}`);
        expect(after).toBe(THE_ADDRESS);
      });

      it("takes the code the page shows now, when another guide's replaced the first", () => {
        codeInSpy.mockReturnValue(A_CODE);

        const found = readOn(tileOf(A_RARES_LINK));

        found.items[NEVER]?.address();
        codeInSpy.mockReturnValue(ANOTHER_GUIDES_CODE);
        found.items[NEVER]?.address();

        expect(address.pathOfBuildingCodeFragmentForSpy.mock.calls).toEqual([[A_CODE], [ANOTHER_GUIDES_CODE]]);
      });
    });
  });
});
