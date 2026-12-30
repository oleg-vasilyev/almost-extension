import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BADGE_CLASSES } from "../models/badge-parts.ts";
import { type BadgePresses, type BadgePressNeeds, badgePressesOn } from "./badge-press.ts";


const MIDDLE_BUTTON = 1;

const SECONDARY_BUTTON = 2;

const THE_COPY = {
  openInAlmost: "Spoken words only this spec's resting badge has",
  badgeTooltip: "A tooltip only this spec's resting badge has",
  badgeOpening: "Spoken words only this spec's asking badge has",
  badgeOpeningTooltip: "A tooltip only this spec's asking badge has",
  badgeNoBuild: "Spoken words only this spec's badge without a build has",
  badgeNoBuildTooltip: "A tooltip only this spec's badge without a build has",
};

const makeTheAddressWholeSpy = vi.fn<BadgePressNeeds["makeTheAddressWhole"]>();

const noBuildGivenSpy = vi.fn<BadgePressNeeds["noBuildGiven"]>();

const askSpy = vi.fn<() => Promise<boolean>>();

const openedSpy = vi.fn<(badge: EventTarget | null) => void>();

const openedBySpy = vi.fn();

const badgeOn = (presses: BadgePresses, id = ""): HTMLAnchorElement => {
  const badge = document.createElement("a");
  const tooltip = document.createElement("span");

  badge.id = id;
  badge.className = BADGE_CLASSES.badge;
  tooltip.className = BADGE_CLASSES.tooltip;
  badge.append(tooltip);
  document.body.append(badge);
  presses.watch(badge);

  return badge;
};

const startWith = (askForTheBuildOf: BadgePressNeeds["askForTheBuildOf"]): BadgePresses =>
  badgePressesOn({ page: document, copy: THE_COPY, askForTheBuildOf, makeTheAddressWhole: makeTheAddressWholeSpy, noBuildGiven: noBuildGivenSpy });

const startOn = (ask: (() => Promise<boolean>) | null): BadgePresses => startWith(() => ask);

const A_GIVEN_BADGE = "a-badge-whose-build-is-given";

const startWithOneBuildGiven = (): BadgePresses => startWith((badge) => (badge.id === A_GIVEN_BADGE ? null : askSpy));

const press = (badge: HTMLElement, type = "click", how: MouseEventInit = {}): MouseEvent => {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, ...how });

  badge.dispatchEvent(event);

  return event;
};

const settled = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
};

const wordsOf = (badge: HTMLElement): { readonly spoken: string | null; readonly shown: string | null } => ({
  spoken: badge.getAttribute("aria-label"),
  shown: badge.querySelector(`.${BADGE_CLASSES.tooltip}`)?.textContent ?? null,
});

const RESTING = { spoken: THE_COPY.openInAlmost, shown: THE_COPY.badgeTooltip };

const ASKING = { spoken: THE_COPY.badgeOpening, shown: THE_COPY.badgeOpeningTooltip };

const WITHOUT_A_BUILD = { spoken: THE_COPY.badgeNoBuild, shown: THE_COPY.badgeNoBuildTooltip };

const PLAIN = { ctrlKey: false, metaKey: false, shiftKey: false };

const reachesThePage = (event: MouseEvent): void => {
  if (!event.defaultPrevented) {
    openedSpy(event.target);
    openedBySpy(event.type, { ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey });
    event.preventDefault();
  }
};

