import { beforeEach, describe, expect, it, vi } from "vitest";
import { Trade2BridgeReadingStub } from "@almost/shared/trade2-bridge-reading/trade2-bridge-reading.stub.ts";
import { TRADE2_FAILURES, TRADE2_REQUEST_KINDS, type Trade2Answer, type Trade2Request } from "@almost/shared/models/trade2-bridge-messages.ts";


const guards = new Trade2BridgeReadingStub();

const fetcher = vi.fn<typeof fetch>();

const reply = vi.fn<(answer: Trade2Answer) => void>();

const holdsTheHost = vi.fn<(origin: string) => Promise<boolean>>();

vi.mock("@almost/shared/trade2-bridge-reading/trade2-bridge-reading.ts", () => guards.module);

const { answerTrade2 } = await import("./trade2-call.ts");


const A_LEAGUE = "Rise of the Abyssal/HC";

const A_LEAGUE_ENCODED = "Rise%20of%20the%20Abyssal%2FHC";

const A_BODY = { query: { status: { option: "securable" } }, sort: { price: "asc" } };

const A_SEARCH_ID = "Ab3_-xZ9";

const SOME_LISTING_IDS = ["2b4996a7", "9f7135af", "c0ffee01"];

const A_FETCH_TAKES_AT_MOST = 10;

const ONE_TOO_MANY = A_FETCH_TAKES_AT_MOST + 1;

const A_STATUS = 207;

const FORBIDDEN = 403;

const TOO_MANY_REQUESTS = 429;

const BROKEN = 500;

const A_REPLY_BODY = { id: A_SEARCH_ID, total: 6, result: SOME_LISTING_IDS };

const ONCE = 1;

const THE_NEXT_TASK = 0;

const settled = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, THE_NEXT_TASK);
  });
};

const A_MESSAGE = { type: "anything the page sent", nonce: 7 };

const asked = (request: Trade2Request): Promise<Trade2Answer> => {
  guards.request(request);

  const answered = new Promise<Trade2Answer>((resolve) => {
    reply.mockImplementationOnce(resolve);
  });

  answerTrade2(A_MESSAGE, reply, fetcher, holdsTheHost);

  return answered;
};

const A_SEARCH: Trade2Request = { kind: TRADE2_REQUEST_KINDS.search, league: A_LEAGUE, body: A_BODY };

const A_FETCH: Trade2Request = { kind: TRADE2_REQUEST_KINDS.fetch, searchId: A_SEARCH_ID, listingIds: SOME_LISTING_IDS };

const THE_ELEMENTAL_TOTAL = "pseudo.pseudo_total_elemental_resistance";

const THE_CHAOS_TOTAL = "pseudo.pseudo_total_chaos_resistance";

const fetchWithTotalsOf = (
  pseudos: readonly string[],
  listingIds: readonly string[] = SOME_LISTING_IDS,
  searchId = A_SEARCH_ID
): Trade2Request => ({ kind: TRADE2_REQUEST_KINDS.fetchWithTotals, searchId, listingIds, pseudos });

const A_STATIC: Trade2Request = { kind: TRADE2_REQUEST_KINDS.static };

const THE_LEAGUES_REQUEST: Trade2Request = { kind: TRADE2_REQUEST_KINDS.leagues };

const AN_HOUR = 1793458800;

const AN_EXCHANGE_HOUR: Trade2Request = { kind: TRADE2_REQUEST_KINDS.currencyExchange, hour: AN_HOUR };

const A_HIDEOUT_TOKEN = "eyJ0eXAi_J9.eyJpc3M-iOiJ.prc3xzPl";

const travelWith = (token: string): Trade2Request => ({ kind: TRADE2_REQUEST_KINDS.travel, token });

const REFUSED = { ok: false, failure: TRADE2_FAILURES.refused };

const listingIdsOf = (count: number): readonly string[] =>
  Array.from({ length: count }, (_, index) => `abc${index.toString(16)}`);

const fetchOf = (listingIds: readonly string[], searchId = A_SEARCH_ID): Trade2Request => ({
  kind: TRADE2_REQUEST_KINDS.fetch,
  searchId,
  listingIds,
});

const answering = (status: number, text: string, headers: Record<string, string> = {}): void => {
  fetcher.mockResolvedValue(new Response(text, { status, headers }));
};

beforeEach(() => {
  vi.clearAllMocks();
  guards.request(null);
  answering(A_STATUS, JSON.stringify(A_REPLY_BODY));
  holdsTheHost.mockResolvedValue(true);
});

