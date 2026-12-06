import { describe, expect, it } from "vitest";
import { markThePage } from "./extension-mark.ts";


const THE_OFFER_PAGE = "chrome-extension://an-id-only-this-spec-names/badge-offer.html";

describe("markThePage", () => {
  it("tells the page, in attributes of its root, that the extension is there and where its badge offer is drawn", () => {
    const page = { dataset: {} };

    markThePage(page, THE_OFFER_PAGE);

    expect(page.dataset).toEqual({ almostExtension: "present", almostBadgeOffer: THE_OFFER_PAGE });
  });

  it("names no badge offer when the build frames none, as Firefox's", () => {
    const page = { dataset: {} };

    markThePage(page, null);

    expect(page.dataset).toEqual({ almostExtension: "present" });
  });
});
