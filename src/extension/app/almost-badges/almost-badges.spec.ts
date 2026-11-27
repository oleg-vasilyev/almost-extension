import { ItemFinderAddressStub } from "@almost/shared/item-finder-address/item-finder-address.stub.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { THE_BADGE_ART, THE_LETTER_A_ART } from "./models/badge-art.ts";
import { DISPLAY_FONT, THE_BADGE_STYLE } from "./models/badge-style.ts";
import { BADGE_SUSPICION_SOURCE, BADGE_SUSPICIONS } from "./models/badge-suspicions.ts";
import type { suspectAGuideWithoutTradeLinks } from "./guide-without-trade-links/guide-without-trade-links.ts";
import { ExtensionErrorReportsStub } from "../error-reports/error-reports.stub.ts";


const address = new ItemFinderAddressStub();

const reports = new ExtensionErrorReportsStub();

const visitsSpy = vi.fn<typeof suspectAGuideWithoutTradeLinks>();

const scannedSpy = vi.fn<(found: number) => void>();

const codeInSpy = vi.fn<(page: Document) => string | null>();

const visitsStopSpy = vi.fn<() => void>();

vi.mock("@almost/shared/item-finder-address/item-finder-address.ts", () => address.module);

vi.mock("./guide-without-trade-links/guide-without-trade-links.ts", () => ({
  suspectAGuideWithoutTradeLinks: (...args: readonly [Window, () => void]) => visitsSpy(...args),
}));

vi.mock("./path-of-building-code-reading/path-of-building-code-reading.ts", () => ({
  pathOfBuildingCodeIn: (...args: readonly [Document]) => codeInSpy(...args),
}));

const { badgeTheGuideItems } = await import("./almost-badges.ts");


const NEVER = 0;

const ONCE = 1;

const TWICE = 2;

const THE_SITE = "https://a-site-only-this-spec-names.test";

const THE_COPY = {
  name: "A name no badge shows",
  description: "A description no badge shows",
  openInAlmost: "Words only this spec's copy table holds",
  badgeTooltip: "A tooltip only this spec's badge shows",
  badgeWordAfterItsA: "the rest of a word only this spec's badge shows",
};

const THE_FONT = "data:font/woff2;base64,a-font-only-this-spec-hands-over";

const THE_ADDRESS = "https://a-site-only-this-spec-names.test/?trade=an-address-the-stub-gives";

const THE_OTHER_ADDRESS = "https://a-site-only-this-spec-names.test/?trade=the-other-address-the-stub-gives";

const TRADE_LINK = 'a[href^="https://www.pathofexile.com/trade2/search/"]';

const A_RARES_QUERY = { type: "A Base Only The Rare Has" };

const AN_OTHER_RARES_QUERY = { type: "A Base Only The Other Rare Has" };

const A_UNIQUES_QUERY = { name: "A Name Only The Unique Has" };

const AN_OTHER_UNIQUES_QUERY = { type: "A Base Only The Other Unique Has", filters: { type_filters: { filters: { rarity: { option: "unique" } } } } };

const A_SEARCH_ID = "https://www.pathofexile.com/trade2/search/poe2/Standard/Ab12Cd34";

const BADGES = ".almost-guide-badge";

const ROOMY = "almost-guide-badge-roomy";

const THE_STYLE = "#almost-guide-badge-style";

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

const tileOf = (href: string, style = ""): HTMLElement => {
  const tile = document.createElement("div");

  tile.innerHTML = `<img src="item.png" alt=""><div><a href="${href}">trade</a></div>`;
  tile.setAttribute("style", style);

  return tile;
};

const frames: FrameRequestCallback[] = [];

const requestFrameSpy = vi.spyOn(window, "requestAnimationFrame");

const cancelFrameSpy = vi.spyOn(window, "cancelAnimationFrame");

const runTheFrames = (): void => {
  for (const frame of frames.splice(NEVER)) {
    frame(NEVER);
  }
};

const letTheObserverReport = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
};

const stops: (() => void)[] = [];

const startOn = (...tiles: HTMLElement[]): (() => void) => {
  document.body.append(...tiles);

  const stop = badgeTheGuideItems(document, { site: THE_SITE, copy: THE_COPY, fontAddress: THE_FONT, reports });

  stops.push(stop);

  return stop;
};

