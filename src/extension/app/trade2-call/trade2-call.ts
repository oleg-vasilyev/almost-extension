import { trade2RequestOf } from "@almost/shared/trade2-bridge-reading/trade2-bridge-reading.ts";
import {
  A_FETCH_TAKES_AT_MOST,
  A_PSEUDO_STAT_ID,
  TRADE2_FAILURES,
  TRADE2_REQUEST_KINDS,
  type Trade2Answer,
  type Trade2Request,
} from "@almost/shared/models/trade2-bridge-messages.ts";


const TRADE2_ORIGIN = "https://www.pathofexile.com";

const THE_GAMES_CDN = "https://web.poecdn.com";

const callTrade2 = async (request: Trade2Request, fetcher: typeof fetch): Promise<Trade2Answer> => {
  const call = callOf(request);

  if (call === null) {
    return REFUSED;
  }

  try {
    const response = await fetcher(call.url, call.init);

    return {
      ok: true,
      reply: { status: response.status, rateLimits: rateLimitsOf(response.headers), body: bodyOf(await response.text()) },
    };
  } catch {
    return UNREACHABLE;
  }
};

export const answerTrade2 = (
  message: unknown,
  reply: (answer: Trade2Answer) => void,
  fetcher: typeof fetch
): boolean => {
  const request = trade2RequestOf(message);

  if (request === null) {
    return false;
  }

  void callTrade2(request, fetcher).then(reply);

  return true;
};

interface Call {
  readonly url: string;
  readonly init: RequestInit;
}

const REFUSED: Trade2Answer = { ok: false, failure: TRADE2_FAILURES.refused };

const UNREACHABLE: Trade2Answer = { ok: false, failure: TRADE2_FAILURES.unreachable };

const A_LISTING_ID = /^[0-9a-f]+$/;

const A_SEARCH_ID = /^[A-Za-z0-9_-]+$/;

const A_HIDEOUT_TOKEN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const WHAT_TRADE2_SAYS_ABOUT_ITS_LIMITS = /^(x-rate-limit-|retry-after$)/;

const THE_PLAYERS_SESSION: RequestCredentials = "include";

const NO_SESSION: RequestCredentials = "omit";

const JSON_BOTH_WAYS = { "content-type": "application/json", accept: "application/json" };

const AS_THE_TRADE_SITE_ASKS = { ...JSON_BOTH_WAYS, "x-requested-with": "XMLHttpRequest" };

const callOf = (request: Trade2Request): Call | null => {
  switch (request.kind) {
    case TRADE2_REQUEST_KINDS.search:
      return request.league === ""
        ? null
        : {
            url: `${TRADE2_ORIGIN}/api/trade2/search/poe2/${encodeURIComponent(request.league)}`,
            init: {
              method: "POST",
              credentials: THE_PLAYERS_SESSION,
              headers: JSON_BOTH_WAYS,
              body: JSON.stringify(request.body),
            },
          };

    case TRADE2_REQUEST_KINDS.fetch:
      return fetchable(request.searchId, request.listingIds)
        ? {
            url: `${TRADE2_ORIGIN}/api/trade2/fetch/${request.listingIds.join(",")}?query=${request.searchId}&realm=poe2`,
            init: { method: "GET", credentials: THE_PLAYERS_SESSION, headers: JSON_BOTH_WAYS },
          }
        : null;

    case TRADE2_REQUEST_KINDS.fetchWithTotals:
      return fetchable(request.searchId, request.listingIds) && askable(request.pseudos)
        ? {
            url: `${TRADE2_ORIGIN}/api/trade2/fetch/${request.listingIds.join(",")}?query=${request.searchId}&realm=poe2${request.pseudos.map((id) => `&pseudos[]=${id}`).join("")}`,
            init: { method: "GET", credentials: THE_PLAYERS_SESSION, headers: JSON_BOTH_WAYS },
          }
        : null;

    case TRADE2_REQUEST_KINDS.static:
      return {
        url: `${TRADE2_ORIGIN}/api/trade2/data/static`,
        init: { method: "GET", credentials: THE_PLAYERS_SESSION, headers: JSON_BOTH_WAYS },
      };

    case TRADE2_REQUEST_KINDS.leagues:
      return {
        url: `${TRADE2_ORIGIN}/api/trade2/data/leagues`,
        init: { method: "GET", credentials: THE_PLAYERS_SESSION, headers: JSON_BOTH_WAYS },
      };

    case TRADE2_REQUEST_KINDS.currencyExchange:
      return {
        url: `${THE_GAMES_CDN}/api/currency-exchange/poe2/${String(request.hour)}`,
        init: { method: "GET", credentials: NO_SESSION, headers: { accept: JSON_BOTH_WAYS.accept } },
      };

    case TRADE2_REQUEST_KINDS.travel:
      return A_HIDEOUT_TOKEN.test(request.token)
        ? {
            url: `${TRADE2_ORIGIN}/api/trade2/whisper`,
            init: {
              method: "POST",
              credentials: THE_PLAYERS_SESSION,
              headers: AS_THE_TRADE_SITE_ASKS,
              body: JSON.stringify({ token: request.token }),
            },
          }
        : null;
  }
};

const fetchable = (searchId: string, listingIds: readonly string[]): boolean =>
  A_SEARCH_ID.test(searchId) &&
  listingIds.length > 0 &&
  listingIds.length <= A_FETCH_TAKES_AT_MOST &&
  listingIds.every((id) => A_LISTING_ID.test(id));

const askable = (pseudos: readonly string[]): boolean =>
  pseudos.length > 0 && pseudos.every((id) => A_PSEUDO_STAT_ID.test(id));

const rateLimitsOf = (headers: Headers): Readonly<Record<string, string>> => {
  const kept: Record<string, string> = {};

  headers.forEach((value, name) => {
    if (WHAT_TRADE2_SAYS_ABOUT_ITS_LIMITS.test(name)) {
      kept[name] = value;
    }
  });

  return kept;
};

const bodyOf = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
};
