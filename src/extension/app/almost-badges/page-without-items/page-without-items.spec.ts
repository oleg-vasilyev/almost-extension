import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { suspectAPageWithoutItems } from "./page-without-items.ts";


const NEVER = 0;

const ONCE = 1;

const TWICE = 2;

const NO_ITEMS = 0;

const ONE_ITEM = 1;

const MANY_ITEMS = 17;

const ITEM_PAGES = /^\/a-section-only-this-spec-names\/[^/]+\/?$/u;

const AN_ITEM_PAGE = "/a-section-only-this-spec-names/a-page-only-this-spec-names";

const AN_OTHER_ITEM_PAGE = "/a-section-only-this-spec-names/an-other-page-only-this-spec-names";

const NOT_AN_ITEM_PAGE = "/a-section-only-this-spec-names";

const THE_START = "/";

const ITEM_PAGES_ADDRESSES = [
  ["an item page's address", AN_ITEM_PAGE],
  ["an item page's address with a trailing slash", `${AN_ITEM_PAGE}/`],
  ["an other item page's address", AN_OTHER_ITEM_PAGE],
  ["an other item page's address with a trailing slash", `${AN_OTHER_ITEM_PAGE}/`],
] as const;

const OTHER_ADDRESSES = [
  ["the section's own page", NOT_AN_ITEM_PAGE],
  ["the section's own page with a trailing slash", `${NOT_AN_ITEM_PAGE}/`],
  ["a path under an item page", `${AN_ITEM_PAGE}/an-other-part`],
  ["an item page's slug under another prefix", `/other${AN_ITEM_PAGE}`],
  ["another page", "/another-page-only-this-spec-names"],
  ["the home page", THE_START],
] as const;

const suspectSpy = vi.fn<() => void>();

const visits: ReturnType<typeof suspectAPageWithoutItems>[] = [];

const goTo = (address: string): void => {
  window.history.pushState({}, "", address);
};

interface Visit {
  readonly scanned: (seen: number) => void;
  readonly scannedExpectingNoItem: () => void;
  readonly stop: () => void;
}

const visitAt = (address: string, itemPages = ITEM_PAGES): Visit => {
  goTo(address);

  const started = suspectAPageWithoutItems(window, itemPages, () => {
    suspectSpy();
  });

  visits.push(started);

  return {
    scanned: (seen) => {
      started.scanned({ seen, itemsExpected: true });
    },
    scannedExpectingNoItem: () => {
      started.scanned({ seen: NO_ITEMS, itemsExpected: false });
    },
    stop: () => {
      started.stop();
    },
  };
};

const leaveThePage = (): void => {
  window.dispatchEvent(new Event("pagehide"));
};

