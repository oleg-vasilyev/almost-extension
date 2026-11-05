import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type GuideVisits, suspectAGuideWithoutTradeLinks } from "./guide-without-trade-links.ts";


const NEVER = 0;

const ONCE = 1;

const TWICE = 2;

const NO_LINKS = 0;

const ONE_LINK = 1;

const MANY_LINKS = 17;

const A_GUIDE = "/poe-2/builds/a-guide-only-this-spec-names";

const AN_OTHER_GUIDE = "/poe-2/profile/a-creator-only-this-spec-names/builds/an-other-guide-only-this-spec-names";

const NOT_A_GUIDE = "/poe-2/tier-list";

const THE_START = "/";

const GUIDES_ADDRESSES = [
  ["a guide's address", A_GUIDE],
  ["a guide's address with a trailing slash", `${A_GUIDE}/`],
  ["a creator's guide's address", AN_OTHER_GUIDE],
  ["a creator's guide's address with a trailing slash", `${AN_OTHER_GUIDE}/`],
] as const;

const OTHER_ADDRESSES = [
  ["the list of guides", "/poe-2/builds"],
  ["the list of guides with a trailing slash", "/poe-2/builds/"],
  ["a path under a guide", "/poe-2/builds/a-guide/an-other-part"],
  ["the tier list", NOT_A_GUIDE],
  ["a creator's list of guides", "/poe-2/profile/a-creator/builds"],
  ["a creator's path under a guide", "/poe-2/profile/a-creator/builds/a-guide/an-other-part"],
  ["a guide's slug after the creator's name alone", "/poe-2/profile/builds/a-guide"],
  ["a guide's address under another prefix", "/other/poe-2/builds/a-guide"],
  ["the home page", THE_START],
] as const;

const suspectSpy = vi.fn<() => void>();

const visits: GuideVisits[] = [];

const goTo = (address: string): void => {
  window.history.pushState({}, "", address);
};

const visitAt = (address: string): GuideVisits => {
  goTo(address);

  const started = suspectAGuideWithoutTradeLinks(window, () => {
    suspectSpy();
  });

  visits.push(started);

  return started;
};

const leaveThePage = (): void => {
  window.dispatchEvent(new Event("pagehide"));
};

describe("suspectAGuideWithoutTradeLinks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    goTo(THE_START);
  });

  afterEach(() => {
    for (const started of visits.splice(NEVER)) {
      started.stop();
    }
  });

  describe("a guide left with no trade link seen", () => {
    it.each(GUIDES_ADDRESSES)("suspects %s when the page goes away after scans that found none", (_case, address) => {
      const started = visitAt(address);

      started.scanned(NO_LINKS);
      started.scanned(NO_LINKS);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects a guide the page goes away from before any scan", () => {
      visitAt(A_GUIDE);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("waits for the page to go away: scans that found none suspect nothing yet", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);

      expect(suspectSpy).not.toHaveBeenCalled();

      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects once: a second pagehide calls nothing more", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      leaveThePage();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("does not judge a visit again when a scan then sees the address changed", () => {
      const started = visitAt(A_GUIDE);

      leaveThePage();
      goTo(NOT_A_GUIDE);
      started.scanned(NO_LINKS);

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });
  });

  describe("a guide where a trade link was seen", () => {
    it.each([
      ["one link", ONE_LINK],
      ["many links", MANY_LINKS],
    ])("suspects nothing after a scan that found %s", (_case, found) => {
      const started = visitAt(A_GUIDE);

      started.scanned(found);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("suspects nothing when one scan among scans that found none found a link", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      started.scanned(ONE_LINK);
      started.scanned(NO_LINKS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("suspects nothing for a first scan that found a link either", () => {
      const started = visitAt(AN_OTHER_GUIDE);

      started.scanned(MANY_LINKS);
      started.scanned(NO_LINKS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });
  });

  describe("a page that is not a guide's", () => {
    it.each(OTHER_ADDRESSES)("suspects nothing at %s", (_case, address) => {
      const started = visitAt(address);

      started.scanned(NO_LINKS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });
  });

  describe("a page that moves on to another address", () => {
    it("judges the guide it leaves when a scan sees the address changed, and suspects it", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      goTo(NOT_A_GUIDE);

      expect(suspectSpy).not.toHaveBeenCalled();

      started.scanned(NO_LINKS);

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("judges a guide that showed a link as clean when it moves on", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(ONE_LINK);
      goTo(NOT_A_GUIDE);
      started.scanned(NO_LINKS);
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("judges a page that is no guide's as nothing when it moves on", () => {
      const started = visitAt(NOT_A_GUIDE);

      started.scanned(NO_LINKS);
      goTo(AN_OTHER_GUIDE);
      started.scanned(ONE_LINK);

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("starts the next visit fresh: it is judged by its own scans, not the old visit's links", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(MANY_LINKS);
      goTo(AN_OTHER_GUIDE);
      started.scanned(NO_LINKS);

      expect(suspectSpy).not.toHaveBeenCalled();

      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("suspects the old guide at the scan and the new one at the page going away, each once", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      goTo(AN_OTHER_GUIDE);
      started.scanned(NO_LINKS);

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);

      leaveThePage();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(TWICE);
    });

    it("counts a link the new visit's own scan found, though the old visit saw none", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      goTo(AN_OTHER_GUIDE);
      started.scanned(ONE_LINK);
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });

    it("does not judge a visit again at a scan on the same address", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      started.scanned(NO_LINKS);
      started.scanned(NO_LINKS);

      expect(suspectSpy).not.toHaveBeenCalled();
    });
  });

  describe("its stop", () => {
    it("leaves the page going away uncalled", () => {
      const started = visitAt(A_GUIDE);

      started.scanned(NO_LINKS);
      started.stop();
      leaveThePage();

      expect(suspectSpy).not.toHaveBeenCalled();
    });

    it("stops only its own visit: another one still hears the page go away", () => {
      const stopped = visitAt(A_GUIDE);

      visitAt(A_GUIDE);
      stopped.stop();
      leaveThePage();

      expect(suspectSpy).toHaveBeenCalledTimes(ONCE);
    });
  });
});
