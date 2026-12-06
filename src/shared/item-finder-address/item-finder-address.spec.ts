import { beforeEach, describe, expect, it, vi } from "vitest";
import { FragmentPairsStub } from "../fragment-pairs/fragment-pairs.stub.ts";


const fragmentPairs = new FragmentPairsStub();

vi.mock("../fragment-pairs/fragment-pairs.ts", () => fragmentPairs.module);

const { THE_TRADE_LINK_PARAMETER, buildFragmentFor, buildFragmentOf, itemFinderAddressFor, pathOfBuildingCodeFragmentFor, pathOfBuildingCodeFragmentOf } =
  await import("./item-finder-address.ts");

const THE_SITE = "http://127.0.0.1:4300";

const A_CODE = "eNrtXV+z/2+1abQ==";

const A_SLOT = "Weapon 1";

const A_SET = "2";

const A_FRAGMENT = "#a fragment the address holds";

const THE_WRITTEN_FRAGMENT = "#a fragment fragmentOfPairs wrote";

const A_GUIDES_LINK = 'https://www.pathofexile.com/trade2/search/Forbidden%20Rites?q={"query":{"name":"a & b"}}';

beforeEach(() => {
  vi.clearAllMocks();
  fragmentPairs.fragmentOfPairsSpy.mockReturnValue(THE_WRITTEN_FRAGMENT);
  fragmentPairs.readsPairs({});
});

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
  it("writes the slot, the set and the build in that order, so a cut address loses the code first", () => {
    const written = buildFragmentFor({ slot: A_SLOT, set: A_SET, build: A_CODE });

    expect(fragmentPairs.fragmentOfPairsSpy).toHaveBeenCalledWith([
      ["slot", A_SLOT],
      ["set", A_SET],
      ["build", A_CODE],
    ]);
    expect(written).toBe(THE_WRITTEN_FRAGMENT);
  });
});

describe("buildFragmentOf", () => {
  it("reads the slot, the set and the build from the fragment's pairs", () => {
    fragmentPairs.readsPairs({ slot: A_SLOT, set: A_SET, build: A_CODE });

    expect(buildFragmentOf(A_FRAGMENT)).toStrictEqual({ slot: A_SLOT, set: A_SET, build: A_CODE });
    expect(fragmentPairs.pairsOfFragmentSpy).toHaveBeenCalledWith(A_FRAGMENT);
  });

  it.each([
    ["no pair", {}],
    ["no slot", { set: A_SET, build: A_CODE }],
    ["no set", { slot: A_SLOT, build: A_CODE }],
    ["no build", { slot: A_SLOT, set: A_SET }],
    ["an empty slot", { slot: "", set: A_SET, build: A_CODE }],
    ["an empty set", { slot: A_SLOT, set: "", build: A_CODE }],
    ["an empty build", { slot: A_SLOT, set: A_SET, build: "" }],
  ])("reads nothing from %s", (_case, pairs: Readonly<Record<string, string>>) => {
    fragmentPairs.readsPairs(pairs);

    expect(buildFragmentOf(A_FRAGMENT)).toBeNull();
  });
});

describe("pathOfBuildingCodeFragmentFor", () => {
  it("writes the code alone under the build key", () => {
    const written = pathOfBuildingCodeFragmentFor(A_CODE);

    expect(fragmentPairs.fragmentOfPairsSpy).toHaveBeenCalledWith([["build", A_CODE]]);
    expect(written).toBe(THE_WRITTEN_FRAGMENT);
  });
});

describe("pathOfBuildingCodeFragmentOf", () => {
  it("reads the code of a fragment that names the build alone", () => {
    fragmentPairs.readsPairs({ build: A_CODE });

    expect(pathOfBuildingCodeFragmentOf(A_FRAGMENT)).toBe(A_CODE);
    expect(fragmentPairs.pairsOfFragmentSpy).toHaveBeenCalledWith(A_FRAGMENT);
  });

  it("reads the code of a fragment that names a slot without a set", () => {
    fragmentPairs.readsPairs({ slot: A_SLOT, build: A_CODE });

    expect(pathOfBuildingCodeFragmentOf(A_FRAGMENT)).toBe(A_CODE);
  });

  it.each([
    ["no build", { slot: A_SLOT, set: A_SET }],
    ["an empty build", { build: "" }],
  ])("reads nothing from %s", (_case, pairs: Readonly<Record<string, string>>) => {
    fragmentPairs.readsPairs(pairs);

    expect(pathOfBuildingCodeFragmentOf(A_FRAGMENT)).toBeNull();
  });

  it("reads nothing from a whole mark, whose slot buildFragmentOf opens instead", () => {
    fragmentPairs.readsPairs({ slot: A_SLOT, set: A_SET, build: A_CODE });

    expect(pathOfBuildingCodeFragmentOf(A_FRAGMENT)).toBeNull();
  });
});
