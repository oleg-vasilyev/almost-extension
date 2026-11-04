import { describe, expect, it } from "vitest";
import { EXTENSION_MARK } from "./extension-mark-attribute.ts";


describe("EXTENSION_MARK", () => {
  it("is data-almost-extension=present on the page's root, the attribute the site looks for", () => {
    expect(EXTENSION_MARK).toEqual({ attribute: "almostExtension", present: "present" });
  });
});
