import { describe, expect, it } from "vitest";
import { THE_BADGE_ART, THE_LETTER_A_ART } from "./badge-art.ts";


const THE_SQUARE = '<rect width="32" height="32" rx="6" fill="#0b0a09"/>';

const THE_SQUARES_EDGE = '<rect x="1" y="1" width="30" height="30" rx="5" fill="none" stroke="#6e5a26"/>';

const THE_LETTERS_START = '<path fill="url(#gold)" d="M27.48 26.30';

const ONE_WHOLE_SVG = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 32 32">.*<\/svg>$/u;

describe("THE_BADGE_ART", () => {
  it("is one whole SVG of the logo, the gold A on its dark square", () => {
    expect(THE_BADGE_ART).toMatch(ONE_WHOLE_SVG);
    expect(THE_BADGE_ART).toMatch(
      /^<svg [^>]*><defs><linearGradient id="gold" x1="0" x2="0" y1="0" y2="1"><stop [^>]*\/><stop [^>]*\/><stop [^>]*\/><stop [^>]*\/><\/linearGradient><\/defs><rect /u,
    );
    expect(THE_BADGE_ART).toContain(`</linearGradient></defs>${THE_SQUARE}${THE_SQUARES_EDGE}${THE_LETTERS_START}`);
  });
});

describe("THE_LETTER_A_ART", () => {
  it("is the same gold A in the same frame, with no square behind it, so a word can follow it", () => {
    expect(THE_LETTER_A_ART).toMatch(ONE_WHOLE_SVG);
    expect(THE_LETTER_A_ART).toContain('<linearGradient id="gold"');
    expect(THE_LETTER_A_ART).toContain(THE_LETTERS_START);
    expect(THE_LETTER_A_ART).not.toContain("<rect");
    expect(THE_LETTER_A_ART).toBe(THE_BADGE_ART.replace(THE_SQUARE + THE_SQUARES_EDGE, ""));
  });
});
