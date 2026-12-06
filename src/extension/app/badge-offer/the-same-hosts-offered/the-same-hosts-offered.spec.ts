import { describe, expect, it } from "vitest";
import { theSameHostsAreOffered } from "./the-same-hosts-offered.ts";


const FIRST = { key: "first" };

const SECOND = { key: "second" };

describe("theSameHostsAreOffered", () => {
  it("says no before anything was drawn, so the first draw always draws", () => {
    expect(theSameHostsAreOffered(null, [FIRST, SECOND])).toBe(false);
    expect(theSameHostsAreOffered(null, [])).toBe(false);
  });

  it("says yes for the same keys in the same order, so a second event for one change leaves the chip under the pointer", () => {
    expect(theSameHostsAreOffered(["first", "second"], [FIRST, SECOND])).toBe(true);
  });

  it("says yes when nothing was offered and nothing is", () => {
    expect(theSameHostsAreOffered([], [])).toBe(true);
  });

  it("says no when a host is gone or has come", () => {
    expect(theSameHostsAreOffered(["first", "second"], [FIRST])).toBe(false);
    expect(theSameHostsAreOffered(["first"], [FIRST, SECOND])).toBe(false);
    expect(theSameHostsAreOffered([], [FIRST])).toBe(false);
  });

  it("says no for the same hosts in another order and for another host of the same count", () => {
    expect(theSameHostsAreOffered(["first", "second"], [SECOND, FIRST])).toBe(false);
    expect(theSameHostsAreOffered(["first"], [SECOND])).toBe(false);
  });
});