describe("badgeTheGuideItems", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    address.addressIs(THE_ADDRESS);
    address.pathOfBuildingCodeFragmentForSpy.mockImplementation((code) => `#the fragment of ${code}`);
    codeInSpy.mockReturnValue(null);
    visitsSpy.mockReturnValue({ scanned: scannedSpy, stop: visitsStopSpy });
    frames.length = NEVER;
    requestFrameSpy.mockImplementation((callback) => frames.push(callback));
    document.body.replaceChildren();
    document.head.replaceChildren();
  });

  afterEach(() => {
    for (const stop of stops.splice(NEVER)) {
      stop();
    }

    goTo(THE_START);
  });

  describe("what a badge is", () => {
    it("puts one badge in the item's tile, as the tile's last child, at the first scan", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const badges = tile.querySelectorAll(BADGES);

      expect(badges).toHaveLength(ONCE);
      expect(badges[NEVER]?.parentElement).toBe(tile);
      expect(tile.lastElementChild).toBe(badges[NEVER]);
    });

    it("opens the address the shared module writes for the site and the guide's own link, in a new tab", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const badge = tile.querySelector(BADGES);

      expect(address.itemFinderAddressForSpy).toHaveBeenCalled();
      expect(new Set(address.itemFinderAddressForSpy.mock.calls.map((call) => JSON.stringify(call)))).toEqual(new Set([JSON.stringify([THE_SITE, A_RARES_LINK])]));
      expect(badge?.tagName).toBe("A");
      expect(badge?.getAttribute("href")).toBe(THE_ADDRESS);
      expect(badge?.getAttribute("target")).toBe("_blank");
      expect(badge?.getAttribute("rel")).toBe("noopener");
    });

    it("says what it opens to a screen reader, in the words it was handed, and to nobody else, since its word already shows", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const badge = tile.querySelector(BADGES);

      expect(badge?.hasAttribute("title")).toBe(false);
      expect(badge?.getAttribute("aria-label")).toBe(THE_COPY.openInAlmost);
    });

    it("draws the badge's art as an image of its own, with no text for a screen reader to read twice", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const art = tile.querySelector(`${BADGES} .almost-guide-badge-icon`);

      expect(art?.tagName).toBe("IMG");
      expect(art?.getAttribute("alt")).toBe("");
      expect(art?.getAttribute("src")).toBe(`data:image/svg+xml,${encodeURIComponent(THE_BADGE_ART)}`);
    });

    it("draws the A alone as an image of its own too, for the grown badge, with no text for a screen reader", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const letter = tile.querySelector(`${BADGES} .almost-guide-badge-letter`);

      expect(letter?.tagName).toBe("IMG");
      expect(letter?.getAttribute("alt")).toBe("");
      expect(letter?.getAttribute("src")).toBe(`data:image/svg+xml,${encodeURIComponent(THE_LETTER_A_ART)}`);
    });

    it("holds the rest of the word after its A, and the tooltip last in the pill it centres over, neither read to a screen reader twice", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const badge = tile.querySelector(BADGES);
      const pill = tile.querySelector(`${BADGES} .almost-guide-badge-pill`);
      const word = pill?.querySelector(".almost-guide-badge-word");
      const tooltip = pill?.querySelector(":scope > .almost-guide-badge-tooltip");

      expect([...(badge?.children ?? [])].map((part) => part.className)).toEqual(["almost-guide-badge-pill"]);
      expect([...(pill?.children ?? [])].map((part) => part.className)).toEqual([
        "almost-guide-badge-icon",
        "almost-guide-badge-letter",
        "almost-guide-badge-word",
        "almost-guide-badge-tooltip",
      ]);
      expect(word?.textContent).toBe(THE_COPY.badgeWordAfterItsA);
      expect(word?.getAttribute("aria-hidden")).toBe("true");
      expect(tooltip?.textContent).toBe(THE_COPY.badgeTooltip);
      expect(tooltip?.getAttribute("aria-hidden")).toBe("true");
    });

    it("puts the badge in the tile that holds the item's image, not in a wrapper above it or the overlay below", () => {
      const wrapper = document.createElement("section");
      const tile = tileOf(A_RARES_LINK);

      wrapper.append(tile);
      startOn(wrapper);

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(wrapper.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(tile.querySelector("div")?.querySelector(BADGES)).toBeNull();
    });

    it("gives every item its own badge, each opening its own link", () => {
      address.itemFinderAddressForSpy.mockImplementation((_site, link) => `address of ${link}`);

      const first = tileOf(A_RARES_LINK);
      const second = tileOf(AN_OTHER_RARES_LINK);

      startOn(first, second);

      expect(first.querySelector(BADGES)?.getAttribute("href")).toBe(`address of ${A_RARES_LINK}`);
      expect(second.querySelector(BADGES)?.getAttribute("href")).toBe(`address of ${AN_OTHER_RARES_LINK}`);
    });
  });

  describe("which items get one", () => {
    it.each([
      ["a name", A_UNIQUES_LINK],
      ["the rarity unique", AN_OTHER_UNIQUES_LINK],
    ])("gives one to a unique's link, which names %s, as to the rare beside it", (_case, href) => {
      const aUnique = tileOf(href);
      const aRare = tileOf(A_RARES_LINK);

      startOn(aUnique, aRare);

      expect(aUnique.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(aRare.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(new Set(address.itemFinderAddressForSpy.mock.calls.map((call) => JSON.stringify(call)))).toEqual(
        new Set([JSON.stringify([THE_SITE, href]), JSON.stringify([THE_SITE, A_RARES_LINK])]),
      );
    });

    it.each([
      ["a search id", A_SEARCH_ID],
      ["a q that is no JSON", `${SEARCH_PATH}?q=%7Bnot-json`],
      ["a q that is JSON with no query", hrefOf({ other: A_RARES_QUERY })],
      ["a q that is JSON and no object", hrefOf("a bare string")],
      ["a q that is null", hrefOf(null)],
      ["an address that is no URL", "https://www.pathofexile.com/trade2/search/%"],
    ])("gives none to a link with %s, and one to the rare beside it", (_case, href) => {
      const without = tileOf(href);
      const aRare = tileOf(A_RARES_LINK);

      startOn(without, aRare);

      expect(without.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(aRare.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("leaves a link to another page alone", () => {
      const other = tileOf(`https://example.test/trade2/search/poe2/Standard?q=${encodeURIComponent(JSON.stringify({ query: {} }))}`);
      const aRare = tileOf(A_RARES_LINK);

      startOn(other, aRare);

      expect(other.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(aRare.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("gives none to the popup a guide opens over an item, though it holds the item's image and its trade link, and one to the tile under it", () => {
      const popup = document.createElement("div");
      const aRare = tileOf(A_RARES_LINK);

      popup.setAttribute("data-tippy-root", "");
      popup.append(tileOf(A_RARES_LINK));
      startOn(aRare, popup);

      expect(popup.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(aRare.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("gives none where no ancestor holds an image, and writes no style for it", () => {
      const bare = document.createElement("div");

      bare.innerHTML = `<div><a href="${A_RARES_LINK}">trade</a></div>`;
      startOn(bare);

      expect(bare.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(address.itemFinderAddressForSpy).not.toHaveBeenCalled();
      expect(document.head.querySelector(THE_STYLE)).toBeNull();
    });
  });

  describe("what it suspects", () => {
    const noTile = { source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.noTile };

    const unreadableTradeLink = { source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.unreadableTradeLink };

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

    beforeEach(() => {
      goTo(A_GUIDE);
    });

    describe("a link with no tile of its own", () => {
      it("gets no badge and raises noTile, when the nearest box holding a picture holds another trade link too", () => {
        const shared = document.createElement("div");

        shared.innerHTML = `<img src="item.png" alt=""><div><a href="${A_RARES_LINK}">trade</a></div><div><a href="${AN_OTHER_RARES_LINK}">trade</a></div>`;
        startOn(shared);

        expect(shared.querySelectorAll(BADGES)).toHaveLength(NEVER);
        expect(reports.suspectSpy.mock.calls).toEqual([[noTile], [noTile]]);
      });

      it("raises it for the link whose nearest picture is shared, and badges the link with a picture of its own", () => {
        const section = document.createElement("section");
        const own = tileOf(A_RARES_LINK);
        const second = document.createElement("a");

        second.setAttribute("href", AN_OTHER_RARES_LINK);
        section.append(own, second);
        startOn(section);

        expect(own.querySelectorAll(BADGES)).toHaveLength(ONCE);
        expect(section.querySelectorAll(BADGES)).toHaveLength(ONCE);
        expect(reports.suspectSpy.mock.calls).toEqual([[noTile]]);
      });

      it("gets no badge and raises noTile, when the page holds no picture at all", () => {
        const bare = bareOf(A_RARES_LINK);

        startOn(bare);

        expect(bare.querySelectorAll(BADGES)).toHaveLength(NEVER);
        expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith(noTile);
      });

      it("raises nothing for a normal tile, with one picture and one link", () => {
        const tile = tileOf(A_RARES_LINK);

        startOn(tile);

        expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
        expect(reports.suspectSpy).not.toHaveBeenCalled();
        expect(reports.erredSpy).not.toHaveBeenCalled();
      });

      it("raises nothing for a link in the popup a guide opens over an item, which is no tile of the guide's", () => {
        const popup = document.createElement("div");
        const aRare = tileOf(A_RARES_LINK);

        popup.setAttribute("data-tippy-root", "");
        popup.append(tileOf(AN_OTHER_RARES_LINK));
        startOn(aRare, popup);

        expect(reports.suspectSpy).not.toHaveBeenCalled();
      });

      it("raises noTile for a unique's link with no tile, as for any other link", () => {
        startOn(bareOf(A_UNIQUES_LINK));

        expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith(noTile);
      });

      it("raises noTile, and not unreadableTradeLink, for a link with no tile whose q cannot be read", () => {
        startOn(bareOf(`${SEARCH_PATH}?q=%7Bnot-json`));

        expect(reports.suspectSpy.mock.calls).toEqual([[noTile]]);
      });

      it("raises noTile for a search-id link with no tile, though a link with no q raises nothing else", () => {
        startOn(bareOf(A_SEARCH_ID));

        expect(reports.suspectSpy.mock.calls).toEqual([[noTile]]);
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
        startOn(sharedTileOf(A_RARES_LINK, AN_OTHER_RARES_LINK));

        expect(reports.suspectSpy.mock.calls).toEqual([[noTile], [noTile]]);
      });

      it.each(FORMS)("raises unreadableTradeLink on %s", (_form, path) => {
        goTo(path);
        startOn(tileOf(`${SEARCH_PATH}?q=%7Bnot-json`));

        expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith(unreadableTradeLink);
      });
    });

    describe("on an address that is not a guide's", () => {
      const ADDRESSES = [
        ["a page that is no guide", NOT_A_GUIDE],
        ["a guide's address with an extra path segment", A_GUIDES_SUBPAGE],
      ] as const;

      const TWO_LINKS = 2;

      const THREE_LINKS = 3;

      it.each(ADDRESSES)("gets no badge and raises nothing for a link with no tile, on %s, while its neighbour's tile still gets one", (_address, path) => {
        const shared = sharedTileOf(A_UNIQUES_LINK, AN_OTHER_RARES_LINK);
        const aRare = tileOf(A_RARES_LINK);

        goTo(path);
        startOn(shared, aRare);

        expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(THREE_LINKS);
        expect(aRare.querySelectorAll(BADGES)).toHaveLength(ONCE);
        expect(shared.querySelectorAll(BADGES)).toHaveLength(NEVER);
        expect(reports.suspectSpy).not.toHaveBeenCalled();
      });

      it.each(ADDRESSES)("gets no badge and raises nothing for a link whose q cannot be read, on %s, while its neighbour's tile still gets one", (_address, path) => {
        const unreadable = tileOf(`${SEARCH_PATH}?q=%7Bnot-json`);
        const aRare = tileOf(A_RARES_LINK);

        goTo(path);
        startOn(unreadable, aRare);

        expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(TWO_LINKS);
        expect(aRare.querySelectorAll(BADGES)).toHaveLength(ONCE);
        expect(unreadable.querySelectorAll(BADGES)).toHaveLength(NEVER);
        expect(reports.suspectSpy).not.toHaveBeenCalled();
      });
    });

    describe("a link whose q cannot be read", () => {
      it.each([
        ["a q that is no JSON", `${SEARCH_PATH}?q=%7Bnot-json`],
        ["a q that is JSON with no query", hrefOf({ other: A_RARES_QUERY })],
        ["a q that is JSON and no object", hrefOf("a bare string")],
        ["a q that is null", hrefOf(null)],
      ])("gets no badge and raises unreadableTradeLink, for %s", (_case, href) => {
        const without = tileOf(href);

        startOn(without);

        expect(without.querySelectorAll(BADGES)).toHaveLength(NEVER);
        expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith(unreadableTradeLink);
      });

      it.each([
        ["a search id", A_SEARCH_ID],
        ["an address that is no URL", "https://www.pathofexile.com/trade2/search/%"],
      ])("gets no badge and raises nothing, for a link with %s and so no q", (_case, href) => {
        const without = tileOf(href);

        startOn(without);

        expect(without.querySelectorAll(BADGES)).toHaveLength(NEVER);
        expect(reports.suspectSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe("what each scan hands the guide's visits", () => {
    const THREE_LINKS = 3;

    const FIRST_CALL = 0;

    const THE_SUSPECT_ARGUMENT = 1;

    const AN_ERROR = new Error("An error only this spec's address throws");

    it("hands the visits the window it watches, and a callback", () => {
      startOn(tileOf(A_RARES_LINK));

      expect(visitsSpy).toHaveBeenCalledExactlyOnceWith(window, expect.any(Function));
    });

    it("hands scanned the count of the page's guide trade links, those with a badge and those with none alike", () => {
      const aRare = tileOf(A_RARES_LINK);
      const aUnique = tileOf(A_UNIQUES_LINK);
      const aSearchId = tileOf(A_SEARCH_ID);

      startOn(aRare, aUnique, aSearchId);

      expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(THREE_LINKS);
    });

    it("leaves the links in a popup out of the count", () => {
      const popup = document.createElement("div");

      popup.setAttribute("data-tippy-root", "");
      popup.append(tileOf(A_RARES_LINK));
      startOn(tileOf(AN_OTHER_RARES_LINK), popup);

      expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(ONCE);
    });

    it("hands it none for a page with no guide trade link", () => {
      startOn(document.createElement("p"));

      expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(NEVER);
    });

    it("hands it the count again at each scan", async () => {
      startOn(tileOf(A_RARES_LINK));
      document.body.append(tileOf(AN_OTHER_RARES_LINK), tileOf(A_UNIQUES_LINK));
      await letTheObserverReport();
      runTheFrames();

      expect(scannedSpy.mock.calls).toEqual([[ONCE], [THREE_LINKS]]);
    });

    it("hands it the full count before any badge is drawn, so a throw while drawing the first cannot lose it", () => {
      address.itemFinderAddressForSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });
      startOn(tileOf(A_RARES_LINK), tileOf(AN_OTHER_RARES_LINK), tileOf(A_UNIQUES_LINK));

      expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(THREE_LINKS);
    });

    it("raises noTradeLinkSeen from the callback it hands the visits", () => {
      startOn(tileOf(A_RARES_LINK));

      const suspect = visitsSpy.mock.calls[FIRST_CALL]?.[THE_SUSPECT_ARGUMENT];

      expect(suspect).toBeTypeOf("function");
      expect(reports.suspectSpy).not.toHaveBeenCalled();

      suspect?.();

      expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith({
        source: BADGE_SUSPICION_SOURCE,
        reason: BADGE_SUSPICIONS.noTradeLinkSeen,
      });
    });

    it("hands an error a scan throws to the reports, and scans again at the next change", async () => {
      const tile = tileOf(A_RARES_LINK);

      address.itemFinderAddressForSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });
      startOn(tile);

      expect(reports.erredSpy).toHaveBeenCalledExactlyOnceWith(AN_ERROR);
      expect(tile.querySelectorAll(BADGES)).toHaveLength(NEVER);

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();

      expect(scannedSpy).toHaveBeenCalledTimes(TWICE);
      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(reports.erredSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("hands an error a scan throws to the reports off a guide's address too", () => {
      address.itemFinderAddressForSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });
      goTo(NOT_A_GUIDE);
      startOn(tileOf(A_RARES_LINK));

      expect(reports.erredSpy).toHaveBeenCalledExactlyOnceWith(AN_ERROR);
    });

    it("hands the reports an error from the visits' own scan too, and still watches", async () => {
      scannedSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });

      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      expect(reports.erredSpy).toHaveBeenCalledExactlyOnceWith(AN_ERROR);

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });
  });

  describe("the guide's Path of Building code", () => {
    const A_CODE = "a code only this spec's guide shows";

    const ANOTHER_GUIDES_CODE = "a code only this spec's other guide shows";

    it("adds the fragment the shared module writes for the code the page shows, after the address", () => {
      const tile = tileOf(A_RARES_LINK);

      codeInSpy.mockReturnValue(A_CODE);
      startOn(tile);

      expect(codeInSpy).toHaveBeenCalledWith(document);
      expect(address.pathOfBuildingCodeFragmentForSpy).toHaveBeenCalledWith(A_CODE);
      expect(tile.querySelector(BADGES)?.getAttribute("href")).toBe(`${THE_ADDRESS}#the fragment of ${A_CODE}`);
    });

    it("opens the address alone on a guide that shows no code", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      expect(address.pathOfBuildingCodeFragmentForSpy).not.toHaveBeenCalled();
      expect(tile.querySelector(BADGES)?.getAttribute("href")).toBe(THE_ADDRESS);
    });

    it("writes the code into a badge drawn before the code's field, at the next scan", async () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);
      codeInSpy.mockReturnValue(A_CODE);
      document.body.append(document.createElement("input"));
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelector(BADGES)?.getAttribute("href")).toBe(`${THE_ADDRESS}#the fragment of ${A_CODE}`);
    });

    it("drops the code at the next scan once the page shows none, as on a guide reached from one that had one", async () => {
      const tile = tileOf(A_RARES_LINK);

      codeInSpy.mockReturnValue(A_CODE);
      startOn(tile);
      codeInSpy.mockReturnValue(null);
      document.body.append(document.createElement("div"));
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelector(BADGES)?.getAttribute("href")).toBe(THE_ADDRESS);
    });

    it.each(["pointerdown", "focus"])("takes the code the page shows now at a %s, before the press opens the address", (event) => {
      const tile = tileOf(A_RARES_LINK);

      codeInSpy.mockReturnValue(A_CODE);
      startOn(tile);
      codeInSpy.mockReturnValue(ANOTHER_GUIDES_CODE);

      const badge = tile.querySelector(BADGES);

      badge?.dispatchEvent(new Event(event));

      expect(badge?.getAttribute("href")).toBe(`${THE_ADDRESS}#the fragment of ${ANOTHER_GUIDES_CODE}`);
    });

    it("scans again when a field's value attribute changes, as the code's field may change in place", async () => {
      const field = document.createElement("input");

      startOn(tileOf(A_RARES_LINK), field);
      field.setAttribute("value", A_CODE);
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
    });
  });

  describe("watching the page", () => {
    it("badges a tile added after the start, in the next animation frame and not before", async () => {
      const first = tileOf(A_RARES_LINK);
      const late = tileOf(AN_OTHER_RARES_LINK);

      startOn(first);
      document.body.append(late);
      await letTheObserverReport();

      expect(late.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(frames).toHaveLength(ONCE);

      runTheFrames();

      expect(late.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(first.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("asks for one frame however many changes arrive before it", async () => {
      startOn(tileOf(A_RARES_LINK));
      document.body.append(tileOf(AN_OTHER_RARES_LINK));
      await letTheObserverReport();
      document.body.append(document.createElement("p"));
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
      expect(requestFrameSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("asks for another frame once the first has run", async () => {
      startOn(tileOf(A_RARES_LINK));
      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();
      document.body.append(document.createElement("p"));
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
      expect(requestFrameSpy).toHaveBeenCalledTimes(TWICE);
    });

    it("puts a badge back when the page's own render dropped it", async () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);
      tile.querySelector(BADGES)?.remove();
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("adds no second badge to a tile it scans again", async () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const first = tile.querySelector(BADGES);

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();
      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(tile.querySelector(BADGES)).toBe(first);
    });

    it("swaps the badge for the other weapon set's when the guide puts another link in the same tile", async () => {
      const tile = tileOf(A_RARES_LINK);
      const others = tileOf(AN_OTHER_RARES_LINK).querySelector("a");

      startOn(tile);
      address.addressIs(THE_OTHER_ADDRESS);
      tile.querySelector(TRADE_LINK)?.replaceWith(others ?? "");
      await letTheObserverReport();
      runTheFrames();

      expect(address.itemFinderAddressForSpy).toHaveBeenLastCalledWith(THE_SITE, AN_OTHER_RARES_LINK);
      expect([...tile.querySelectorAll(BADGES)].map((badge) => badge.getAttribute("href"))).toEqual([THE_OTHER_ADDRESS]);
    });

    it("swaps the badge when the guide rewrites the link it already had", async () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);
      address.addressIs(THE_OTHER_ADDRESS);
      tile.querySelector(TRADE_LINK)?.setAttribute("href", AN_OTHER_RARES_LINK);
      await letTheObserverReport();
      runTheFrames();

      expect(address.itemFinderAddressForSpy).toHaveBeenLastCalledWith(THE_SITE, AN_OTHER_RARES_LINK);
      expect([...tile.querySelectorAll(BADGES)].map((badge) => badge.getAttribute("href"))).toEqual([THE_OTHER_ADDRESS]);
    });

    it("takes the badge out of a tile whose link went, as the other weapon set's item may have none", async () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);
      tile.querySelector(TRADE_LINK)?.remove();
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(NEVER);
    });

    it("watches a change deep under the page's body", async () => {
      const shelf = document.createElement("div");
      const late = tileOf(A_RARES_LINK);

      startOn(shelf);
      shelf.append(late);
      await letTheObserverReport();
      runTheFrames();

      expect(late.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });
  });

  describe("its stop", () => {
    it("stops watching: a change after it asks for no frame", async () => {
      const stop = startOn(tileOf(A_RARES_LINK));

      stop();
      document.body.append(tileOf(AN_OTHER_RARES_LINK));
      await letTheObserverReport();

      expect(requestFrameSpy).not.toHaveBeenCalled();
    });

    it("gives back the frame it was waiting for", async () => {
      const aFrame = 7;

      requestFrameSpy.mockReturnValue(aFrame);

      const stop = startOn(tileOf(A_RARES_LINK));

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      stop();

      expect(cancelFrameSpy).toHaveBeenCalledExactlyOnceWith(aFrame);
    });

    it("stops the guide's visits too, and not before", () => {
      const stop = startOn(tileOf(A_RARES_LINK));

      expect(visitsStopSpy).not.toHaveBeenCalled();

      stop();

      expect(visitsStopSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("gives back no frame when none was waiting", () => {
      const stop = startOn(tileOf(A_RARES_LINK));

      stop();

      expect(cancelFrameSpy).not.toHaveBeenCalled();
    });
  });

  describe("the tile's positioning", () => {
    it("makes a static tile relative, so the badge sits in its corner", () => {
      const tile = tileOf(A_RARES_LINK, "position: static");

      startOn(tile);

      expect(tile.style.position).toBe("relative");
    });

    it.each(["relative", "absolute", "fixed", "sticky"])("leaves a %s tile as it is", (position) => {
      const tile = tileOf(A_RARES_LINK, `position: ${position}`);

      startOn(tile);

      expect(tile.style.position).toBe(position);
      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });
  });

  describe("the style", () => {
    it("writes the badge's rules into the head, once, however many badges there are", () => {
      startOn(tileOf(A_RARES_LINK), tileOf(AN_OTHER_RARES_LINK));

      const styles = document.head.querySelectorAll(THE_STYLE);

      expect(document.querySelectorAll(BADGES)).toHaveLength(TWICE);
      expect(styles).toHaveLength(ONCE);
      expect(styles[NEVER]?.tagName).toBe("STYLE");
    });

    it("writes none for a page that has no badge", () => {
      startOn(document.createElement("p"));

      expect(document.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(document.head.querySelector(THE_STYLE)).toBeNull();
    });

    it("opens with the display font, read from the address it was handed, then writes the badge's rules word for word", () => {
      startOn(tileOf(A_RARES_LINK));

      expect(document.head.querySelector(THE_STYLE)?.textContent).toBe(
        `@font-face{font-family:"${DISPLAY_FONT}";font-style:normal;font-weight:700;font-display:swap;src:url(${THE_FONT}) format("woff2")}` +
          THE_BADGE_STYLE,
      );
    });
  });

  describe("growing where there is room", () => {
    const PILLS_INSIDE_SHUT = 22;

    const PILLS_INSIDE_OPEN = 80;

    const PILLS_EDGES = 4;

    const THE_WORDS_OWN_WIDTH = 63;

    const GROWN_BADGE = 90;

    interface SizedBadge {
      readonly badge: HTMLElement;
      readonly pill: Element;
    }

    const widthOf = (element: Element, measure: "clientWidth" | "offsetWidth", pixels: number): void => {
      Object.defineProperty(element, measure, { value: pixels, configurable: true });
    };

    const sizeThePill = (pill: Element, inside: number): void => {
      widthOf(pill, "clientWidth", inside);
      widthOf(pill, "offsetWidth", inside + PILLS_EDGES);
    };

    const sizeTheBadgeIn = (tile: HTMLElement, tileWidth: number): SizedBadge => {
      const badge = tile.querySelector<HTMLElement>(BADGES);
      const pill = tile.querySelector(`${BADGES} .almost-guide-badge-pill`);
      const text = tile.querySelector(`${BADGES} .almost-guide-badge-text`);

      if (badge === null || pill === null || text === null) {
        throw new Error("The tile holds no badge to size");
      }

      widthOf(tile, "clientWidth", tileWidth);
      sizeThePill(pill, PILLS_INSIDE_SHUT);
      widthOf(text, "offsetWidth", THE_WORDS_OWN_WIDTH);

      return { badge, pill };
    };

    const openTheWord = ({ pill }: SizedBadge): void => {
      sizeThePill(pill, PILLS_INSIDE_OPEN);
    };

    it.each([
      ["wider than the grown badge", GROWN_BADGE + ONCE, true],
      ["exactly as wide as the grown badge, padding counted", GROWN_BADGE, true],
      ["narrower than the grown badge", GROWN_BADGE - ONCE, false],
    ])("calls a tile %s roomy, or not, once the pointer enters it", (_case, tileWidth, roomy) => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const { badge } = sizeTheBadgeIn(tile, tileWidth);

      expect(badge.classList.contains(ROOMY)).toBe(false);

      tile.dispatchEvent(new Event("pointerenter"));

      expect(badge.classList.contains(ROOMY)).toBe(roomy);
    });

    it.each([
      ["the pointer enters the badge itself", (badge: HTMLElement) => badge.dispatchEvent(new Event("pointerenter"))],
      ["the badge takes the keyboard's focus", (badge: HTMLElement) => badge.focus()],
    ])("measures when %s, the tile never entered", (_case, reach) => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const { badge } = sizeTheBadgeIn(tile, GROWN_BADGE);

      reach(badge);

      expect(badge.classList.contains(ROOMY)).toBe(true);
    });

    it("measures the grown badge the same while its word is already open", () => {
      const tile = tileOf(A_RARES_LINK);

      startOn(tile);

      const sized = sizeTheBadgeIn(tile, GROWN_BADGE);

      openTheWord(sized);
      tile.dispatchEvent(new Event("pointerenter"));

      expect(sized.badge.classList.contains(ROOMY)).toBe(true);

      widthOf(tile, "clientWidth", GROWN_BADGE - ONCE);
      tile.dispatchEvent(new Event("pointerenter"));

      expect(sized.badge.classList.contains(ROOMY)).toBe(false);
    });
  });

  describe("a page with no window", () => {
    it("refuses where it starts, since nothing could be watched", () => {
      const detached = document.implementation.createHTMLDocument("detached");

      expect(() => badgeTheGuideItems(detached, { site: THE_SITE, copy: THE_COPY, fontAddress: THE_FONT, reports })).toThrow(
        "A page with no window cannot be watched for guide items",
      );
    });
  });
});
