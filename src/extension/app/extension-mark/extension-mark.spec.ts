import { describe, expect, it } from "vitest";
import { markThePage } from "./extension-mark.ts";


describe("markThePage", () => {
  it("tells the page, in an attribute of its root, that the extension is there", () => {
    const page = { dataset: {} };

    markThePage(page);

    expect(page.dataset).toEqual({ almostExtension: "present" });
  });
});
