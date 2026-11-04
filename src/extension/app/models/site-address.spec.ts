import { describe, expect, it } from "vitest";
import { SITE_ADDRESS } from "./site-address.ts";


describe("SITE_ADDRESS", () => {
  it("is the released site's origin, with no path and no slash after it, so an address built on it reads the same from every build", () => {
    expect(SITE_ADDRESS).toBe("https://almost.trade");
  });
});
