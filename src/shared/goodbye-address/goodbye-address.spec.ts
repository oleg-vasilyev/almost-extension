import { describe, expect, it } from "vitest";
import { goodbyeAddressFor, isAnExtensionVersion } from "./goodbye-address.ts";


describe("goodbyeAddressFor", () => {
  it("opens the site's goodbye page with the version after the #", () => {
    expect(goodbyeAddressFor("http://127.0.0.1:4300", "7.8.9")).toBe("http://127.0.0.1:4300/goodbye#7.8.9");
  });
});

describe("isAnExtensionVersion", () => {
  it.each(["1", "1.2", "1.2.3", "1.2.3.4", "0.6.0", "65535.65535.65535.65535"])("takes %s, which a manifest may hold", (version) => {
    expect(isAnExtensionVersion(version)).toBe(true);
  });

  it.each([
    ["nothing", ""],
    ["a word", "version"],
    ["a fifth number", "1.2.3.4.5"],
    ["a number of six digits", "123456"],
    ["a later number of six digits", "1.123456"],
    ["a dot at the start", ".1"],
    ["a dot at the end", "1."],
    ["two dots together", "1..2"],
    ["a letter before", "v1.2.3"],
    ["a letter after", "1.2.3b"],
    ["another line after", "1.2.3\n<b>"],
    ["another line before", "a\n1.2.3"],
  ])("refuses %s", (_what, text) => {
    expect(isAnExtensionVersion(text)).toBe(false);
  });

  it("reads a version it built into an address back as one", () => {
    const address = goodbyeAddressFor("https://a-site.example", "10.20.30");

    expect(isAnExtensionVersion(address.slice(address.indexOf("#") + 1))).toBe(true);
  });
});
