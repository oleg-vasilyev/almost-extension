import { describe, expect, it } from "vitest";
import { BADGE_CLASSES, DISPLAY_FONT, GROWN_LETTER_A_IN_PIXELS } from "../models/badge-parts.ts";
import { BADGE_CORNERS, type BadgeCorner, type BadgeLook, TOOLTIP_ALIGNMENTS, type TooltipAlignment } from "../models/badge-look.ts";
import { badgeStyleOf } from "./badge-style.ts";


const THE_LOOK = {
  ground: "rgb(11 22 33)",
  ink: "#abcdef",
  border: "3px dashed #123456",
  radius: "17px",
  font: "300 13px/7px A-Font-Only-This-Spec-Names",
  padding: "5px 19px",
};

const CORNER_RULES: Readonly<Record<BadgeCorner, string>> = {
  [BADGE_CORNERS.topRight]:
    ".almost-guide-badge{position:absolute;top:0;right:0;z-index:1;display:flex;box-sizing:border-box;" +
    "padding:3px 3px 9px 9px;cursor:pointer;line-height:0;text-decoration:none!important}",
  [BADGE_CORNERS.bottomRight]:
    ".almost-guide-badge{position:absolute;bottom:0;right:0;z-index:1;display:flex;box-sizing:border-box;" +
    "padding:9px 3px 3px 9px;cursor:pointer;line-height:0;text-decoration:none!important}",
};

const TOOLTIP_OFFSETS: Readonly<Record<TooltipAlignment, string>> = {
  [TOOLTIP_ALIGNMENTS.centredOverThePill]: "left:50%;transform:translateX(-50%);",
  [TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge]: "right:0;",
};

const lookOf = (corner: BadgeCorner, alignment: TooltipAlignment): BadgeLook => ({ corner, tooltip: { ...THE_LOOK, alignment } });

const styleOf = (corner: BadgeCorner = BADGE_CORNERS.topRight, alignment: TooltipAlignment = TOOLTIP_ALIGNMENTS.centredOverThePill): string =>
  badgeStyleOf(lookOf(corner, alignment));

const ruleOf = (style: string, selector: string): string => {
  const start = style.indexOf(`}${selector}{`);

  return start < 0 ? "" : style.slice(start, style.indexOf("}", start + 1) + 1);
};

const tooltipRuleFor = (alignment: TooltipAlignment): string =>
  `}.almost-guide-badge-tooltip{position:absolute;${TOOLTIP_OFFSETS[alignment]}bottom:calc(100% + 4px);display:none;` +
  "padding:5px 19px;border:3px dashed #123456;border-radius:17px;background:rgb(11 22 33);color:#abcdef;" +
  "font:300 13px/7px A-Font-Only-This-Spec-Names;letter-spacing:normal;white-space:nowrap;pointer-events:none}";

