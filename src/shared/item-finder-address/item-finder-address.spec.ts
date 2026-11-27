import { describe, expect, it } from "vitest";
import {
  type BuildFragment,
  THE_TRADE_LINK_PARAMETER,
  buildFragmentFor,
  buildFragmentOf,
  itemFinderAddressFor,
  pathOfBuildingCodeFragmentFor,
  pathOfBuildingCodeFragmentOf,
} from "./item-finder-address.ts";


const THE_SITE = "http://127.0.0.1:4300";

const A_CODE = "eNrtXV+z/2+1abQ==";

const A_BUILD_FRAGMENT: BuildFragment = { slot: "Weapon 1", set: "2", build: A_CODE };

const A_GUIDES_LINK = 'https://www.pathofexile.com/trade2/search/Forbidden%20Rites?q={"query":{"name":"a & b"}}';

describe("THE_TRADE_LINK_PARAMETER", () => {
  it("is trade, the parameter the site reads a raw trade link from", () => {
    expect(THE_TRADE_LINK_PARAMETER).toBe("trade");
  });
});

describe("itemFinderAddressFor", () => {
  it("puts the trade link in the site's address under the trade parameter", () => {
    expect(itemFinderAddressFor(THE_SITE, A_GUIDES_LINK)).toBe(`${THE_SITE}/?trade=${encodeURIComponent(A_GUIDES_LINK)}`);
  });

  it("escapes the link whole, so no character of it starts another parameter and it reads back as it was given", () => {
    const [before, escaped = ""] = itemFinderAddressFor(THE_SITE, A_GUIDES_LINK).split("?trade=");

    expect(before).toBe(`${THE_SITE}/`);
    expect(escaped).not.toMatch(/[&?=#]/u);
    expect(decodeURIComponent(escaped)).toBe(A_GUIDES_LINK);
  });
});

describe("buildFragmentFor", () => {
  it("writes the slot, the set and the build in that order, so a cut address loses the code first, each escaped whole", () => {
    expect(buildFragmentFor(A_BUILD_FRAGMENT)).toBe(`#slot=${encodeURIComponent("Weapon 1")}&set=2&build=${encodeURIComponent(A_CODE)}`);
  });

  it("leaves no character of a value that would start another pair or another fragment", () => {
    const written = buildFragmentFor({ slot: "a&b=c", set: "#1", build: A_CODE });

    expect(written.slice(1).split("&").map((pair) => pair.split("=")[0])).toStrictEqual(["slot", "set", "build"]);
    expect(written.slice(1)).not.toMatch(/[#+/]/u);
  });
});

describe("buildFragmentOf", () => {
  it("reads back what buildFragmentFor wrote, a code holding + and / included", () => {
    expect(buildFragmentOf(buildFragmentFor(A_BUILD_FRAGMENT))).toStrictEqual(A_BUILD_FRAGMENT);
  });

  it("reads a + as a +, never as a space, as the router hands a decoded and re-encoded fragment back", () => {
    expect(buildFragmentOf(`#slot=Ring%201&set=1&build=${encodeURI(A_CODE)}`)?.build).toBe(A_CODE);
  });

  it("reads a fragment written without its # too", () => {
    expect(buildFragmentOf(buildFragmentFor(A_BUILD_FRAGMENT).slice(1))).toStrictEqual(A_BUILD_FRAGMENT);
  });

  it.each([
    ["no fragment", ""],
    ["no slot", "#set=2&build=abc"],
    ["no set", "#slot=Ring%201&build=abc"],
    ["no build", "#slot=Ring%201&set=2"],
    ["an empty build", "#slot=Ring%201&set=2&build="],
    ["a value that cannot be decoded", "#slot=Ring%201&set=2&build=%E0%A4%A"],
  ])("reads nothing from %s", (_case, fragment) => {
    expect(buildFragmentOf(fragment)).toBeNull();
  });
});

describe("pathOfBuildingCodeFragmentFor", () => {
  it("writes the code alone under the build key, escaped whole", () => {
    expect(pathOfBuildingCodeFragmentFor(A_CODE)).toBe(`#build=${encodeURIComponent(A_CODE)}`);
  });

  it("writes a fragment buildFragmentOf reads nothing from, so it never opens a slot", () => {
    expect(buildFragmentOf(pathOfBuildingCodeFragmentFor(A_CODE))).toBeNull();
  });
});

describe("pathOfBuildingCodeFragmentOf", () => {
  it("reads back what pathOfBuildingCodeFragmentFor wrote, a code holding + and / included", () => {
    expect(pathOfBuildingCodeFragmentOf(pathOfBuildingCodeFragmentFor(A_CODE))).toBe(A_CODE);
  });

  it("reads the code of a fragment that names a slot without a set", () => {
    expect(pathOfBuildingCodeFragmentOf(`#slot=Ring%201&build=${encodeURIComponent(A_CODE)}`)).toBe(A_CODE);
  });

  it.each([
    ["no fragment", ""],
    ["no build", "#slot=Ring%201&set=2"],
    ["an empty build", "#build="],
    ["a value that cannot be decoded", "#build=%E0%A4%A"],
  ])("reads nothing from %s", (_case, fragment) => {
    expect(pathOfBuildingCodeFragmentOf(fragment)).toBeNull();
  });

  it("reads nothing from a whole mark, whose slot buildFragmentOf opens instead", () => {
    expect(pathOfBuildingCodeFragmentOf(buildFragmentFor(A_BUILD_FRAGMENT))).toBeNull();
  });
});
