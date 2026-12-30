import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PageWindow } from "../../almost-badges/models/page-window.ts";
import type { GuideSlot } from "../models/guide-slot.ts";
import { shownGuideSlotOf } from "./shown-guide-slot.ts";


const LIT = "rgb(1, 2, 3)";

const TRANSPARENT = "rgba(0, 0, 0, 0)";

const FIRST_MARK = "::before";

const A_PLANNER_LINK = "/poe2/planner/a-profile?variant=3";

const getComputedStyleSpy = vi.fn<(element: Element, mark: string) => { readonly backgroundColor: string }>();

const view = { getComputedStyle: getComputedStyleSpy, location: { origin: "https://a-guides-site-only-this-spec-names.test" } } as unknown as PageWindow;

const lightTheMarks = (first: string, second: string): void => {
  getComputedStyleSpy.mockImplementation((_element, mark) => ({ backgroundColor: mark === FIRST_MARK ? first : second }));
};

const tabsOf = (selected: number | null): string => {
  const tabs = ["a tab", "another tab", "a third tab"].map((text, index) => `<button role="tab" aria-selected="${index === selected}">${text}</button>`).join("");

  return `<div role="tablist">${tabs}</div>`;
};

const swapButton = (...sets: string[]): string => `<div class="_SwapButton_a1b2c">${sets.map((classes) => `<span class="${classes}"></span>`).join("")}</div>`;

const linkTo = (href: string): string => `<a href="${href}">planner</a>`;

interface Guide {
  readonly tabs: readonly string[];
  readonly links: readonly string[];
  readonly swap: string;
}

const guideWith = ({ tabs = [tabsOf(0), tabsOf(0)], links = [A_PLANNER_LINK], swap = "" }: Partial<Guide> = {}): string =>
  `<section>${tabs.join("")}${links.map(linkTo).join("")}<div><div id="tile"></div>${swap}</div></section>`;

const readOn = (body: string, slot = "Weapon"): GuideSlot | null => {
  document.body.innerHTML = body;

  const tile = document.getElementById("tile");

  if (tile === null) {
    throw new Error("The page has no tile.");
  }

  return shownGuideSlotOf({ tile, slot }, view);
};

describe("shownGuideSlotOf", () => {
  beforeEach(() => {
    getComputedStyleSpy.mockReset();
    lightTheMarks(LIT, TRANSPARENT);
  });

  it("gives the profile and the variant of the planner link, the set and the slot", () => {
    expect(readOn(guideWith({ tabs: [tabsOf(2), tabsOf(1), tabsOf(0)] }), "Helm")).toEqual({
      profileId: "a-profile",
      variantId: "3",
      setIndex: 1,
      slot: "Helm",
    });
  });

  describe("the planner link", () => {
    it("is the first that names both a profile and a variant", () => {
      const links = [
        "/poe2/planner/no-variant",
        "/poe2/planner/a/deeper-path?variant=1",
        "/poe2/planner/?variant=2",
        "https://a-guides-site-only-this-spec-names.test/poe2/planner/the-first/?variant=4",
        "/poe2/planner/the-second?variant=5",
      ];

      expect(readOn(guideWith({ links }))).toMatchObject({ profileId: "the-first", variantId: "4" });
    });

    it("gives nothing when the section links no planner", () => {
      const body = `${linkTo(A_PLANNER_LINK)}<section>${linkTo("/poe2/somewhere?variant=1")}<div><div id="tile"></div></div></section><section>${linkTo(A_PLANNER_LINK)}</section>`;

      expect(readOn(body)).toBeNull();
    });

    it("gives nothing for a tile in no section, though the page links a planner", () => {
      expect(readOn(`${linkTo(A_PLANNER_LINK)}<div><div id="tile"></div></div>`)).toBeNull();
    });
  });

  describe("the item set", () => {
    it.each([0, 1, 2])("is the place of the selected tab, %i, in the row of tabs before the last", (selected) => {
      const tabs = [tabsOf(selected === 2 ? 0 : 2), tabsOf(selected), tabsOf(selected === 0 ? 1 : 0)];

      expect(readOn(guideWith({ tabs }))?.setIndex).toBe(selected);
    });

    it.each([
      ["only one row of tabs", [tabsOf(1)]],
      ["no tabs", []],
      ["nothing selected in the row before the last", [tabsOf(2), tabsOf(null), tabsOf(1)]],
    ])("is the first when the section has %s", (_case, tabs) => {
      expect(readOn(guideWith({ tabs }))?.setIndex).toBe(0);
    });
  });

  describe("the weapon set", () => {
    const TWO_SETS = swapButton("", "");

    it.each([
      ["the first mark lit", LIT, TRANSPARENT, "Weapon"],
      ["the second mark lit", TRANSPARENT, LIT, "Weapon2"],
      ["both lit", LIT, LIT, "Weapon"],
      ["neither lit", TRANSPARENT, TRANSPARENT, "Weapon"],
    ])("of two, with %s, shows the slot as it stands", (_case, first, second, slot) => {
      lightTheMarks(first, second);

      expect(readOn(guideWith({ swap: TWO_SETS }))?.slot).toBe(slot);
    });

    it.each(["", "transparent", TRANSPARENT])("takes a mark's ground %j as not lit", (ground) => {
      lightTheMarks(ground, LIT);

      expect(readOn(guideWith({ swap: TWO_SETS }))?.slot).toBe("Weapon2");

      lightTheMarks(LIT, ground);

      expect(readOn(guideWith({ swap: TWO_SETS }))?.slot).toBe("Weapon");
    });

    it("reads the marks of the swap button itself", () => {
      readOn(guideWith({ swap: TWO_SETS }));

      expect(getComputedStyleSpy.mock.calls.every(([element]) => element === document.querySelector('[class*="SwapButton"]'))).toBe(true);
      expect(getComputedStyleSpy).toHaveBeenCalled();
    });

    it.each([
      [0, "Weapon"],
      [1, "Weapon2"],
      [2, "Weapon3"],
    ])("of three is the one whose child wears the open class, at %i, whatever the marks say", (open, slot) => {
      lightTheMarks(TRANSPARENT, LIT);

      const sets = [0, 1, 2].map((index) => (index === open ? "_set_x1 _on__y2" : "_set_x1"));

      expect(readOn(guideWith({ swap: swapButton(...sets) }))?.slot).toBe(slot);
    });

    it("is the first when the tile's box holds no swap button of its own", () => {
      lightTheMarks(TRANSPARENT, LIT);

      const body = guideWith({ swap: `<div>${swapButton("", "_on__a1")}</div>` });

      expect(readOn(body)?.slot).toBe("Weapon");
      expect(getComputedStyleSpy).not.toHaveBeenCalled();
    });

    it.each([
      ["Weapon", "Weapon2"],
      ["Offhand", "Offhand2"],
      ["Helm", "Helm"],
      ["Ring", "Ring"],
      ["Jewel3", "Jewel3"],
    ])("numbers the %s slot as %s with the second set shown", (slot, shown) => {
      lightTheMarks(TRANSPARENT, LIT);

      expect(readOn(guideWith({ swap: TWO_SETS }), slot)?.slot).toBe(shown);
    });
  });
});