describe("answerTrade2, given a trade2 request", () => {
  describe("the call it makes", () => {
    it("posts a search to the league's search address, with the player's session and the body as JSON, asking in English as the trade page does whatever the browser speaks", async () => {
      await asked(A_SEARCH);

      expect(fetcher).toHaveBeenCalledExactlyOnceWith(
        `https://pathofexile2.com/api/trade/search/poe2/${A_LEAGUE_ENCODED}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json", accept: "application/json", "accept-language": "en-US" },
          body: JSON.stringify(A_BODY),
        }
      );
    });

    it("gets a fetch of the listings joined by commas, under the search it came from, with the player's session", async () => {
      await asked(A_FETCH);

      expect(fetcher).toHaveBeenCalledExactlyOnceWith(
        `https://pathofexile2.com/api/trade/fetch/${SOME_LISTING_IDS.join(",")}?query=${A_SEARCH_ID}&realm=poe2`,
        {
          method: "GET",
          credentials: "include",
          headers: { "content-type": "application/json", accept: "application/json", "accept-language": "en-US" },
        }
      );
    });

    it("gets a fetch with totals at the plain fetch's address, asking for each pseudo total in the order given", async () => {
      await asked(fetchWithTotalsOf([THE_ELEMENTAL_TOTAL, THE_CHAOS_TOTAL]));

      expect(fetcher).toHaveBeenCalledExactlyOnceWith(
        `https://pathofexile2.com/api/trade/fetch/${SOME_LISTING_IDS.join(",")}?query=${A_SEARCH_ID}&realm=poe2&pseudos[]=${THE_ELEMENTAL_TOTAL}&pseudos[]=${THE_CHAOS_TOTAL}`,
        {
          method: "GET",
          credentials: "include",
          headers: { "content-type": "application/json", accept: "application/json", "accept-language": "en-US" },
        }
      );
    });

    it("gets a fetch with totals asking for one pseudo total with a single parameter", async () => {
      await asked(fetchWithTotalsOf([THE_CHAOS_TOTAL]));

      expect(fetcher).toHaveBeenCalledExactlyOnceWith(
        `https://pathofexile2.com/api/trade/fetch/${SOME_LISTING_IDS.join(",")}?query=${A_SEARCH_ID}&realm=poe2&pseudos[]=${THE_CHAOS_TOTAL}`,
        expect.anything()
      );
    });

    it("lets a fetch with totals carry exactly as many listings as trade2 takes at once", async () => {
      await asked(fetchWithTotalsOf([THE_ELEMENTAL_TOTAL], listingIdsOf(A_FETCH_TAKES_AT_MOST)));

      expect(fetcher).toHaveBeenCalledTimes(ONCE);
    });

    it("gets the static data from its address, with the player's session", async () => {
      await asked(A_STATIC);

      expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://pathofexile2.com/api/trade/data/static", {
        method: "GET",
        credentials: "include",
        headers: { "content-type": "application/json", accept: "application/json", "accept-language": "en-US" },
      });
    });

    it("gets the list of leagues from the older address, which answers it to a request not the trade page's own, with the player's session", async () => {
      await asked(THE_LEAGUES_REQUEST);

      expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://www.pathofexile.com/api/trade2/data/leagues", {
        method: "GET",
        credentials: "include",
        headers: { "content-type": "application/json", accept: "application/json", "accept-language": "en-US" },
      });
    });

    it("posts a travel's token to the whisper address the way the trade site's own page does, with the player's session", async () => {
      await asked(travelWith(A_HIDEOUT_TOKEN));

      expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://pathofexile2.com/api/trade/whisper", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json", accept: "application/json", "accept-language": "en-US", "x-requested-with": "XMLHttpRequest" },
        body: JSON.stringify({ token: A_HIDEOUT_TOKEN }),
      });
    });

    it("gets one hour of the game's currency exchange from Grinding Gear Games' CDN, with no session", async () => {
      await asked(AN_EXCHANGE_HOUR);

      expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://web.poecdn.com/api/currency-exchange/poe2/1793458800", {
        method: "GET",
        credentials: "omit",
        headers: { accept: "application/json" },
      });
    });

    it("lets a fetch carry exactly as many listings as trade2 takes at once", async () => {
      await asked(fetchOf(listingIdsOf(A_FETCH_TAKES_AT_MOST)));

      expect(fetcher).toHaveBeenCalledTimes(ONCE);
    });
  });

  describe("the reply it hands back", () => {
    it("carries the status, only what trade2 says about its limits, and the parsed body", async () => {
      answering(A_STATUS, JSON.stringify(A_REPLY_BODY), {
        "x-rate-limit-ip": "5:10:60",
        "x-rate-limit-ip-state": "1:10:0",
        "retry-after": "60",
        date: "Mon, 29 Sep 2026 10:00:00 GMT",
        "content-type": "application/json",
        "x-retry-after-hint": "5",
        "cf-x-rate-limit-ip": "1:1:1",
        "retry-after-ms": "5000",
      });

      const answer = await asked(A_SEARCH);

      expect(answer).toEqual({
        ok: true,
        reply: {
          status: A_STATUS,
          rateLimits: { "x-rate-limit-ip": "5:10:60", "x-rate-limit-ip-state": "1:10:0", "retry-after": "60" },
          body: A_REPLY_BODY,
        },
      });
    });

    it("hands back null for a body that is not JSON", async () => {
      answering(A_STATUS, "<html>Cloudflare</html>");

      const answer = await asked(A_SEARCH);

      expect(answer).toEqual({ ok: true, reply: { status: A_STATUS, rateLimits: {}, body: null } });
    });

    it.each([FORBIDDEN, TOO_MANY_REQUESTS, BROKEN])(
      "hands back a %i as an answer, since judging trade2's status is the site's job",
      async (status) => {
        answering(status, JSON.stringify(A_REPLY_BODY));

        const answer = await asked(A_FETCH);

        expect(answer).toEqual({ ok: true, reply: { status, rateLimits: {}, body: A_REPLY_BODY } });
      }
    );

    it("says trade2 was unreachable when the fetcher rejects", async () => {
      fetcher.mockRejectedValue(new TypeError("Failed to fetch"));

      const answer = await asked(A_SEARCH);

      expect(answer).toEqual({ ok: false, failure: TRADE2_FAILURES.unreachable });
    });

    it.each([
      { what: "a search", request: A_SEARCH },
      { what: "a fetch", request: A_FETCH },
      { what: "the static data", request: A_STATIC },
    ] satisfies readonly { what: string; request: Trade2Request }[])(
      "says pathofexile2.com was withheld when $what fails and the browser holds no access to it",
      async ({ request }) => {
        fetcher.mockRejectedValue(new TypeError("Failed to fetch"));
        holdsTheHost.mockResolvedValue(false);

        const answer = await asked(request);

        expect(answer).toEqual({ ok: false, failure: TRADE2_FAILURES.noAccess });
        expect(holdsTheHost).toHaveBeenCalledExactlyOnceWith("https://pathofexile2.com");
      }
    );

    it.each([
      { what: "the leagues", request: THE_LEAGUES_REQUEST },
      { what: "an exchange hour", request: AN_EXCHANGE_HOUR },
    ] satisfies readonly { what: string; request: Trade2Request }[])(
      "says $what was unreachable without asking about a host the site's lines never name",
      async ({ request }) => {
        fetcher.mockRejectedValue(new TypeError("Failed to fetch"));
        holdsTheHost.mockResolvedValue(false);

        const answer = await asked(request);

        expect(answer).toEqual({ ok: false, failure: TRADE2_FAILURES.unreachable });
        expect(holdsTheHost).not.toHaveBeenCalled();
      }
    );

    it("says trade2 was unreachable when the browser cannot tell whether it holds the host", async () => {
      fetcher.mockRejectedValue(new TypeError("Failed to fetch"));
      holdsTheHost.mockRejectedValue(new Error("No permissions API here"));

      const answer = await asked(A_SEARCH);

      expect(answer).toEqual({ ok: false, failure: TRADE2_FAILURES.unreachable });
    });

    it("asks nothing about the host when trade2 answers", async () => {
      await asked(A_SEARCH);

      expect(holdsTheHost).not.toHaveBeenCalled();
    });
  });

  describe("what it refuses without calling trade2", () => {
    it.each([
      { what: "a search with no league", request: { ...A_SEARCH, league: "" } },
      { what: "a fetch of no listings", request: fetchOf([]) },
      { what: "a fetch of more listings than trade2 takes at once", request: fetchOf(listingIdsOf(ONE_TOO_MANY)) },
      { what: "a listing id in upper case", request: fetchOf(["2b4996a7", "9F7135AF"]) },
      { what: "a listing id that is not hex", request: fetchOf(["2b4996a7", "9f7135ag"]) },
      { what: "a listing id that is empty", request: fetchOf([""]) },
      { what: "a listing id carrying a path", request: fetchOf(["2b4996a7/../x"]) },
      { what: "a listing id led by a path", request: fetchOf(["../2b4996a7"]) },
      { what: "a search id with a slash", request: fetchOf(SOME_LISTING_IDS, "Ab3/xZ9") },
      { what: "a search id with a plus", request: fetchOf(SOME_LISTING_IDS, "Ab3+xZ9") },
      { what: "a search id carrying a query", request: fetchOf(SOME_LISTING_IDS, "Ab3&realm=pc") },
      { what: "an empty search id", request: fetchOf(SOME_LISTING_IDS, "") },
      { what: "a fetch with totals of no listings", request: fetchWithTotalsOf([THE_ELEMENTAL_TOTAL], []) },
      { what: "a fetch with totals of more listings than trade2 takes at once", request: fetchWithTotalsOf([THE_ELEMENTAL_TOTAL], listingIdsOf(ONE_TOO_MANY)) },
      { what: "a fetch with totals of a listing id that is not hex", request: fetchWithTotalsOf([THE_ELEMENTAL_TOTAL], ["9f7135ag"]) },
      { what: "a fetch with totals under a search id carrying a query", request: fetchWithTotalsOf([THE_ELEMENTAL_TOTAL], SOME_LISTING_IDS, "Ab3&realm=pc") },
      { what: "a fetch with totals asking for no pseudo total", request: fetchWithTotalsOf([]) },
      { what: "a fetch with totals asking for a pseudo total carrying an ampersand", request: fetchWithTotalsOf([THE_ELEMENTAL_TOTAL, "pseudo.total&realm=pc"]) },
      { what: "a fetch with totals asking for a pseudo total carrying a hash", request: fetchWithTotalsOf(["pseudo.total#top"]) },
      { what: "a fetch with totals asking for a pseudo total carrying an equals sign", request: fetchWithTotalsOf(["pseudo.a=b"]) },
      { what: "a fetch with totals asking for a stat id without the pseudo prefix", request: fetchWithTotalsOf(["explicit.stat_2231156303"]) },
      { what: "a fetch with totals asking for a pseudo total in upper case", request: fetchWithTotalsOf(["pseudo.Total"]) },
      { what: "a fetch with totals asking for a pseudo total led by a query", request: fetchWithTotalsOf(["x&pseudo.total"]) },
      { what: "a fetch with totals asking for an empty pseudo total", request: fetchWithTotalsOf([""]) },
      { what: "an empty hideout token", request: travelWith("") },
      { what: "a hideout token of two parts", request: travelWith("eyJ0eXAi.eyJpc3Mi") },
      { what: "a hideout token of four parts", request: travelWith(`${A_HIDEOUT_TOKEN}.x`) },
      { what: "a hideout token with an empty part", request: travelWith("eyJ0eXAi..prc3xzPl") },
      { what: "a hideout token carrying a quote", request: travelWith(`${A_HIDEOUT_TOKEN}"`) },
      { what: "a hideout token led by a space", request: travelWith(` ${A_HIDEOUT_TOKEN}`) },
      { what: "a hideout token ending in a line break", request: travelWith(`${A_HIDEOUT_TOKEN}\n`) },
    ] satisfies readonly { what: string; request: Trade2Request }[])("refuses $what", async ({ request }) => {
      const answer = await asked(request);

      expect(answer).toEqual(REFUSED);
      expect(fetcher).not.toHaveBeenCalled();
    });
  });
});

describe("answerTrade2", () => {
  it("leaves a message that is no request to somebody else, without calling trade2", () => {
    const answered = answerTrade2(A_MESSAGE, reply, fetcher, holdsTheHost);

    expect(answered).toBe(false);
    expect(guards.trade2RequestOfSpy).toHaveBeenCalledExactlyOnceWith(A_MESSAGE);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("takes a request on, and replies with trade2's answer once it arrives", async () => {
    guards.request(A_SEARCH);

    const answered = answerTrade2(A_MESSAGE, reply, fetcher, holdsTheHost);

    expect(answered).toBe(true);
    expect(guards.trade2RequestOfSpy).toHaveBeenCalledExactlyOnceWith(A_MESSAGE);

    await settled();

    expect(reply).toHaveBeenCalledTimes(ONCE);

    expect(reply).toHaveBeenCalledWith({ ok: true, reply: { status: A_STATUS, rateLimits: {}, body: A_REPLY_BODY } });
    expect(fetcher).toHaveBeenCalledWith(
      `https://pathofexile2.com/api/trade/search/poe2/${A_LEAGUE_ENCODED}`,
      expect.anything()
    );
  });
});