describe("suspectAPageWithoutItems", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    goTo(THE_START);
  });

  afterEach(() => {
    for (const started of visits.splice(NEVER)) {
      started.stop();
    }
  });

  describe("an item page left with no item seen", () => {
    it.each(ITEM_PAGES_ADDRESSES)("suspects %s when the page goes away after scans that found none", (_case, address) => {
      const started = visitAt(address);

      started.scanned(NO_ITEMS);
      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects nothing before a scan said that the page should show an item", () => {
      visitAt(AN_ITEM_PAGE);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("waits for the page to go away: scans that found none suspect nothing yet", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);

      expect(suspectSpy).not.toHaveBeenCalled();

      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects once: a second pagehide calls nothing more", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      leaveThePage();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("does not judge a visit again when a scan then sees the address changed", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      leaveThePage();
      goTo(NOT_AN_ITEM_PAGE);
      started.scanned(NO_ITEMS);

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });
  });

  it.each([400, 403, 503])("suspects nothing on an item page answered with %i, and judges the page it moves on to", (responseStatus) => {
    const loads = vi.spyOn(window.performance, "getEntriesByType").mockReturnValueOnce([Object.assign(new PerformanceMark("a load"), { responseStatus })]);

    const started = visitAt(AN_ITEM_PAGE);

    goTo(AN_OTHER_ITEM_PAGE);
    started.scanned(NO_ITEMS);

    expect(loads).toHaveBeenCalledWith("navigation");
    expect(suspectSpy).not.toHaveBeenCalled();

    leaveThePage();

    expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
  });

  describe("an item page where an item was seen", () => {
    it.each([
      ["one item", ONE_ITEM],
      ["many items", MANY_ITEMS],
    ])("suspects nothing after a scan that found %s", (_case, found) => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(found);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("suspects nothing when one scan among scans that found none found an item", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      started.scanned(ONE_ITEM);
      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("suspects nothing for a first scan that found an item either", () => {
      const started = visitAt(AN_OTHER_ITEM_PAGE);

      started.scanned(MANY_ITEMS);
      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });
  });

  describe("an item page that may draw no item yet", () => {
    it("suspects nothing when no scan expected an item", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scannedExpectingNoItem();
      started.scannedExpectingNoItem();
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("suspects when an earlier scan expected an item and found none, though the last expects none", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      started.scannedExpectingNoItem();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects when a later scan expects an item and finds none", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scannedExpectingNoItem();
      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("does not carry what one address expected over to the address it moves on to", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      goTo(AN_OTHER_ITEM_PAGE);
      started.scannedExpectingNoItem();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });
  });

  describe("a page that is not an item page", () => {
    it.each(OTHER_ADDRESSES)("suspects nothing at %s", (_case, address) => {
      const started = visitAt(address);

      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });
  });

  describe("the pattern of item pages it was handed", () => {
    const THE_OTHER_PATTERN = /^\/an-other-section-only-this-spec-names$/u;

    it("judges an address by the pattern it was handed: one address is an item page under one and none under another", () => {
      const underItsPattern = visitAt(AN_ITEM_PAGE);

      underItsPattern.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);

      underItsPattern.stop();
      suspectSpy.mockClear();

      const underAnother = visitAt(AN_ITEM_PAGE, THE_OTHER_PATTERN);

      underAnother.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("suspects an address only the other pattern knows", () => {
      const started = visitAt("/an-other-section-only-this-spec-names", THE_OTHER_PATTERN);

      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("judges the page it moves on to by the same pattern", () => {
      const started = visitAt(AN_ITEM_PAGE, THE_OTHER_PATTERN);

      started.scanned(NO_ITEMS);
      goTo("/an-other-section-only-this-spec-names");
      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });
  });

  describe("a page that moves on to another address", () => {
    it("judges the item page it leaves when a scan sees the address changed, and suspects it", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      goTo(NOT_AN_ITEM_PAGE);

      expect(suspectSpy).not.toHaveBeenCalled();

      started.scanned(NO_ITEMS);

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("judges an item page that showed an item as clean when it moves on", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(ONE_ITEM);
      goTo(NOT_AN_ITEM_PAGE);
      started.scanned(NO_ITEMS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("judges a page that is no item page as nothing when it moves on", () => {
      const started = visitAt(NOT_AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      goTo(AN_OTHER_ITEM_PAGE);
      started.scanned(ONE_ITEM);

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("starts the next visit fresh: it is judged by its own scans, not the old visit's items", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(MANY_ITEMS);
      goTo(AN_OTHER_ITEM_PAGE);
      started.scanned(NO_ITEMS);

      expect(suspectSpy).not.toHaveBeenCalled();

      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects the old item page at the scan and the new one at the page going away, each once", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      goTo(AN_OTHER_ITEM_PAGE);
      started.scanned(NO_ITEMS);

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);

      leaveThePage();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(TWICE);
    });

    it("counts an item the new visit's own scan found, though the old visit saw none", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      goTo(AN_OTHER_ITEM_PAGE);
      started.scanned(ONE_ITEM);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("does not judge a visit again at a scan on the same address", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      started.scanned(NO_ITEMS);
      started.scanned(NO_ITEMS);

      expect(suspectSpy).not.toHaveBeenCalled();
    });
  });

  describe("its stop", () => {
    it("leaves the page going away uncalled", () => {
      const started = visitAt(AN_ITEM_PAGE);

      started.scanned(NO_ITEMS);
      started.stop();
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("stops only its own visit: another one still hears the page go away", () => {
      const stopped = visitAt(AN_ITEM_PAGE);

      const heard = visitAt(AN_ITEM_PAGE);

      stopped.scanned(NO_ITEMS);
      heard.scanned(NO_ITEMS);
      stopped.stop();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });
  });
});
