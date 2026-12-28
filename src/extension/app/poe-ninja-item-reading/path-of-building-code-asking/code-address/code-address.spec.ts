import { describe, expect, it, vi } from "vitest";
import type { PageWindow } from "../../../almost-badges/models/page-window.ts";
import { ANSWER_FORMS } from "../models/answer-forms.ts";
import { codeAddressOf } from "./code-address.ts";


const THE_SITE = "https://a-builds-site-only-this-spec-names.test";

const A_CHARACTER = "/poe2/builds/a-league/character/an-account/a-character";

const THE_QUERY = "?account=an-account&name=a%20character&overview=a-league&timeMachine=";

const dataAt = (snapshot: string, query = THE_QUERY, site = THE_SITE): string => `${site}/api/protected/characters/poe2/builds/${snapshot}/character${query}`;

const codeAt = (snapshot: string, query = THE_QUERY): string => `${THE_SITE}/api/protected/characters/poe2/builds/${snapshot}/pob-export${query}`;

const viewAt = (pathname: string, asked: readonly string[] = []): PageWindow => {
  const getEntriesByType = vi.fn((type: string) => (type === "resource" ? asked.map((name) => ({ name })) : []));

  return { location: { origin: THE_SITE, pathname }, performance: { getEntriesByType } } as unknown as PageWindow;
};

describe("codeAddressOf", () => {
  describe("a shared build's page", () => {
    it.each(["/poe2/pob/a1b2c", "/poe2/pob/a1b2c/"])("gives the raw code of the build at %s, answered as text", (pathname) => {
      expect(codeAddressOf(viewAt(pathname))).toEqual({ href: `${THE_SITE}/poe2/pob/raw/a1b2c`, form: ANSWER_FORMS.text });
    });
  });

  describe("a character's page", () => {
    it("gives the code beside the data the page asked for, for the same character, answered as JSON", () => {
      expect(codeAddressOf(viewAt(A_CHARACTER, [`${THE_SITE}/a-script.js`, dataAt("a-snapshot"), `${THE_SITE}/a-picture.png`]))).toEqual({
        href: codeAt("a-snapshot"),
        form: ANSWER_FORMS.json,
      });
    });

    it("takes the data asked for last", () => {
      expect(codeAddressOf(viewAt(A_CHARACTER, [dataAt("the-first"), dataAt("the-last", "?timeMachine=week-1")]))?.href).toBe(codeAt("the-last", "?timeMachine=week-1"));
    });

    it("gives nothing before the page has its data", () => {
      expect(codeAddressOf(viewAt(A_CHARACTER, [`${THE_SITE}/a-script.js`]))).toBeNull();
    });

    it.each([
      ["another site's", dataAt("a-snapshot", THE_QUERY, "https://an-other-site.test")],
      ["a longer path's", `${THE_SITE}/api/protected/characters/poe2/builds/a-snapshot/character/more`],
      ["a path further in", `${THE_SITE}/in/api/protected/characters/poe2/builds/a-snapshot/character`],
      ["the first game's", `${THE_SITE}/api/protected/characters/poe1/builds/a-snapshot/character`],
    ])("does not take %s data for the character's", (_, asked) => {
      expect(codeAddressOf(viewAt(A_CHARACTER, [asked]))).toBeNull();
    });
  });
});
