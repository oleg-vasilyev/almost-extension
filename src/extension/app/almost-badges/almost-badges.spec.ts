import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ExtensionErrorReportsStub } from "../error-reports/error-reports.stub.ts";
import { THE_BADGE_ART, THE_LETTER_A_ART } from "../models/badge-art.ts";
import type { BadgePresses, BadgePressNeeds, badgePressesOn } from "./badge-press/badge-press.ts";
import type { badgeStyleOf } from "./badge-style/badge-style.ts";
import { BADGE_CORNERS, type BadgeLook, TOOLTIP_ALIGNMENTS } from "./models/badge-look.ts";
import { DISPLAY_FONT } from "./models/badge-parts.ts";
import { BADGE_SUSPICION_SOURCE, BADGE_SUSPICIONS } from "./models/badge-suspicions.ts";
import type { FoundItem, ItemReading, ItemsFound } from "./models/item-reading.ts";
import type { PageVisits, suspectAPageWithoutItems } from "./page-without-items/page-without-items.ts";


const reports = new ExtensionErrorReportsStub();

const visitsSpy = vi.fn<typeof suspectAPageWithoutItems>();

const scannedSpy = vi.fn<PageVisits["scanned"]>();

const visitsStopSpy = vi.fn<() => void>();

const badgePressesSpy = vi.fn<typeof badgePressesOn>();

const watchSpy = vi.fn<BadgePresses["watch"]>();

const badgeStyleSpy = vi.fn<typeof badgeStyleOf>();

const itemsInSpy = vi.fn<ItemReading["itemsIn"]>();

const addressSpy = vi.fn<() => string>();

vi.mock("./page-without-items/page-without-items.ts", () => ({
  suspectAPageWithoutItems: (...args: Parameters<typeof suspectAPageWithoutItems>) => visitsSpy(...args),
}));

vi.mock("./badge-press/badge-press.ts", () => ({
  badgePressesOn: (...args: Parameters<typeof badgePressesOn>) => badgePressesSpy(...args),
}));

vi.mock("./badge-style/badge-style.ts", () => ({
  badgeStyleOf: (...args: Parameters<typeof badgeStyleOf>) => badgeStyleSpy(...args),
}));

const { badgeTheItems } = await import("./almost-badges.ts");


const NEVER = 0;

const ONCE = 1;

const TWICE = 2;

const THE_SITE = "https://a-site-only-this-spec-names.test";

const THE_COPY = {
  name: "A name no badge shows",
  description: "A description no badge shows",
  openInAlmost: "Words only this spec's copy table holds",
  badgeTooltip: "A tooltip only this spec's badge shows",
  badgeOpening: "Words only this spec's opening badge speaks",
  badgeOpeningTooltip: "Words only this spec's opening badge shows",
  badgeNoBuild: "Words only this spec's badge without a build speaks",
  badgeNoBuildTooltip: "Words only this spec's badge without a build shows",
  badgeWordAfterItsA: "the rest of a word only this spec's badge shows",
};

const THE_FONT = "data:font/woff2;base64,a-font-only-this-spec-hands-over";

const THE_LOOK: BadgeLook = {
  corner: BADGE_CORNERS.bottomRight,
  tooltip: {
    alignment: TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge,
    ground: "a ground only this spec's look has",
    ink: "an ink only this spec's look has",
    border: "a border only this spec's look has",
    radius: "a radius only this spec's look has",
    font: "a font only this spec's look has",
    padding: "a padding only this spec's look has",
  },
};

const THE_RULES = ".a-rule-only-this-spec-writes{color:red}";

const THE_ADDRESS = "https://a-site-only-this-spec-names.test/?trade=an-address-the-item-gives";

const THE_OTHER_ADDRESS = "https://a-site-only-this-spec-names.test/?trade=the-other-address-the-item-gives";

const A_KEY = "a key only this spec's item has";

const AN_OTHER_KEY = "a key only this spec's other item has";

const THE_ITEM_PAGES = /^\/a-page-only-this-spec-names$/u;

const THE_NO_ITEM_SUSPICION = BADGE_SUSPICIONS.noTradeLinkSeen;