describe("badgeStyleOf", () => {
  describe("the corner", () => {
    it.each(Object.values(BADGE_CORNERS))("pins the badge to the tile's %s corner, above the tile's content, as a clickable thing no rule of the page can underline", (corner) => {
      const style = styleOf(corner);

      expect(style.slice(0, style.indexOf("}") + 1)).toBe(CORNER_RULES[corner]);
    });

    it("writes a rule of its own for each corner", () => {
      const rules = Object.values(BADGE_CORNERS).map((corner) => styleOf(corner).slice(0, styleOf(corner).indexOf("}") + 1));

      expect(new Set(rules).size).toBe(Object.values(BADGE_CORNERS).length);
    });
  });

  describe("the tooltip", () => {
    it.each(Object.values(TOOLTIP_ALIGNMENTS))("draws the tooltip four pixels above the pill, in the look it was handed, placed %s", (alignment) => {
      expect(ruleOf(styleOf(BADGE_CORNERS.topRight, alignment), ".almost-guide-badge-tooltip")).toBe(tooltipRuleFor(alignment));
    });

    it("writes a rule of its own for each alignment", () => {
      const rules = Object.values(TOOLTIP_ALIGNMENTS).map((alignment) => ruleOf(styleOf(BADGE_CORNERS.topRight, alignment), ".almost-guide-badge-tooltip"));

      expect(new Set(rules).size).toBe(Object.values(TOOLTIP_ALIGNMENTS).length);
    });

    it("centres it over the pill with no right edge, when so asked", () => {
      const rule = ruleOf(styleOf(BADGE_CORNERS.topRight, TOOLTIP_ALIGNMENTS.centredOverThePill), ".almost-guide-badge-tooltip");

      expect(rule).toContain("left:50%;");
      expect(rule).toContain("transform:translateX(-50%);");
      expect(rule).not.toContain("right:");
    });

    it("ends it at the pill's right edge, growing leftwards, with no left offset and no transform, when so asked", () => {
      const rule = ruleOf(styleOf(BADGE_CORNERS.topRight, TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge), ".almost-guide-badge-tooltip");

      expect(rule).toContain("right:0;");
      expect(rule).not.toContain("left:");
      expect(rule).not.toContain("transform");
    });

    it("follows the alignment whichever corner the badge sits in", () => {
      for (const corner of Object.values(BADGE_CORNERS)) {
        expect(ruleOf(styleOf(corner, TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge), ".almost-guide-badge-tooltip")).toBe(
          tooltipRuleFor(TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge),
        );
      }
    });

    it("shows the tooltip whenever the badge itself is pointed at or has the keyboard, roomy or not", () => {
      expect(styleOf()).toContain(
        "}.almost-guide-badge:hover .almost-guide-badge-tooltip,.almost-guide-badge:focus-visible .almost-guide-badge-tooltip{display:block}",
      );
      expect(styleOf()).not.toContain("caption");
    });
  });

  describe("the rest of the badge", () => {
    it("sets the word in a display font of its own name, falling back to the site's own fallbacks, so the host's fonts never stand in", () => {
      expect(DISPLAY_FONT).toBe("Almost Cinzel");
      expect(ruleOf(styleOf(), ".almost-guide-badge-word")).toContain('font:700 10.88px/1 "Almost Cinzel","Palatino Linotype",palatino,georgia,serif;');
    });

    it("gives the lone A, once grown, its own twenty-two pixels plus the two before it less the seven the word tucks under", () => {
      expect(GROWN_LETTER_A_IN_PIXELS).toBe(17);
    });

    it("names every class it styles under the badge's own prefix, so the host page's styles never reach them", () => {
      const styled = new Set([...styleOf().matchAll(/\.([a-z_][\w-]*)/gu)].map((match) => match[1] ?? ""));

      expect([...styled].every((name) => name.startsWith("almost-guide-badge"))).toBe(true);
      expect([...styled].sort()).toEqual(Object.values(BADGE_CLASSES).sort());
    });

    it("waits under the pointer while the badge asks for its build", () => {
      expect(ruleOf(styleOf(), ".almost-guide-badge.almost-guide-badge-asking")).toContain("{cursor:progress}");
    });

    it("rings the pill in cream for the keyboard's focus, in place of the badge's own outline", () => {
      expect(ruleOf(styleOf(), ".almost-guide-badge:focus-visible")).toBe("}.almost-guide-badge:focus-visible{outline:none}");
      expect(ruleOf(styleOf(), ".almost-guide-badge:focus-visible .almost-guide-badge-pill")).toBe(
        "}.almost-guide-badge:focus-visible .almost-guide-badge-pill{outline:2px solid #efe6d0;outline-offset:2px}",
      );
    });

    it("rounds the pill and fades its gold in, never wrapping the word", () => {
      expect(ruleOf(styleOf(), ".almost-guide-badge-pill")).toMatch(/^\}\.almost-guide-badge-pill\{position:relative;/u);
      expect(ruleOf(styleOf(), ".almost-guide-badge-pill")).toContain("border-radius:4px;white-space:nowrap;transition:border-color .12s,box-shadow .12s}");
    });

    it("ends the word four pixels short of the pill's edge, which with the T's own room matches the room before the A", () => {
      expect(ruleOf(styleOf(), ".almost-guide-badge-text")).toBe("}.almost-guide-badge-text{display:block;width:max-content;padding-right:4px}");
    });

    it("hides the lone A until the badge grows, over a page's own rule for its pictures, then sets it two pixels in and tucks the word seven pixels under its tail", () => {
      expect(ruleOf(styleOf(), ".almost-guide-badge .almost-guide-badge-letter")).toBe("}.almost-guide-badge .almost-guide-badge-letter{display:none;margin:0 -7px 0 2px}");
      expect(ruleOf(styleOf(), ".almost-guide-badge-icon")).toBe("}.almost-guide-badge-icon{display:block;margin:0}");
    });

    it("swaps the A on its square for the lone A in a grown badge, whether its tile is pointed at or the badge has the keyboard", () => {
      expect(
        ruleOf(
          styleOf(),
          ":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-icon,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-icon",
        ),
      ).toContain("{display:none}");
      expect(
        ruleOf(
          styleOf(),
          ":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-letter,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-letter",
        ),
      ).toContain("{display:block}");
    });

    it("fills a grown pill with the site's page colour", () => {
      expect(
        ruleOf(
          styleOf(),
          ":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-pill,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-pill",
        ),
      ).toBe(
        "}:hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-pill,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-pill{background:#0b0a09}",
      );
    });

    it("draws both As at the site's largest mark, twenty-two pixels, with the word shut after them, read left to right", () => {
      expect(ruleOf(styleOf(), ".almost-guide-badge-icon,.almost-guide-badge-letter")).toContain("width:22px;height:22px;");
      expect(ruleOf(styleOf(), ".almost-guide-badge-word")).toContain("max-width:0;overflow:hidden;");
      expect(ruleOf(styleOf(), ".almost-guide-badge-pill")).toContain("display:flex;align-items:center;");
      expect(styleOf()).not.toContain("row-reverse");
    });

    it("opens the word only in a roomy badge, whether the pointer is on its tile or the keyboard on the badge", () => {
      expect(
        ruleOf(
          styleOf(),
          ":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-word,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-word",
        ),
      ).toContain("max-width:144px;");
    });

    it("lights the pill in gold when the badge itself is pointed at, roomy or not", () => {
      expect(styleOf()).toContain(".almost-guide-badge:hover .almost-guide-badge-pill,.almost-guide-badge:focus-visible .almost-guide-badge-pill,");
      expect(styleOf()).toContain("{border-color:#c9a24a;box-shadow:0 0 12px rgb(201 162 74 / 45%)}");
    });

    it("opens the word at once for a player who asks for less motion", () => {
      expect(styleOf()).toMatch(/@media \(prefers-reduced-motion:reduce\)\{[^}]*almost-guide-badge-word\{transition:none\}\}$/u);
    });
  });
});
