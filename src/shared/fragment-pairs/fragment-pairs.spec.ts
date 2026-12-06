import { describe, expect, it } from "vitest";
import { fragmentOfPairs, pairsOfFragment } from "./fragment-pairs.ts";


const A_CODE = "eNrtXV+z/2+1abQ==";

const A_SLOT = "Weapon 1 Swap";

describe("fragmentOfPairs", () => {
  it("writes each pair as key=value after a #, the pairs joined by & in the order given", () => {
    expect(
      fragmentOfPairs([
        ["slot", "Ring"],
        ["set", "2"],
      ]),
    ).toBe("#slot=Ring&set=2");
  });

  it("escapes each value whole, so a code holding + and / and a slot holding a space survive the trip", () => {
    expect(
      fragmentOfPairs([
        ["build", A_CODE],
        ["slot", A_SLOT],
      ]),
    ).toBe(`#build=${encodeURIComponent(A_CODE)}&slot=${encodeURIComponent(A_SLOT)}`);
  });

  it("leaves no character of a value that would start another pair or another fragment", () => {
    const written = fragmentOfPairs([
      ["jewel", "a&b=c"],
      ["build", "#1"],
    ]);

    expect(written.slice(1).split("&").map((pair) => pair.split("=")[0])).toStrictEqual(["jewel", "build"]);
    expect(written.slice(1)).not.toMatch(/[#+/ ]/u);
  });

  it("writes a bare # for no pairs", () => {
    expect(fragmentOfPairs([])).toBe("#");
  });
});

describe("pairsOfFragment", () => {
  it("reads back what fragmentOfPairs wrote", () => {
    const pairs = [
      ["build", A_CODE],
      ["jewel", "From Nothing Diamond"],
    ] as const;

    expect([...pairsOfFragment(fragmentOfPairs(pairs))]).toStrictEqual(pairs);
  });

  it("reads a fragment written without its # too", () => {
    expect(pairsOfFragment("slot=Ring&set=2").get("set")).toBe("2");
  });

  it("reads a + as a +, never as a space, as the router hands a decoded and re-encoded fragment back", () => {
    expect(pairsOfFragment(`#build=${encodeURI(A_CODE)}`).get("build")).toBe(A_CODE);
  });

  it("reads a value that will not decode as empty, keeping its key", () => {
    expect(pairsOfFragment("#build=%E0%A4%A&slot=Ring").get("build")).toBe("");
  });

  it("skips a piece with no =, reading the rest", () => {
    expect([...pairsOfFragment("#lonely&slot=Ring")]).toStrictEqual([["slot", "Ring"]]);
  });

  it("splits a pair at its first =, so a value may hold one", () => {
    expect(pairsOfFragment("#build=a=b").get("build")).toBe("a=b");
  });

  it("keeps the last value of a key named twice", () => {
    expect(pairsOfFragment("#slot=Ring&slot=Belt").get("slot")).toBe("Belt");
  });

  it("reads nothing from no fragment", () => {
    expect(pairsOfFragment("").size).toBe(0);
  });
});
