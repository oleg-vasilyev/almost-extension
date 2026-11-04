import { describe, expect, it } from "vitest";
import { BADGE_CLASSES, PILL_INSET_FROM_THE_TILE_IN_PIXELS, DISPLAY_FONT, GROWN_LETTER_A_IN_PIXELS, THE_BADGE_STYLE } from "./badge-style.ts";


const THE_PADDING = 3;

const ruleOf = (selector: string): string => {
  const start = THE_BADGE_STYLE.indexOf(`}${selector}{`);

  return start < 0 ? "" : THE_BADGE_STYLE.slice(start, THE_BADGE_STYLE.indexOf("}", start + 1) + 1);
};

describe("THE_BADGE_STYLE", () => {
  it("sets the word in a display font of its own name, falling back to the site's own fallbacks, so the guide's fonts never stand in", () => {
    expect(DISPLAY_FONT).toBe("Almost Cinzel");
    expect(ruleOf(".almost-guide-badge-word")).toContain('font:700 10.88px/1 "Almost Cinzel","Palatino Linotype",palatino,georgia,serif;');
  });

  it("pins the badge to the tile's top-right corner, above the tile's content, as a clickable thing", () => {
    const rule = THE_BADGE_STYLE.slice(0, THE_BADGE_STYLE.indexOf("}") + 1);

    expect(rule).toMatch(/^\.almost-guide-badge\{/u);

    expect(rule).toContain("position:absolute;top:0;right:0;z-index:1;");
    expect(rule).toContain(`padding:${THE_PADDING}px ${THE_PADDING}px 9px 9px;`);
    expect(rule).toContain("cursor:pointer");
    expect(rule).not.toMatch(/bottom:|left:/u);
    expect(PILL_INSET_FROM_THE_TILE_IN_PIXELS).toBe(THE_PADDING);
  });

  it("rings the pill in cream for the keyboard's focus, in place of the badge's own outline", () => {
    expect(ruleOf(".almost-guide-badge:focus-visible")).toBe("}.almost-guide-badge:focus-visible{outline:none}");
    expect(ruleOf(".almost-guide-badge:focus-visible .almost-guide-badge-pill")).toBe(
      "}.almost-guide-badge:focus-visible .almost-guide-badge-pill{outline:2px solid #efe6d0;outline-offset:2px}",
    );
  });

  it("rounds the pill and fades its gold in, never wrapping the word", () => {
    expect(ruleOf(".almost-guide-badge-pill")).toContain("border-radius:4px;white-space:nowrap;transition:border-color .12s,box-shadow .12s}");
  });

  it("draws the tooltip as mobalytics draws its own over Trade, centred four pixels above the pill, never in the pointer's way", () => {
    expect(ruleOf(".almost-guide-badge-tooltip")).toBe(
      "}.almost-guide-badge-tooltip{position:absolute;left:50%;bottom:calc(100% + 4px);transform:translateX(-50%);display:none;" +
        "padding:4px 8px;border-radius:6px;background:rgb(84 78 122);color:#fff;" +
        "font:400 12px/20px Roboto,sans-serif;letter-spacing:normal;white-space:nowrap;pointer-events:none}",
    );
    expect(ruleOf(".almost-guide-badge-pill")).toMatch(/^\}\.almost-guide-badge-pill\{position:relative;/u);
  });

  it("ends the word four pixels short of the pill's edge, which with the T's own room matches the room before the A", () => {
    expect(ruleOf(".almost-guide-badge-text")).toBe("}.almost-guide-badge-text{display:block;width:max-content;padding-right:4px}");
  });

  it("hides the lone A until the badge grows, then sets it two pixels in and tucks the word seven pixels under its tail", () => {
    expect(ruleOf(".almost-guide-badge-letter")).toBe("}.almost-guide-badge-letter{display:none;margin:0 -7px 0 2px}");
    expect(ruleOf(".almost-guide-badge-icon")).toBe("}.almost-guide-badge-icon{display:block;margin:0}");
  });

  it("gives the lone A, once grown, its own twenty-two pixels plus the two before it less the seven the word tucks under", () => {
    expect(GROWN_LETTER_A_IN_PIXELS).toBe(17);
  });

  it("lets the word inside keep its own width while the word around it is shut, so it can be measured before it opens", () => {
    expect(ruleOf(".almost-guide-badge-text")).toContain("width:max-content;");
  });

  it("swaps the A on its square for the lone A in a grown badge, whether its tile is pointed at or the badge has the keyboard", () => {
    expect(
      ruleOf(":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-icon,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-icon"),
    ).toContain("{display:none}");
    expect(
      ruleOf(
        ":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-letter,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-letter",
      ),
    ).toContain("{display:block}");
  });

  it("fills a grown pill with the site's page colour", () => {
    expect(
      ruleOf(":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-pill,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-pill"),
    ).toBe(
      "}:hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-pill,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-pill{background:#0b0a09}",
    );
  });

  it("draws both As at the site's largest mark, twenty-two pixels, with the word shut after them, read left to right", () => {
    expect(ruleOf(".almost-guide-badge-icon,.almost-guide-badge-letter")).toContain("width:22px;height:22px;");
    expect(ruleOf(".almost-guide-badge-word")).toContain("max-width:0;overflow:hidden;");
    expect(ruleOf(".almost-guide-badge-pill")).toContain("display:flex;align-items:center;");
    expect(THE_BADGE_STYLE).not.toContain("row-reverse");
  });

  it("opens the word only in a roomy badge, whether the pointer is on its tile or the keyboard on the badge", () => {
    expect(ruleOf(":hover>.almost-guide-badge.almost-guide-badge-roomy .almost-guide-badge-word,.almost-guide-badge.almost-guide-badge-roomy:focus-visible .almost-guide-badge-word")).toContain(
      "max-width:144px;",
    );
  });

  it("lights the pill in gold when the badge itself is pointed at, roomy or not", () => {
    expect(THE_BADGE_STYLE).toContain(".almost-guide-badge:hover .almost-guide-badge-pill,.almost-guide-badge:focus-visible .almost-guide-badge-pill,");
    expect(THE_BADGE_STYLE).toContain("{border-color:#c9a24a;box-shadow:0 0 12px rgb(201 162 74 / 45%)}");
  });

  it("shows the tooltip whenever the badge itself is pointed at or has the keyboard, roomy or not", () => {
    expect(THE_BADGE_STYLE).toContain(
      "}.almost-guide-badge:hover .almost-guide-badge-tooltip,.almost-guide-badge:focus-visible .almost-guide-badge-tooltip{display:block}",
    );
    expect(THE_BADGE_STYLE).not.toContain("caption");
  });

  it("opens the word at once for a player who asks for less motion", () => {
    expect(THE_BADGE_STYLE).toMatch(/@media \(prefers-reduced-motion:reduce\)\{[^}]*almost-guide-badge-word\{transition:none\}\}$/u);
  });

  it("names every class it styles under the badge's own prefix, so the guide's styles never reach them", () => {
    expect(Object.values(BADGE_CLASSES).every((name) => name.startsWith("almost-guide-badge"))).toBe(true);
  });
});
