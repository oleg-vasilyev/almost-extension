import { beforeEach, describe, expect, it, vi } from "vitest";
import { BADGE_TOGGLE_STATES, type BadgeToggleState } from "../../models/badge-toggle-states.ts";
import { type DrawnToggle, drawTheOffer, type Offer, type ToggledHost } from "./offer-drawing.ts";


const THE_ART = "data:image/svg+xml,an-art-only-this-spec-names";

const ART_IN_PIXELS = 16;

const NEVER = 0;

const FIRST_PLACE = 0;

const ONCE = 1;

const SECOND_PLACE = 1;

const STATE_WORDS: Readonly<Record<BadgeToggleState, string>> = {
  [BADGE_TOGGLE_STATES.on]: "Word for on",
  [BADGE_TOGGLE_STATES.off]: "Word for off",
  [BADGE_TOGGLE_STATES.requesting]: "Word for requesting",
};

const EXPECTED_BY_STATE: Readonly<Record<BadgeToggleState, { readonly checked: string; readonly busy: boolean }>> = {
  [BADGE_TOGGLE_STATES.on]: { checked: "true", busy: false },
  [BADGE_TOGGLE_STATES.off]: { checked: "false", busy: false },
  [BADGE_TOGGLE_STATES.requesting]: { checked: "false", busy: true },
};

const toggleOf = (key: string, state: BadgeToggleState = BADGE_TOGGLE_STATES.off): DrawnToggle<ToggledHost> => ({
  host: { key },
  name: `Name of ${key}`,
  state,
});

const offerOf = (toggles: readonly DrawnToggle<ToggledHost>[], flip = vi.fn<(toggle: DrawnToggle<ToggledHost>) => void>()): Offer<ToggledHost> => ({
  toggles,
  toggleName: (hostName) => `Spoken name for ${hostName}`,
  stateWords: STATE_WORDS,
  artAddress: THE_ART,
  flip,
});

const buttonsOf = (root: Element): readonly HTMLButtonElement[] => [...root.querySelectorAll("button")];