const THE_READING: ItemReading = { itemsIn: itemsInSpy, itemPages: THE_ITEM_PAGES, noItemSuspicion: THE_NO_ITEM_SUSPICION };

const BADGES = ".almost-guide-badge";

const ROOMY = "almost-guide-badge-roomy";

const THE_STYLE = "#almost-guide-badge-style";

const AN_ERROR = new Error("An error only this spec's reading throws");

const tileOf = (style = "", parent: HTMLElement = document.body): HTMLElement => {
  const tile = document.createElement("div");

  tile.innerHTML = '<img src="item.png" alt=""><div>an item</div>';
  tile.setAttribute("style", style);
  parent.append(tile);

  return tile;
};

const itemOf = (tile: HTMLElement, key = A_KEY, address: () => string = addressSpy, inTabOrder = true): FoundItem => ({
  tile,
  key,
  address,
  inTabOrder,
  readAheadOfAPress: null,
  askForItsBuild: null,
});

const itemToReadAhead = (tile: HTMLElement, readAheadOfAPress: FoundItem["readAheadOfAPress"], key = A_KEY): FoundItem => ({ ...itemOf(tile, key), readAheadOfAPress });

const itemToAsk = (tile: HTMLElement, askForItsBuild: FoundItem["askForItsBuild"], key = A_KEY): FoundItem => ({ ...itemOf(tile, key), askForItsBuild });

const foundOf = (items: readonly FoundItem[], rest: Partial<Omit<ItemsFound, "items">> = {}): ItemsFound => ({
  seen: items.length,
  itemsExpected: true,
  suspicions: [],
  ...rest,
  items,
});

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

const startWith = (found: ItemsFound): (() => void) => {
  itemsInSpy.mockReturnValue(found);

  const stop = badgeTheItems(document, { site: THE_SITE, copy: THE_COPY, fontAddress: THE_FONT, look: THE_LOOK, reports }, THE_READING);

  stops.push(stop);

  return stop;
};

const startOn = (...tiles: HTMLElement[]): (() => void) => startWith(foundOf(tiles.map((tile) => itemOf(tile))));

const scanAgain = async (found: ItemsFound): Promise<void> => {
  itemsInSpy.mockReturnValue(found);
  document.body.append(document.createElement("p"));
  await letTheObserverReport();
  runTheFrames();
};

