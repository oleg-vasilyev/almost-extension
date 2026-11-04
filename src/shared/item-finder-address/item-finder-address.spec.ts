import { describe, expect, it } from "vitest";
import { THE_TRADE_LINK_PARAMETER, itemFinderAddressFor } from "./item-finder-address.ts";


const THE_SITE = "http://127.0.0.1:4300";

const A_GUIDES_LINK = 'https://www.pathofexile.com/trade2/search/Forbidden%20Rites?q={"query":{"name":"a & b"}}';

describe("THE_TRADE_LINK_PARAMETER", () => {
  it("is trade, the parameter the site reads a raw trade link from", () => {
    expect(THE_TRADE_LINK_PARAMETER).toBe("trade");
  });
});

describe("itemFinderAddressFor", () => {
  it("puts the trade link in the site's address under the trade parameter", () => {
    expect(itemFinderAddressFor(THE_SITE, A_GUIDES_LINK)).toBe(`${THE_SITE}/?trade=${encodeURIComponent(A_GUIDES_LINK)}`);
  });

  it("escapes the link whole, so no character of it starts another parameter and it reads back as it was given", () => {
    const [before, escaped = ""] = itemFinderAddressFor(THE_SITE, A_GUIDES_LINK).split("?trade=");

    expect(before).toBe(`${THE_SITE}/`);
    expect(escaped).not.toMatch(/[&?=#]/u);
    expect(decodeURIComponent(escaped)).toBe(A_GUIDES_LINK);
  });
});