describe("drawTheOffer", () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement("body");
  });

  describe("a drawn toggle", () => {
    it("is one button per toggle, in the order of the toggles, each keyed by its host's key", () => {
      drawTheOffer(root, offerOf([toggleOf("first"), toggleOf("second"), toggleOf("third")]));

      expect(buttonsOf(root).map((button) => button.dataset["key"])).toEqual(["first", "second", "third"]);
      expect([...root.children].map((child) => child.tagName)).toEqual(["BUTTON", "BUTTON", "BUTTON"]);
    });

    it("is a button that keeps from submitting anything and says it is a switch", () => {
      drawTheOffer(root, offerOf([toggleOf("first"), toggleOf("second")]));

      expect(buttonsOf(root).map((button) => button.type)).toEqual(["button", "button"]);
      expect(buttonsOf(root).map((button) => button.getAttribute("role"))).toEqual(["switch", "switch"]);
    });

    it("is spoken by the copy's name for the host's display name, not by the key", () => {
      drawTheOffer(root, offerOf([toggleOf("first"), toggleOf("second")]));

      expect(buttonsOf(root).map((button) => button.getAttribute("aria-label"))).toEqual(["Spoken name for Name of first", "Spoken name for Name of second"]);
    });

    it("holds the name, then the track, then the word, and nothing else", () => {
      drawTheOffer(root, offerOf([toggleOf("first")]));

      const button = buttonsOf(root)[FIRST_PLACE];

      expect([...(button?.children ?? [])].map((child) => child.className)).toEqual(["name", "track", "word"]);
      expect(button?.querySelector(".name")?.textContent).toBe("Name of first");
    });

    it("hides the track and the word from a screen reader, which hears the button's label and state instead", () => {
      drawTheOffer(root, offerOf([toggleOf("first")]));

      expect(root.querySelector(".track")?.getAttribute("aria-hidden")).toBe("true");
      expect(root.querySelector(".word")?.getAttribute("aria-hidden")).toBe("true");
      expect(root.querySelector(".name")?.hasAttribute("aria-hidden")).toBe(false);
    });

    it("draws the track as a rule, a glint and a knob that holds the art, small and described by nothing", () => {
      drawTheOffer(root, offerOf([toggleOf("first")]));

      const track = root.querySelector(".track");
      const art = root.querySelector(".knob > img");

      expect([...(track?.children ?? [])].map((child) => child.className)).toEqual(["rule", "glint", "knob"]);
      expect(art?.getAttribute("src")).toBe(THE_ART);
      expect(art?.getAttribute("alt")).toBe("");
      expect(art?.getAttribute("width")).toBe(String(ART_IN_PIXELS));
      expect(art?.getAttribute("height")).toBe(String(ART_IN_PIXELS));
    });
  });

  describe("a state", () => {
    it.each(Object.values(BADGE_TOGGLE_STATES))("%s is shown by data-state, aria-checked, aria-busy and its own word", (state) => {
      drawTheOffer(root, offerOf([toggleOf("first", state)]));

      const button = buttonsOf(root)[FIRST_PLACE];

      expect(button?.dataset["state"]).toBe(state);
      expect(button?.getAttribute("aria-checked")).toBe(EXPECTED_BY_STATE[state].checked);
      expect(button?.hasAttribute("aria-busy")).toBe(EXPECTED_BY_STATE[state].busy);
      expect(root.querySelector(".word")?.textContent).toBe(STATE_WORDS[state]);
    });

    it("has a case for every state the table names", () => {
      expect(Object.keys(EXPECTED_BY_STATE).sort()).toEqual(Object.values(BADGE_TOGGLE_STATES).sort());
      expect(Object.keys(STATE_WORDS).sort()).toEqual(Object.values(BADGE_TOGGLE_STATES).sort());
    });

    it("gives each state a word of its own", () => {
      const toggles = Object.values(BADGE_TOGGLE_STATES).map((state) => toggleOf(state, state));

      drawTheOffer(root, offerOf(toggles));

      const words = [...root.querySelectorAll(".word")].map((word) => word.textContent);

      expect(new Set(words).size).toBe(toggles.length);
    });
  });

  describe("a click", () => {
    it("flips the toggle as drawn, and no other, from inside the click itself", () => {
      const flip = vi.fn<(toggle: DrawnToggle<ToggledHost>) => void>();
      const toggles = [toggleOf("first"), toggleOf("second"), toggleOf("third")];

      drawTheOffer(root, offerOf(toggles, flip));
      buttonsOf(root)[SECOND_PLACE]?.click();

      expect(flip).toHaveBeenCalledTimes(ONCE);
      expect(flip.mock.calls[FIRST_PLACE]?.[FIRST_PLACE]).toBe(toggles[SECOND_PLACE]);
    });

    it("flips nothing before a click", () => {
      const flip = vi.fn<(toggle: DrawnToggle<ToggledHost>) => void>();

      drawTheOffer(root, offerOf([toggleOf("first")], flip));

      expect(flip).not.toHaveBeenCalled();
    });
  });

  describe("drawing again with the same hosts in the same order", () => {
    it("keeps the very same buttons, so a press on one is not lost under the pointer", () => {
      drawTheOffer(root, offerOf([toggleOf("first"), toggleOf("second")]));

      const before = buttonsOf(root);

      drawTheOffer(root, offerOf([toggleOf("first", BADGE_TOGGLE_STATES.on), toggleOf("second", BADGE_TOGGLE_STATES.requesting)]));

      const after = buttonsOf(root);

      expect(after).toHaveLength(before.length);
      expect(after[FIRST_PLACE]).toBe(before[FIRST_PLACE]);
      expect(after[SECOND_PLACE]).toBe(before[SECOND_PLACE]);
    });

    it("shows the new state, word and aria on the kept buttons", () => {
      drawTheOffer(root, offerOf([toggleOf("first", BADGE_TOGGLE_STATES.on), toggleOf("second", BADGE_TOGGLE_STATES.off)]));
      drawTheOffer(root, offerOf([toggleOf("first", BADGE_TOGGLE_STATES.requesting), toggleOf("second", BADGE_TOGGLE_STATES.on)]));

      const [first, second] = buttonsOf(root);

      expect(first?.dataset["state"]).toBe(BADGE_TOGGLE_STATES.requesting);
      expect(first?.getAttribute("aria-checked")).toBe("false");
      expect(first?.hasAttribute("aria-busy")).toBe(true);
      expect(first?.querySelector(".word")?.textContent).toBe(STATE_WORDS[BADGE_TOGGLE_STATES.requesting]);
      expect(second?.dataset["state"]).toBe(BADGE_TOGGLE_STATES.on);
      expect(second?.getAttribute("aria-checked")).toBe("true");
      expect(second?.hasAttribute("aria-busy")).toBe(false);
      expect(second?.querySelector(".word")?.textContent).toBe(STATE_WORDS[BADGE_TOGGLE_STATES.on]);
    });

    it("clears aria-busy once the toggle is no longer requesting", () => {
      drawTheOffer(root, offerOf([toggleOf("first", BADGE_TOGGLE_STATES.requesting)]));
      drawTheOffer(root, offerOf([toggleOf("first", BADGE_TOGGLE_STATES.off)]));

      expect(buttonsOf(root)[FIRST_PLACE]?.hasAttribute("aria-busy")).toBe(false);
    });

    it("flips the new toggle on a click, not the one the button was first drawn for", () => {
      const flip = vi.fn<(toggle: DrawnToggle<ToggledHost>) => void>();
      const old = toggleOf("first");
      const fresh = toggleOf("first", BADGE_TOGGLE_STATES.on);

      drawTheOffer(root, offerOf([old], flip));
      drawTheOffer(root, offerOf([fresh], flip));
      buttonsOf(root)[FIRST_PLACE]?.click();

      expect(flip).toHaveBeenCalledTimes(ONCE);
      expect(flip.mock.calls[FIRST_PLACE]?.[FIRST_PLACE]).toBe(fresh);
    });
  });

  describe("drawing again with other hosts", () => {
    it("replaces the buttons when the order changed", () => {
      drawTheOffer(root, offerOf([toggleOf("first"), toggleOf("second")]));

      const before = buttonsOf(root);

      drawTheOffer(root, offerOf([toggleOf("second"), toggleOf("first")]));

      const after = buttonsOf(root);

      expect(after.map((button) => button.dataset["key"])).toEqual(["second", "first"]);
      expect(after.some((button) => before.includes(button))).toBe(false);
    });

    it("replaces the buttons when one host is fewer", () => {
      drawTheOffer(root, offerOf([toggleOf("first"), toggleOf("second")]));

      const before = buttonsOf(root);

      drawTheOffer(root, offerOf([toggleOf("first")]));

      const after = buttonsOf(root);

      expect(after.map((button) => button.dataset["key"])).toEqual(["first"]);
      expect(before.includes(after[FIRST_PLACE] as HTMLButtonElement)).toBe(false);
    });

    it("replaces the button when the key differs though the display name is the same", () => {
      const sameName = (key: string): DrawnToggle<ToggledHost> => ({ host: { key }, name: "A name both share", state: BADGE_TOGGLE_STATES.off });

      drawTheOffer(root, offerOf([sameName("first")]));

      const before = buttonsOf(root);

      drawTheOffer(root, offerOf([sameName("other")]));

      const after = buttonsOf(root);

      expect(after.map((button) => button.dataset["key"])).toEqual(["other"]);
      expect(before.includes(after[FIRST_PLACE] as HTMLButtonElement)).toBe(false);
    });

    it("flips the toggle of the replaced button, never of one that is gone", () => {
      const flip = vi.fn<(toggle: DrawnToggle<ToggledHost>) => void>();
      const kept = toggleOf("second");

      drawTheOffer(root, offerOf([toggleOf("first"), kept], flip));
      drawTheOffer(root, offerOf([kept], flip));
      buttonsOf(root)[FIRST_PLACE]?.click();

      expect(flip).toHaveBeenCalledTimes(ONCE);
      expect(flip.mock.calls[FIRST_PLACE]?.[FIRST_PLACE]).toBe(kept);
    });
  });

  describe("an empty list of toggles", () => {
    it("draws nothing into an empty root", () => {
      drawTheOffer(root, offerOf([]));

      expect(root.childElementCount).toBe(NEVER);
    });

    it("empties a root that held buttons", () => {
      drawTheOffer(root, offerOf([toggleOf("first")]));
      drawTheOffer(root, offerOf([]));

      expect(root.childElementCount).toBe(NEVER);
      expect(root.textContent).toBe("");
    });
  });
});
