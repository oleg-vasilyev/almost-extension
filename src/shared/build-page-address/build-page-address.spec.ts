import { beforeEach, describe, expect, it, vi } from "vitest";
import { FragmentPairsStub } from "../fragment-pairs/fragment-pairs.stub.ts";
import { BADGED_ITEM_KINDS } from "../models/badged-item.ts";


const fragmentPairs = new FragmentPairsStub();

vi.mock("../fragment-pairs/fragment-pairs.ts", () => fragmentPairs.module);

const { buildPageAddressFor, buildPageHandOverOf } = await import("./build-page-address.ts");

const THE_SITE = "http://127.0.0.1:4300";

const A_CODE = "eNrtXV+z/2+1abQ==";

const A_SLOT = "Weapon 1 Swap";

const A_LABEL = "From Nothing Diamond";

const A_FRAGMENT = "#a fragment the address holds";

const THE_WRITTEN_FRAGMENT = "#a fragment fragmentOfPairs wrote";

beforeEach(() => {
  vi.clearAllMocks();
  fragmentPairs.fragmentOfPairsSpy.mockReturnValue(THE_WRITTEN_FRAGMENT);
  fragmentPairs.readsPairs({});
});

describe("buildPageAddressFor", () => {
  it("opens the site's build page with the code, then a gear item's slot, after the #", () => {
    const address = buildPageAddressFor(THE_SITE, { code: A_CODE, item: { kind: BADGED_ITEM_KINDS.slot, slot: A_SLOT } });

    expect(fragmentPairs.fragmentOfPairsSpy).toHaveBeenCalledWith([
      ["build", A_CODE],
      ["slot", A_SLOT],
    ]);
    expect(address).toBe(`${THE_SITE}/from-pob-code${THE_WRITTEN_FRAGMENT}`);
  });

  it("names a jewel by its label under the jewel key", () => {
    buildPageAddressFor(THE_SITE, { code: A_CODE, item: { kind: BADGED_ITEM_KINDS.jewel, label: A_LABEL } });

    expect(fragmentPairs.fragmentOfPairsSpy).toHaveBeenCalledWith([
      ["build", A_CODE],
      ["jewel", A_LABEL],
    ]);
  });
});

describe("buildPageHandOverOf", () => {
  it("reads the code and a gear item's slot", () => {
    fragmentPairs.readsPairs({ build: A_CODE, slot: A_SLOT });

    expect(buildPageHandOverOf(A_FRAGMENT)).toStrictEqual({ code: A_CODE, item: { kind: BADGED_ITEM_KINDS.slot, slot: A_SLOT } });
    expect(fragmentPairs.pairsOfFragmentSpy).toHaveBeenCalledWith(A_FRAGMENT);
  });

  it("reads the code and a jewel's label", () => {
    fragmentPairs.readsPairs({ build: A_CODE, jewel: A_LABEL });

    expect(buildPageHandOverOf(A_FRAGMENT)).toStrictEqual({ code: A_CODE, item: { kind: BADGED_ITEM_KINDS.jewel, label: A_LABEL } });
  });

  it("reads the code beside a slot when the jewel is named but empty", () => {
    fragmentPairs.readsPairs({ build: A_CODE, slot: A_SLOT, jewel: "" });

    expect(buildPageHandOverOf(A_FRAGMENT)?.item).toStrictEqual({ kind: BADGED_ITEM_KINDS.slot, slot: A_SLOT });
  });

  it("reads the code beside a jewel when the slot is named but empty", () => {
    fragmentPairs.readsPairs({ build: A_CODE, slot: "", jewel: A_LABEL });

    expect(buildPageHandOverOf(A_FRAGMENT)?.item).toStrictEqual({ kind: BADGED_ITEM_KINDS.jewel, label: A_LABEL });
  });

  it.each([
    ["no pair", {}],
    ["a code alone, the item finder's own hand-over", { build: A_CODE }],
    ["no code", { slot: A_SLOT }],
    ["an empty code", { build: "", slot: A_SLOT }],
    ["both a slot and a jewel", { build: A_CODE, slot: A_SLOT, jewel: A_LABEL }],
    ["an empty slot and an empty jewel", { build: A_CODE, slot: "", jewel: "" }],
  ])("reads nothing from %s", (_case, pairs: Readonly<Record<string, string>>) => {
    fragmentPairs.readsPairs(pairs);

    expect(buildPageHandOverOf(A_FRAGMENT)).toBeNull();
  });
});