describe("badgePressesOn", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    makeTheAddressWholeSpy.mockReset();
    askSpy.mockResolvedValue(true);
    document.body.replaceChildren();
    document.addEventListener("click", reachesThePage);
    document.addEventListener("auxclick", reachesThePage);
  });

  afterEach(() => {
    document.removeEventListener("click", reachesThePage);
    document.removeEventListener("auxclick", reachesThePage);
  });

  describe("a badge whose address is whole", () => {
    it("is left to the browser, with nothing asked", () => {
      const badge = badgeOn(startOn(null));

      press(badge);

      expect(openedSpy).toHaveBeenCalledExactlyOnceWith(badge);
      expect(askSpy).not.toHaveBeenCalled();
    });

    it("says what it opens, to the eye and to a screen reader", () => {
      expect(wordsOf(badgeOn(startOn(null)))).toEqual(RESTING);
    });
  });

  describe("a badge whose build is not asked for yet", () => {
    it("asks for nothing until it is pressed", () => {
      const badge = badgeOn(startOn(askSpy));

      expect(askSpy).not.toHaveBeenCalled();
      expect(wordsOf(badge)).toEqual(RESTING);
    });

    it("holds the press, asks, makes the address whole and only then opens", async () => {
      const badge = badgeOn(startOn(askSpy));

      makeTheAddressWholeSpy.mockImplementation(() => {
        expect(openedSpy).not.toHaveBeenCalled();
      });

      expect(press(badge).defaultPrevented).toBe(true);
      expect(openedSpy).not.toHaveBeenCalled();

      await settled();

      expect(askSpy).toHaveBeenCalledOnce();
      expect(makeTheAddressWholeSpy).toHaveBeenCalledExactlyOnceWith(badge);
      expect(openedSpy).toHaveBeenCalledExactlyOnceWith(badge);
      expect(noBuildGivenSpy).not.toHaveBeenCalled();
    });

    it.each([
      { pressed: "a plain press", type: "click", how: {}, opensBy: PLAIN },
      { pressed: "a press with Ctrl", type: "click", how: { ctrlKey: true }, opensBy: { ...PLAIN, ctrlKey: true } },
      { pressed: "a press with Command", type: "click", how: { metaKey: true }, opensBy: { ...PLAIN, metaKey: true } },
      { pressed: "a press with Shift", type: "click", how: { shiftKey: true }, opensBy: { ...PLAIN, shiftKey: true } },
      {
        pressed: "the middle button, as the keys that open a tab behind",
        type: "auxclick",
        how: { button: MIDDLE_BUTTON },
        opensBy: { ...PLAIN, ctrlKey: true, metaKey: true },
      },
    ])("opens by a click that keeps $pressed", async ({ type, how, opensBy }) => {
      const badge = badgeOn(startOn(askSpy));

      press(badge, type, how);
      await settled();

      expect(openedSpy).toHaveBeenCalledExactlyOnceWith(badge);
      expect(openedBySpy).toHaveBeenCalledExactlyOnceWith("click", opensBy);
    });

    it("leaves the right button to the browser's menu", () => {
      const badge = badgeOn(startOn(askSpy));

      press(badge, "auxclick", { button: SECONDARY_BUTTON });

      expect(askSpy).not.toHaveBeenCalled();
    });
  });

  describe("while it asks", () => {
    it("says so on every badge of the page, one drawn meanwhile too", async () => {
      const presses = startOn(askSpy);
      const badge = badgeOn(presses);
      const other = badgeOn(presses);

      press(badge);

      const drawnMeanwhile = badgeOn(presses);

      for (const each of [badge, other, drawnMeanwhile]) {
        expect(wordsOf(each)).toEqual(ASKING);
        expect(each.classList.contains(BADGE_CLASSES.asking)).toBe(true);
      }

      await settled();

      for (const each of [badge, other, drawnMeanwhile]) {
        expect(wordsOf(each)).toEqual(RESTING);
        expect(each.classList.contains(BADGE_CLASSES.asking)).toBe(false);
      }
    });

    it("holds a second press, on it or on another badge, and asks no second time", async () => {
      const presses = startOn(askSpy);
      const badge = badgeOn(presses);
      const other = badgeOn(presses);

      press(badge);

      expect(press(badge).defaultPrevented).toBe(true);
      expect(press(other).defaultPrevented).toBe(true);

      await settled();

      expect(askSpy).toHaveBeenCalledOnce();
      expect(openedSpy).toHaveBeenCalledExactlyOnceWith(badge);
    });
  });

  describe("when no build is given", () => {
    beforeEach(() => {
      askSpy.mockResolvedValueOnce(false);
    });

    it("opens nothing, says so on every badge and reports it", async () => {
      const presses = startOn(askSpy);
      const badge = badgeOn(presses);
      const other = badgeOn(presses);

      press(badge);
      await settled();

      expect(openedSpy).not.toHaveBeenCalled();
      expect(makeTheAddressWholeSpy).not.toHaveBeenCalled();
      expect(noBuildGivenSpy).toHaveBeenCalledOnce();
      expect(wordsOf(badge)).toEqual(WITHOUT_A_BUILD);
      expect(wordsOf(other)).toEqual(WITHOUT_A_BUILD);
      expect(badge.classList.contains(BADGE_CLASSES.asking)).toBe(false);
    });

    it("asks again at the next press of any badge, and every badge then says what it opens", async () => {
      const presses = startOn(askSpy);
      const badge = badgeOn(presses);
      const other = badgeOn(presses);

      press(badge);
      await settled();
      press(other);
      await settled();

      expect(openedSpy).toHaveBeenCalledExactlyOnceWith(other);
      expect(wordsOf(badge)).toEqual(RESTING);
      expect(wordsOf(other)).toEqual(RESTING);
    });
  });

  describe("each badge's own build", () => {
    it("asks what the pressed badge itself has to ask, and no other's", async () => {
      const otherAskSpy = vi.fn<() => Promise<boolean>>().mockResolvedValue(true);
      const presses = startWith((badge) => (badge.id === "the-other" ? otherAskSpy : askSpy));

      badgeOn(presses);

      const other = badgeOn(presses, "the-other");

      press(other);
      await settled();

      expect(otherAskSpy).toHaveBeenCalledOnce();
      expect(askSpy).not.toHaveBeenCalled();
    });

    it("leaves a press to the browser once making the address whole has left the badge nothing to ask", async () => {
      const given = new Set<HTMLAnchorElement>();
      const presses = startWith((badge) => (given.has(badge) ? null : askSpy));
      const badge = badgeOn(presses);

      makeTheAddressWholeSpy.mockImplementationOnce((pressed) => {
        given.add(pressed);
      });
      press(badge);
      await settled();

      expect(press(badge).defaultPrevented).toBe(true);
      expect(openedSpy).toHaveBeenCalledTimes(2);
      expect(askSpy).toHaveBeenCalledOnce();
    });

    it("holds a press on a badge still to be asked after another has opened by its own click", async () => {
      const presses = startOn(askSpy);
      const badge = badgeOn(presses);
      const other = badgeOn(presses);

      press(badge);
      await settled();

      expect(press(other).defaultPrevented).toBe(true);

      await settled();
    });

    it("keeps a given badge's resting words while another badge asks, one drawn meanwhile too", async () => {
      const presses = startWithOneBuildGiven();
      const given = badgeOn(presses, A_GIVEN_BADGE);
      const badge = badgeOn(presses);

      press(badge);

      const givenMeanwhile = badgeOn(presses, A_GIVEN_BADGE);

      expect(wordsOf(badge)).toEqual(ASKING);

      for (const each of [given, givenMeanwhile]) {
        expect(wordsOf(each)).toEqual(RESTING);
        expect(each.classList.contains(BADGE_CLASSES.asking)).toBe(false);
      }

      await settled();
    });

    it("opens a given badge at once while another badge asks", async () => {
      const presses = startWithOneBuildGiven();
      const given = badgeOn(presses, A_GIVEN_BADGE);
      const badge = badgeOn(presses);

      press(badge);
      press(given);

      expect(openedSpy).toHaveBeenCalledExactlyOnceWith(given);
      expect(askSpy).toHaveBeenCalledOnce();

      await settled();
    });

    it("keeps a given badge's resting words after another badge's build was not given", async () => {
      askSpy.mockResolvedValueOnce(false);

      const presses = startWithOneBuildGiven();
      const given = badgeOn(presses, A_GIVEN_BADGE);
      const badge = badgeOn(presses);

      press(badge);
      await settled();

      expect(wordsOf(badge)).toEqual(WITHOUT_A_BUILD);
      expect(wordsOf(given)).toEqual(RESTING);
    });
  });
});
