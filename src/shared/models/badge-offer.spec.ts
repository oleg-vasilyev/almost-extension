import { describe, expect, it } from "vitest";
import { BADGE_OFFER } from "./badge-offer.ts";


describe("BADGE_OFFER", () => {
  it("is data-almost-badge-offer on the page's root, the extension's /badge-offer.html, and the message its frame posts", () => {
    expect(BADGE_OFFER).toEqual({
      attribute: "almostBadgeOffer",
      page: "/badge-offer.html",
      drawnMessage: "almost-badge-offer-drawn",
    });
  });
});
