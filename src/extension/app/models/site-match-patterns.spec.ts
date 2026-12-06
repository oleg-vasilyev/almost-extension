import { describe, expect, it } from "vitest";
import { siteMatchPatternsFor } from "./site-match-patterns.ts";


describe("siteMatchPatternsFor", () => {
  it("gives the mode the store zip is built in, `store`, the released site alone", () => {
    expect(siteMatchPatternsFor("store")).toEqual(["https://almost.trade/*"]);
  });

  it.each(["development", "production"])("gives the %s mode the released site and the addresses the site is served at on this machine", (mode) => {
    expect(siteMatchPatternsFor(mode)).toEqual(["https://almost.trade/*", "http://localhost/*", "http://127.0.0.1:4300/*"]);
  });
});