describe("badgeTheItems", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    addressSpy.mockReturnValue(THE_ADDRESS);
    itemsInSpy.mockReturnValue(foundOf([]));
    visitsSpy.mockReturnValue({ scanned: scannedSpy, stop: visitsStopSpy });
    badgeStyleSpy.mockReturnValue(THE_RULES);
    badgePressesSpy.mockReturnValue({ watch: watchSpy });
    frames.length = NEVER;
    requestFrameSpy.mockImplementation((callback) => frames.push(callback));
    document.body.replaceChildren();
    document.head.replaceChildren();
  });

  afterEach(() => {
    for (const stop of stops.splice(NEVER)) {
      stop();
    }
  });

  describe("a badge's presses", () => {
    const theNeedsHanded = (): BadgePressNeeds => {
      const [needs = null] = badgePressesSpy.mock.calls[NEVER] ?? [];

      if (needs === null) {
        throw new Error("The badges handed the presses nothing.");
      }

      return needs;
    };

    it("are watched on each badge once, with the page and the words it was handed", async () => {
      const tile = tileOf();

      startOn(tile);
      await scanAgain(foundOf([itemOf(tile)]));

      expect(theNeedsHanded().page).toBe(document);
      expect(theNeedsHanded().copy).toBe(THE_COPY);
      expect(watchSpy).toHaveBeenCalledExactlyOnceWith(tile.querySelector(BADGES));
    });

    const badgeIn = (tile: HTMLElement): HTMLAnchorElement => {
      const badge = tile.querySelector<HTMLAnchorElement>(BADGES);

      if (badge === null) {
        throw new Error("The tile has no badge.");
      }

      return badge;
    };

    const anAsk = async (): Promise<boolean> => Promise.resolve(true);

    const anOtherAsk = async (): Promise<boolean> => Promise.resolve(false);

    it("are told what to ask for each badge's own item", () => {
      const tile = tileOf();
      const otherTile = tileOf();
      const givenTile = tileOf();

      startWith(foundOf([itemToAsk(tile, anAsk), itemToAsk(otherTile, anOtherAsk, AN_OTHER_KEY), itemOf(givenTile, "a given item's key")]));

      expect(theNeedsHanded().askForTheBuildOf(badgeIn(tile))).toBe(anAsk);
      expect(theNeedsHanded().askForTheBuildOf(badgeIn(otherTile))).toBe(anOtherAsk);
      expect(theNeedsHanded().askForTheBuildOf(badgeIn(givenTile))).toBeNull();
    });

    it("are told there is nothing to ask for a badge it drew for no item", () => {
      startOn(tileOf());

      expect(theNeedsHanded().askForTheBuildOf(document.createElement("a"))).toBeNull();
    });

    it("are told what the latest scan gives to ask for a badge already drawn", async () => {
      const tile = tileOf();

      startWith(foundOf([itemToAsk(tile, anAsk)]));

      const badge = badgeIn(tile);

      await scanAgain(foundOf([itemToAsk(tile, anOtherAsk)]));

      expect(theNeedsHanded().askForTheBuildOf(badge)).toBe(anOtherAsk);

      await scanAgain(foundOf([itemOf(tile)]));

      expect(badgeIn(tile)).toBe(badge);
      expect(theNeedsHanded().askForTheBuildOf(badge)).toBeNull();
    });

    it("know what to ask for a badge by the time they watch it, to dress it rightly", () => {
      const tile = tileOf();
      const askedAtTheWatch: FoundItem["askForItsBuild"][] = [];

      watchSpy.mockImplementationOnce((badge) => {
        askedAtTheWatch.push(theNeedsHanded().askForTheBuildOf(badge));
      });
      startWith(foundOf([itemToAsk(tile, anAsk)]));

      expect(askedAtTheWatch).toEqual([anAsk]);
    });

    it("make every badge's address whole by scanning again, and the pressed one's too though the page has let it go", () => {
      const tile = tileOf();
      const otherTile = tileOf();

      startWith(foundOf([itemOf(tile), itemOf(otherTile, AN_OTHER_KEY)]));

      const pressed = tile.querySelector<HTMLAnchorElement>(BADGES);

      if (pressed === null) {
        throw new Error("The tile has no badge.");
      }

      tile.remove();
      addressSpy.mockReturnValue(THE_OTHER_ADDRESS);
      theNeedsHanded().makeTheAddressWhole(pressed);

      expect(otherTile.querySelector(BADGES)?.getAttribute("href")).toBe(THE_OTHER_ADDRESS);
      expect(pressed.getAttribute("href")).toBe(THE_OTHER_ADDRESS);
    });

    it("report a page that gave no build", () => {
      startOn(tileOf());
      theNeedsHanded().noBuildGiven();

      expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith({ source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.noCodeAnswered });
    });
  });

  describe("what is read ahead of a press", () => {
    const badgeIn = (tile: HTMLElement): Element => {
      const badge = tile.querySelector(BADGES);

      if (badge === null) {
        throw new Error("The tile has no badge.");
      }

      return badge;
    };

    const readSpy = vi.fn<() => Promise<void>>();

    beforeEach(() => {
      readSpy.mockReset();
      readSpy.mockResolvedValue();
    });

    it("is not read before the player comes to the badge", async () => {
      const tile = tileOf();

      startWith(foundOf([itemToReadAhead(tile, readSpy)]));
      await letTheObserverReport();

      expect(readSpy).not.toHaveBeenCalled();
    });

    it.each(["pointerenter", "focus"])("is read on a badge's %s, for that badge's item alone, and its address is asked for again once it is read", async (event) => {
      const reading = Promise.withResolvers<void>();
      const tile = tileOf();
      const otherReadSpy = vi.fn<() => Promise<void>>();

      readSpy.mockReturnValue(reading.promise);
      startWith(foundOf([itemToReadAhead(tile, readSpy), itemToReadAhead(tileOf(), otherReadSpy, AN_OTHER_KEY)]));
      badgeIn(tile).dispatchEvent(new Event(event));
      addressSpy.mockReturnValue(THE_OTHER_ADDRESS);
      await letTheObserverReport();

      expect(readSpy).toHaveBeenCalledOnce();
      expect(otherReadSpy).not.toHaveBeenCalled();
      expect(badgeIn(tile).getAttribute("href")).toBe(THE_ADDRESS);

      reading.resolve();
      await letTheObserverReport();

      expect(badgeIn(tile).getAttribute("href")).toBe(THE_OTHER_ADDRESS);
    });

    it("is read again each time the player comes, by what the latest scan gives", async () => {
      const tile = tileOf();
      const latestReadSpy = vi.fn<() => Promise<void>>().mockResolvedValue();

      startWith(foundOf([itemToReadAhead(tile, readSpy)]));
      badgeIn(tile).dispatchEvent(new Event("pointerenter"));
      badgeIn(tile).dispatchEvent(new Event("pointerenter"));
      await scanAgain(foundOf([itemToReadAhead(tile, latestReadSpy)]));
      badgeIn(tile).dispatchEvent(new Event("pointerenter"));

      expect(readSpy).toHaveBeenCalledTimes(TWICE);
      expect(latestReadSpy).toHaveBeenCalledOnce();
    });
  });

  describe("what a badge is", () => {
    it("puts one badge in the item's tile, as the tile's last child, at the first scan", () => {
      const tile = tileOf();

      startOn(tile);

      const badges = tile.querySelectorAll(BADGES);

      expect(badges).toHaveLength(ONCE);
      expect(badges[NEVER]?.parentElement).toBe(tile);
      expect(tile.lastElementChild).toBe(badges[NEVER]);
    });

    it("opens the address the item gives, in a new tab", () => {
      const tile = tileOf();

      startOn(tile);

      const badge = tile.querySelector(BADGES);

      expect(badge?.tagName).toBe("A");
      expect(badge?.getAttribute("href")).toBe(THE_ADDRESS);
      expect(badge?.getAttribute("target")).toBe("_blank");
      expect(badge?.getAttribute("rel")).toBe("noopener");
    });

    it("carries no title of its own, since its word already shows", () => {
      const tile = tileOf();

      startOn(tile);

      const badge = tile.querySelector(BADGES);

      expect(badge?.hasAttribute("title")).toBe(false);
    });

    it("draws the badge's art as an image of its own, with no text for a screen reader to read twice", () => {
      const tile = tileOf();

      startOn(tile);

      const art = tile.querySelector(`${BADGES} .almost-guide-badge-icon`);

      expect(art?.tagName).toBe("IMG");
      expect(art?.getAttribute("alt")).toBe("");
      expect(art?.getAttribute("src")).toBe(`data:image/svg+xml,${encodeURIComponent(THE_BADGE_ART)}`);
    });

    it("draws the A alone as an image of its own too, for the grown badge, with no text for a screen reader", () => {
      const tile = tileOf();

      startOn(tile);

      const letter = tile.querySelector(`${BADGES} .almost-guide-badge-letter`);

      expect(letter?.tagName).toBe("IMG");
      expect(letter?.getAttribute("alt")).toBe("");
      expect(letter?.getAttribute("src")).toBe(`data:image/svg+xml,${encodeURIComponent(THE_LETTER_A_ART)}`);
    });

    it("holds the rest of the word after its A, and the tooltip last in the pill it is placed over, neither read to a screen reader twice", () => {
      const tile = tileOf();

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
      expect(tooltip?.getAttribute("aria-hidden")).toBe("true");
    });

    it("puts the badge in the tile the item names, not in the wrapper above it or the overlay below", () => {
      const wrapper = document.createElement("section");

      document.body.append(wrapper);

      const tile = tileOf("", wrapper);

      startOn(tile);

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(wrapper.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(tile.querySelector("div")?.querySelector(BADGES)).toBeNull();
    });

    it("gives every item its own badge, each opening its own item's address", () => {
      const firstAddressSpy = vi.fn<() => string>().mockReturnValue(THE_ADDRESS);
      const secondAddressSpy = vi.fn<() => string>().mockReturnValue(THE_OTHER_ADDRESS);
      const first = tileOf();
      const second = tileOf();

      startWith(foundOf([itemOf(first, A_KEY, firstAddressSpy), itemOf(second, AN_OTHER_KEY, secondAddressSpy)]));

      expect(first.querySelector(BADGES)?.getAttribute("href")).toBe(THE_ADDRESS);
      expect(second.querySelector(BADGES)?.getAttribute("href")).toBe(THE_OTHER_ADDRESS);
    });

    it("leaves a found item that asks to be in the tab order as the browser makes it", () => {
      const tile = tileOf();

      startWith(foundOf([itemOf(tile, A_KEY, addressSpy, true)]));

      expect(tile.querySelector(BADGES)?.hasAttribute("tabindex")).toBe(false);
    });

    it("takes a found item that is not in the tab order out of it, so the keyboard walks the other items alone", () => {
      const walked = tileOf();
      const skipped = tileOf();

      startWith(foundOf([itemOf(walked, A_KEY, addressSpy, true), itemOf(skipped, AN_OTHER_KEY, addressSpy, false)]));

      expect(skipped.querySelector<HTMLElement>(BADGES)?.tabIndex).toBe(-ONCE);
      expect(skipped.querySelector(BADGES)?.getAttribute("tabindex")).toBe("-1");
      expect(walked.querySelector(BADGES)?.hasAttribute("tabindex")).toBe(false);
    });
  });

  describe("which items get one", () => {
    it("badges the items the reading found, and no tile it did not name", () => {
      const named = tileOf();
      const unnamed = tileOf();

      startOn(named);

      expect(named.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(unnamed.querySelectorAll(BADGES)).toHaveLength(NEVER);
    });

    it("writes no badge and no style for a page where the reading found no item", () => {
      const tile = tileOf();

      startWith(foundOf([]));

      expect(tile.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(document.head.querySelector(THE_STYLE)).toBeNull();
    });
  });

  describe("what it asks the reading", () => {
    it("hands the reading the window it watches and the site, at the first scan", () => {
      startOn(tileOf());

      expect(itemsInSpy).toHaveBeenCalledExactlyOnceWith(window, THE_SITE);
    });

    it("hands it the same two again at each scan", async () => {
      startOn(tileOf());
      await scanAgain(foundOf([]));
      await scanAgain(foundOf([]));

      expect(itemsInSpy.mock.calls).toEqual([
        [window, THE_SITE],
        [window, THE_SITE],
        [window, THE_SITE],
      ]);
    });
  });

  describe("what it suspects", () => {
    it("raises each suspicion the reading returned, under the badge's source, in the order it returned them", () => {
      startWith(foundOf([], { suspicions: [BADGE_SUSPICIONS.noTile, BADGE_SUSPICIONS.unreadableTradeLink] }));

      expect(reports.suspectSpy.mock.calls).toEqual([
        [{ source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.noTile }],
        [{ source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.unreadableTradeLink }],
      ]);
    });

    it("still badges the items it found beside the suspicions", () => {
      const tile = tileOf();

      startWith(foundOf([itemOf(tile)], { suspicions: [BADGE_SUSPICIONS.noTile] }));

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("raises nothing, and reports no error, for a page the reading finds no fault in", () => {
      startOn(tileOf());

      expect(reports.suspectSpy).not.toHaveBeenCalled();
      expect(reports.erredSpy).not.toHaveBeenCalled();
    });
  });

  describe("what each scan hands the page's visits", () => {
    const SEEN_FIRST = 7;

    const SEEN_LATER = 11;

    const FIRST_CALL = 0;

    const THE_SUSPECT_ARGUMENT = 2;

    it("hands the visits the window it watches, the reading's item pages and a callback", () => {
      startOn(tileOf());

      expect(visitsSpy).toHaveBeenCalledExactlyOnceWith(window, THE_ITEM_PAGES, expect.any(Function));
    });

    it("hands scanned what the reading found, with the count of items it saw, whatever the count of badges it drew", () => {
      const found = foundOf([itemOf(tileOf())], { seen: SEEN_FIRST, itemsExpected: false });

      startWith(found);

      expect(scannedSpy).toHaveBeenCalledOnce();
      expect(scannedSpy.mock.calls[FIRST_CALL]?.[0]).toBe(found);
    });

    it("hands it what each scan found", async () => {
      const first = foundOf([], { seen: SEEN_FIRST });
      const later = foundOf([], { seen: SEEN_LATER });

      startWith(first);
      await scanAgain(later);

      expect(scannedSpy.mock.calls).toEqual([[first], [later]]);
    });

    it("hands it what was found before any badge is drawn, so a throw while drawing the first cannot lose it", () => {
      const found = foundOf([itemOf(tileOf()), itemOf(tileOf(), AN_OTHER_KEY)], { seen: SEEN_FIRST });

      addressSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });
      startWith(found);

      expect(scannedSpy).toHaveBeenCalledExactlyOnceWith(found);
    });

    it("raises the reading's own suspicion for a page without items from the callback it hands the visits", () => {
      startOn(tileOf());

      const suspect = visitsSpy.mock.calls[FIRST_CALL]?.[THE_SUSPECT_ARGUMENT];

      expect(suspect).toBeTypeOf("function");
      expect(reports.suspectSpy).not.toHaveBeenCalled();

      suspect?.();

      expect(reports.suspectSpy).toHaveBeenCalledExactlyOnceWith({ source: BADGE_SUSPICION_SOURCE, reason: THE_NO_ITEM_SUSPICION });
    });

    it("hands an error a scan throws to the reports, and scans again at the next change", async () => {
      const tile = tileOf();

      addressSpy.mockImplementationOnce(() => {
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

    it("hands the reports an error the reading itself throws, and scans again at the next change", async () => {
      const tile = tileOf();

      itemsInSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });
      startOn(tile);

      expect(reports.erredSpy).toHaveBeenCalledExactlyOnceWith(AN_ERROR);

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("hands the reports an error the reading ahead of a press ends in, and leaves the badge as it was", async () => {
      const tile = tileOf();

      startWith(foundOf([itemToReadAhead(tile, () => Promise.reject(AN_ERROR))]));

      const badge = tile.querySelector(BADGES);
      const address = badge?.getAttribute("href");

      badge?.dispatchEvent(new Event("pointerenter"));
      await letTheObserverReport();

      expect(reports.erredSpy).toHaveBeenCalledExactlyOnceWith(AN_ERROR);
      expect(badge?.getAttribute("href")).toBe(address);
    });

    it("hands the reports an error from the visits' own scan too, and still watches", async () => {
      scannedSpy.mockImplementationOnce(() => {
        throw AN_ERROR;
      });

      const tile = tileOf();

      startOn(tile);

      expect(reports.erredSpy).toHaveBeenCalledExactlyOnceWith(AN_ERROR);

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });
  });

  describe("the address a badge opens", () => {
    it("asks the item for its address at each scan, and writes the new one into a badge it already drew", async () => {
      const tile = tileOf();

      startOn(tile);

      const badge = tile.querySelector(BADGES);

      addressSpy.mockReturnValue(THE_OTHER_ADDRESS);
      await scanAgain(foundOf([itemOf(tile)]));

      expect(tile.querySelector(BADGES)).toBe(badge);
      expect(badge?.getAttribute("href")).toBe(THE_OTHER_ADDRESS);
    });

    it("reads it from the item the latest scan found, when the same item comes back with an address of its own", async () => {
      const laterAddressSpy = vi.fn<() => string>().mockReturnValue(THE_OTHER_ADDRESS);
      const tile = tileOf();

      startOn(tile);

      const badge = tile.querySelector(BADGES);

      await scanAgain(foundOf([itemOf(tile, A_KEY, laterAddressSpy)]));

      expect(tile.querySelector(BADGES)).toBe(badge);
      expect(badge?.getAttribute("href")).toBe(THE_OTHER_ADDRESS);

      laterAddressSpy.mockReturnValue(THE_ADDRESS);
      addressSpy.mockReturnValue(`${THE_ADDRESS}-the-first-items-own`);
      badge?.dispatchEvent(new Event("pointerdown"));

      expect(badge?.getAttribute("href")).toBe(THE_ADDRESS);
    });

    it.each(["pointerdown", "focus"])("asks the item for its address again at a %s, before the press opens it", (event) => {
      const tile = tileOf();

      startOn(tile);
      addressSpy.mockReturnValue(THE_OTHER_ADDRESS);

      const badge = tile.querySelector(BADGES);

      expect(badge?.getAttribute("href")).toBe(THE_ADDRESS);

      badge?.dispatchEvent(new Event(event));

      expect(badge?.getAttribute("href")).toBe(THE_OTHER_ADDRESS);
    });

    it("scans again when a field's value attribute changes, as an address may depend on a field changing in place", async () => {
      const field = document.createElement("input");

      startOn(tileOf());
      document.body.append(field);
      await letTheObserverReport();
      runTheFrames();
      field.setAttribute("value", "a value only this spec writes");
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
    });

    it("scans again when a link's href attribute changes", async () => {
      const link = document.createElement("a");

      document.body.append(link);
      startOn(tileOf());
      await letTheObserverReport();
      runTheFrames();
      link.setAttribute("href", "https://a-site-only-this-spec-names.test/a-link");
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
    });
  });

  describe("watching the page", () => {
    it("badges a tile added after the start, in the next animation frame and not before", async () => {
      const first = tileOf();

      startOn(first);

      const late = tileOf();

      itemsInSpy.mockReturnValue(foundOf([itemOf(first), itemOf(late, AN_OTHER_KEY)]));
      await letTheObserverReport();

      expect(late.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(frames).toHaveLength(ONCE);

      runTheFrames();

      expect(late.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(first.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("asks for one frame however many changes arrive before it", async () => {
      startOn(tileOf());
      document.body.append(tileOf());
      await letTheObserverReport();
      document.body.append(document.createElement("p"));
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
      expect(requestFrameSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("asks for another frame once the first has run", async () => {
      startOn(tileOf());
      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      runTheFrames();
      document.body.append(document.createElement("p"));
      await letTheObserverReport();

      expect(frames).toHaveLength(ONCE);
      expect(requestFrameSpy).toHaveBeenCalledTimes(TWICE);
    });

    it("puts a badge back when the page's own render dropped it", async () => {
      const tile = tileOf();

      startOn(tile);
      tile.querySelector(BADGES)?.remove();
      await letTheObserverReport();
      runTheFrames();

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("adds no second badge to a tile it scans again", async () => {
      const tile = tileOf();

      startOn(tile);

      const first = tile.querySelector(BADGES);

      await scanAgain(foundOf([itemOf(tile)]));
      await scanAgain(foundOf([itemOf(tile)]));

      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
      expect(tile.querySelector(BADGES)).toBe(first);
    });

    it("swaps the badge for the new item's when the same tile comes to hold another item", async () => {
      const otherAddressSpy = vi.fn<() => string>().mockReturnValue(THE_OTHER_ADDRESS);
      const tile = tileOf();

      startOn(tile);

      const first = tile.querySelector(BADGES);

      await scanAgain(foundOf([itemOf(tile, AN_OTHER_KEY, otherAddressSpy)]));

      expect(tile.querySelector(BADGES)).not.toBe(first);
      expect([...tile.querySelectorAll(BADGES)].map((badge) => badge.getAttribute("href"))).toEqual([THE_OTHER_ADDRESS]);
    });

    it("takes the badge out of a tile whose item went", async () => {
      const tile = tileOf();

      startOn(tile);
      await scanAgain(foundOf([]));

      expect(tile.querySelectorAll(BADGES)).toHaveLength(NEVER);
    });

    it("takes the badge out of a tile that no longer holds the item, though another tile now does", async () => {
      const before = tileOf();
      const after = tileOf();

      startOn(before);
      await scanAgain(foundOf([itemOf(after)]));

      expect(before.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(after.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });

    it("takes out only the badge whose item went, and keeps the other", async () => {
      const kept = tileOf();
      const gone = tileOf();

      startWith(foundOf([itemOf(kept), itemOf(gone, AN_OTHER_KEY)]));

      const keptBadge = kept.querySelector(BADGES);

      await scanAgain(foundOf([itemOf(kept)]));

      expect(kept.querySelector(BADGES)).toBe(keptBadge);
      expect(gone.querySelectorAll(BADGES)).toHaveLength(NEVER);
    });

    it("takes out a badge it did not draw for any item, such as one left from an earlier run", async () => {
      const tile = tileOf();
      const leftover = document.createElement("a");

      leftover.className = "almost-guide-badge";
      tile.append(leftover);
      startWith(foundOf([]));
      await scanAgain(foundOf([]));

      expect(document.querySelectorAll(BADGES)).toHaveLength(NEVER);
    });

    it("watches a change deep under the page's body", async () => {
      const shelf = document.createElement("div");

      document.body.append(shelf);
      startWith(foundOf([]));

      const late = tileOf("", shelf);

      itemsInSpy.mockReturnValue(foundOf([itemOf(late)]));
      await letTheObserverReport();
      runTheFrames();

      expect(late.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });
  });

  describe("its stop", () => {
    it("stops watching: a change after it asks for no frame", async () => {
      const stop = startOn(tileOf());

      stop();
      document.body.append(tileOf());
      await letTheObserverReport();

      expect(requestFrameSpy).not.toHaveBeenCalled();
    });

    it("gives back the frame it was waiting for", async () => {
      const aFrame = 7;

      requestFrameSpy.mockReturnValue(aFrame);

      const stop = startOn(tileOf());

      document.body.append(document.createElement("p"));
      await letTheObserverReport();
      stop();

      expect(cancelFrameSpy).toHaveBeenCalledExactlyOnceWith(aFrame);
    });

    it("stops the page's visits too, and not before", () => {
      const stop = startOn(tileOf());

      expect(visitsStopSpy).not.toHaveBeenCalled();

      stop();

      expect(visitsStopSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("gives back no frame when none was waiting", () => {
      const stop = startOn(tileOf());

      stop();

      expect(cancelFrameSpy).not.toHaveBeenCalled();
    });
  });

  describe("the tile's positioning", () => {
    it("makes a static tile relative, so the badge sits in its corner", () => {
      const tile = tileOf("position: static");

      startOn(tile);

      expect(tile.style.position).toBe("relative");
    });

    it.each(["relative", "absolute", "fixed", "sticky"])("leaves a %s tile as it is", (position) => {
      const tile = tileOf(`position: ${position}`);

      startOn(tile);

      expect(tile.style.position).toBe(position);
      expect(tile.querySelectorAll(BADGES)).toHaveLength(ONCE);
    });
  });

  describe("the style", () => {
    it("writes the badge's rules into the head, once, however many badges there are", () => {
      startOn(tileOf(), tileOf());

      const styles = document.head.querySelectorAll(THE_STYLE);

      expect(document.querySelectorAll(BADGES)).toHaveLength(TWICE);
      expect(styles).toHaveLength(ONCE);
      expect(styles[NEVER]?.tagName).toBe("STYLE");
      expect(badgeStyleSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("writes none for a page that has no badge", () => {
      startWith(foundOf([]));

      expect(document.querySelectorAll(BADGES)).toHaveLength(NEVER);
      expect(document.head.querySelector(THE_STYLE)).toBeNull();
      expect(badgeStyleSpy).not.toHaveBeenCalled();
    });

    it("opens with the display font, read from the address it was handed, then writes the rules made for the look it was handed", () => {
      startOn(tileOf());

      expect(badgeStyleSpy).toHaveBeenCalledExactlyOnceWith(THE_LOOK);
      expect(document.head.querySelector(THE_STYLE)?.textContent).toBe(
        `@font-face{font-family:"${DISPLAY_FONT}";font-style:normal;font-weight:700;font-display:swap;src:url(${THE_FONT}) format("woff2")}${THE_RULES}`,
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
      const tile = tileOf();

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
      const tile = tileOf();

      startOn(tile);

      const { badge } = sizeTheBadgeIn(tile, GROWN_BADGE);

      reach(badge);

      expect(badge.classList.contains(ROOMY)).toBe(true);
    });

    it("measures the grown badge the same while its word is already open", () => {
      const tile = tileOf();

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

      expect(() => badgeTheItems(detached, { site: THE_SITE, copy: THE_COPY, fontAddress: THE_FONT, look: THE_LOOK, reports }, THE_READING)).toThrow(
        "A page with no window cannot be watched for items to badge",
      );
      expect(itemsInSpy).not.toHaveBeenCalled();
    });
  });
});
