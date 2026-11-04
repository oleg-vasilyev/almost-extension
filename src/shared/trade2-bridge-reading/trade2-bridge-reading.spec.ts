import { describe, expect, it } from "vitest";
import { SECONDS_AN_EXCHANGE_HOUR_LASTS, TRADE2_BRIDGE, TRADE2_FAILURES, TRADE2_REQUEST_KINDS, type Trade2Request } from "../models/trade2-bridge-messages.ts";
import { REQUEST_READINGS } from "../models/trade2-request-readings.ts";
import { answerEnvelopeOf, isATrade2Fetch, requestEnvelopeOf, trade2AnswerOf, trade2RequestOf } from "./trade2-bridge-reading.ts";


const A_LEAGUE = "Forbidden Rites";

const A_BODY = { query: { status: { option: "securable" } }, sort: { price: "asc" } };

const A_SEARCH_ID = "H4sIAAAAAAAAA3WQ";

const SOME_LISTING_IDS = ["2b4996a7", "9f7135af"];

const A_HIDEOUT_TOKEN = "eyJ0eXAi.eyJpc3Mi.prc3xzPl";

const A_KIND_NOBODY_ASKS: string = "stats";

const AN_ID = 7;

const A_STATUS = 200;

const SOME_RATE_LIMITS = { "x-rate-limit-ip": "5:10:60", "x-rate-limit-ip-state": "1:10:0" };

const A_SEARCH = { kind: TRADE2_REQUEST_KINDS.search, league: A_LEAGUE, body: A_BODY };

const A_FETCH = { kind: TRADE2_REQUEST_KINDS.fetch, searchId: A_SEARCH_ID, listingIds: SOME_LISTING_IDS };

const SOME_PSEUDO_STAT_IDS = ["pseudo.pseudo_total_elemental_resistance", "pseudo.pseudo_total_chaos_resistance"];

const A_FETCH_WITH_TOTALS = {
  kind: TRADE2_REQUEST_KINDS.fetchWithTotals,
  searchId: A_SEARCH_ID,
  listingIds: SOME_LISTING_IDS,
  pseudos: SOME_PSEUDO_STAT_IDS,
};

const A_TRAVEL = { kind: TRADE2_REQUEST_KINDS.travel, token: A_HIDEOUT_TOKEN };

const A_REPLY = { status: A_STATUS, rateLimits: SOME_RATE_LIMITS, body: { total: 6 } };

const AN_HOUR = 1793458800;

const A_SECOND = 1;

const HALF_A_SECOND = 0.5;

const THE_EPOCH = 0;

const AN_EXCHANGE_HOUR = { kind: TRADE2_REQUEST_KINDS.currencyExchange, hour: AN_HOUR };

describe("trade2RequestOf", () => {
  it("reads a search, keeping its body whatever it is", () => {
    expect(trade2RequestOf({ ...A_SEARCH })).toEqual(A_SEARCH);
  });

  it("reads a search whose body is null, since trade2 is the one to judge a body", () => {
    expect(trade2RequestOf({ ...A_SEARCH, body: null })).toEqual({ ...A_SEARCH, body: null });
  });

  it("reads a fetch", () => {
    expect(trade2RequestOf({ ...A_FETCH })).toEqual(A_FETCH);
  });

  it("reads a fetch with totals, keeping its pseudo stat ids in order", () => {
    expect(trade2RequestOf({ ...A_FETCH_WITH_TOTALS })).toEqual(A_FETCH_WITH_TOTALS);
  });

  it("reads a fetch with totals whose stat id is made of digits and underscores after its prefix", () => {
    const pseudos = ["pseudo.a_1_9"];

    expect(trade2RequestOf({ ...A_FETCH_WITH_TOTALS, pseudos })).toEqual({ ...A_FETCH_WITH_TOTALS, pseudos });
  });

  it("reads a request for the trade site's static data", () => {
    expect(trade2RequestOf({ kind: TRADE2_REQUEST_KINDS.static })).toEqual({ kind: TRADE2_REQUEST_KINDS.static });
  });

  it("reads a request for the trade site's list of leagues", () => {
    expect(trade2RequestOf({ kind: TRADE2_REQUEST_KINDS.leagues })).toEqual({ kind: TRADE2_REQUEST_KINDS.leagues });
  });

  it("reads a travel", () => {
    expect(trade2RequestOf({ ...A_TRAVEL })).toEqual(A_TRAVEL);
  });

  it("reads a request for one hour of the game's currency exchange", () => {
    expect(trade2RequestOf({ ...AN_EXCHANGE_HOUR })).toEqual(AN_EXCHANGE_HOUR);
  });

  it("reads a request for the exchange's first hour, the epoch", () => {
    expect(trade2RequestOf({ ...AN_EXCHANGE_HOUR, hour: THE_EPOCH })).toEqual({ ...AN_EXCHANGE_HOUR, hour: THE_EPOCH });
  });

  it.each([
    ["nothing", null],
    ["a string", "search"],
    ["a list", [A_SEARCH]],
    ["an unknown kind", { ...A_SEARCH, kind: A_KIND_NOBODY_ASKS }],
    ["a search without a league", { kind: TRADE2_REQUEST_KINDS.search, body: A_BODY }],
    ["a search whose league is no string", { ...A_SEARCH, league: 1 }],
    ["a search without a body", { kind: TRADE2_REQUEST_KINDS.search, league: A_LEAGUE }],
    ["a fetch without a search id", { kind: TRADE2_REQUEST_KINDS.fetch, listingIds: SOME_LISTING_IDS }],
    ["a fetch whose search id is no string", { ...A_FETCH, searchId: 1 }],
    ["a fetch whose ids are no list", { ...A_FETCH, listingIds: "2b4996a7" }],
    ["a fetch with an id that is no string", { ...A_FETCH, listingIds: ["2b4996a7", 1] }],
    ["a fetch with totals without a search id", { kind: TRADE2_REQUEST_KINDS.fetchWithTotals, listingIds: SOME_LISTING_IDS, pseudos: SOME_PSEUDO_STAT_IDS }],
    ["a fetch with totals whose search id is no string", { ...A_FETCH_WITH_TOTALS, searchId: 1 }],
    ["a fetch with totals without listing ids", { kind: TRADE2_REQUEST_KINDS.fetchWithTotals, searchId: A_SEARCH_ID, pseudos: SOME_PSEUDO_STAT_IDS }],
    ["a fetch with totals whose ids are no list", { ...A_FETCH_WITH_TOTALS, listingIds: "2b4996a7" }],
    ["a fetch with totals with a listing id that is no string", { ...A_FETCH_WITH_TOTALS, listingIds: ["2b4996a7", 1] }],
    ["a fetch with totals without pseudo stat ids", { kind: TRADE2_REQUEST_KINDS.fetchWithTotals, searchId: A_SEARCH_ID, listingIds: SOME_LISTING_IDS }],
    ["a fetch with totals whose pseudo stat ids are no list", { ...A_FETCH_WITH_TOTALS, pseudos: "pseudo.pseudo_total_elemental_resistance" }],
    ["a fetch with totals asking for no pseudo stat id", { ...A_FETCH_WITH_TOTALS, pseudos: [] }],
    ["a fetch with totals with a pseudo stat id that is no string", { ...A_FETCH_WITH_TOTALS, pseudos: [SOME_PSEUDO_STAT_IDS[0], 1] }],
    ["a fetch with totals with a pseudo stat id that is empty", { ...A_FETCH_WITH_TOTALS, pseudos: [""] }],
    ["a fetch with totals with a pseudo stat id carrying an ampersand", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo.total&realm=pc"] }],
    ["a fetch with totals with a pseudo stat id carrying a hash", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo.total#top"] }],
    ["a fetch with totals with a pseudo stat id carrying an equals sign", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo.a=b"] }],
    ["a fetch with totals with a pseudo stat id in upper case", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo.Total"] }],
    ["a fetch with totals with a pseudo stat id lacking the pseudo prefix", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo_total_elemental_resistance"] }],
    ["a fetch with totals with a pseudo stat id of another family", { ...A_FETCH_WITH_TOTALS, pseudos: ["explicit.stat_2231156303"] }],
    ["a fetch with totals with a pseudo stat id led by something before its prefix", { ...A_FETCH_WITH_TOTALS, pseudos: ["a&pseudo.total"] }],
    ["a fetch with totals with a pseudo stat id whose prefix dot is another letter", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudoXtotal"] }],
    ["a fetch with totals with a pseudo stat id that is only its prefix", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo."] }],
    ["a fetch with totals with a pseudo stat id ending in a line break", { ...A_FETCH_WITH_TOTALS, pseudos: ["pseudo.total\n"] }],
    ["a fetch with totals with one good pseudo stat id and one bad", { ...A_FETCH_WITH_TOTALS, pseudos: [...SOME_PSEUDO_STAT_IDS, "pseudo.a&b"] }],
    ["a fetch with totals carrying a field this extension does not read", { ...A_FETCH_WITH_TOTALS, url: "https://example.com/" }],
    ["a travel without a token", { kind: TRADE2_REQUEST_KINDS.travel }],
    ["a travel whose token is no string", { ...A_TRAVEL, token: 1 }],
    ["a search carrying a field this extension does not read", { ...A_SEARCH, realm: "poe2" }],
    ["a fetch carrying a field this extension does not read", { ...A_FETCH, url: "https://example.com/" }],
    ["a static request carrying a field this extension does not read", { kind: TRADE2_REQUEST_KINDS.static, url: "https://example.com/" }],
    ["a travel carrying a field this extension does not read", { ...A_TRAVEL, url: "https://example.com/" }],
    ["a leagues request carrying a field this extension does not read", { kind: TRADE2_REQUEST_KINDS.leagues, realm: "poe2" }],
    ["an exchange hour without its hour", { kind: TRADE2_REQUEST_KINDS.currencyExchange }],
    ["an exchange hour whose hour is a string", { ...AN_EXCHANGE_HOUR, hour: String(AN_HOUR) }],
    ["an exchange hour whose hour is a second past the hour", { ...AN_EXCHANGE_HOUR, hour: AN_HOUR + A_SECOND }],
    ["an exchange hour whose hour is a fraction", { ...AN_EXCHANGE_HOUR, hour: AN_HOUR + HALF_A_SECOND }],
    ["an exchange hour before the epoch", { ...AN_EXCHANGE_HOUR, hour: -SECONDS_AN_EXCHANGE_HOUR_LASTS }],
    ["an exchange hour carrying a field this extension does not read", { ...AN_EXCHANGE_HOUR, league: A_LEAGUE }],
  ])("refuses %s", (_name, data) => {
    expect(trade2RequestOf(data)).toBeNull();
  });
});

describe("requestEnvelopeOf", () => {
  it("reads a page's request with its id", () => {
    const envelope = { type: TRADE2_BRIDGE.request, id: AN_ID, request: A_SEARCH };

    expect(requestEnvelopeOf(envelope)).toEqual({ kind: REQUEST_READINGS.request, envelope });
  });

  it.each([
    ["of a kind it does not know", { kind: A_KIND_NOBODY_ASKS }],
    ["of a known kind with a field it does not read", { ...A_SEARCH, realm: "poe2" }],
    ["of a known kind missing a field", { kind: TRADE2_REQUEST_KINDS.travel }],
    ["that is no request at all", "search"],
  ])("keeps the id of a page's envelope whose request is %s, so the request can be refused", (_name, request) => {
    expect(requestEnvelopeOf({ type: TRADE2_BRIDGE.request, id: AN_ID, request })).toEqual({ kind: REQUEST_READINGS.unknown, id: AN_ID });
  });

  it.each([
    ["nothing", null],
    ["an answer", { type: TRADE2_BRIDGE.answer, id: AN_ID, request: A_SEARCH }],
    ["a message of another kind", { type: "other", id: AN_ID, request: A_SEARCH }],
    ["an id that is no whole number", { type: TRADE2_BRIDGE.request, id: 1.5, request: A_SEARCH }],
    ["an id that is a string", { type: TRADE2_BRIDGE.request, id: "7", request: A_SEARCH }],
    ["an unknown request without an id", { type: TRADE2_BRIDGE.request, request: { kind: A_KIND_NOBODY_ASKS } }],
  ])("reads %s as no envelope of the page's", (_name, data) => {
    expect(requestEnvelopeOf(data)).toEqual({ kind: REQUEST_READINGS.none });
  });
});

describe("trade2AnswerOf", () => {
  it("reads an answer handed over bare, the way the background hands it to the page's relay", () => {
    expect(trade2AnswerOf({ ok: true, reply: A_REPLY })).toEqual({ ok: true, reply: A_REPLY });
  });

  it("refuses what is no answer", () => {
    expect(trade2AnswerOf({ ok: true })).toBeNull();
  });
});

describe("answerEnvelopeOf", () => {
  it("reads trade2's reply with its id", () => {
    const envelope = { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: A_REPLY } };

    expect(answerEnvelopeOf(envelope)).toEqual(envelope);
  });

  it("reads a reply whose body is null, which is what a body that was not JSON becomes", () => {
    const envelope = { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: { ...A_REPLY, body: null } } };

    expect(answerEnvelopeOf(envelope)).toEqual(envelope);
  });

  it.each(Object.values(TRADE2_FAILURES))("reads the failure %s", (failure) => {
    const envelope = { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: false, failure } };

    expect(answerEnvelopeOf(envelope)).toEqual(envelope);
  });

  it.each([
    ["nothing", null],
    ["a request", { type: TRADE2_BRIDGE.request, id: AN_ID, answer: { ok: true, reply: A_REPLY } }],
    ["an id that is no whole number", { type: TRADE2_BRIDGE.answer, id: 1.5, answer: { ok: true, reply: A_REPLY } }],
    ["no answer", { type: TRADE2_BRIDGE.answer, id: AN_ID }],
    ["an answer that is a list", { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: [] }],
    ["an answer neither ok nor failed", { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { reply: A_REPLY } }],
    ["an ok answer without a reply", { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true } }],
    [
      "a reply without a status",
      { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: { rateLimits: {}, body: null } } },
    ],
    [
      "a reply whose status is a string",
      { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: { ...A_REPLY, status: "200" } } },
    ],
    [
      "a reply without rate limits",
      { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: { status: A_STATUS, body: null } } },
    ],
    [
      "a reply with a rate limit that is no string",
      { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: { ...A_REPLY, rateLimits: { "retry-after": 60 } } } },
    ],
    [
      "a reply without a body",
      { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: true, reply: { status: A_STATUS, rateLimits: {} } } },
    ],
    ["an unknown failure", { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: false, failure: "gone" } }],
    ["a failure that is a truthy string", { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: { ok: "false", failure: TRADE2_FAILURES.refused } }],
  ])("refuses %s", (_name, data) => {
    expect(answerEnvelopeOf(data)).toBeNull();
  });
});

describe("isATrade2Fetch", () => {
  const REQUEST_SAMPLES: readonly { readonly request: Trade2Request; readonly isAFetch: boolean }[] = [
    { request: { kind: TRADE2_REQUEST_KINDS.search, league: A_LEAGUE, body: A_BODY }, isAFetch: false },
    { request: { kind: TRADE2_REQUEST_KINDS.fetch, searchId: A_SEARCH_ID, listingIds: SOME_LISTING_IDS }, isAFetch: true },
    { request: { kind: TRADE2_REQUEST_KINDS.fetchWithTotals, searchId: A_SEARCH_ID, listingIds: SOME_LISTING_IDS, pseudos: [] }, isAFetch: true },
    { request: { kind: TRADE2_REQUEST_KINDS.static }, isAFetch: false },
    { request: { kind: TRADE2_REQUEST_KINDS.travel, token: A_HIDEOUT_TOKEN }, isAFetch: false },
    { request: { kind: TRADE2_REQUEST_KINDS.leagues }, isAFetch: false },
    { request: { kind: TRADE2_REQUEST_KINDS.currencyExchange, hour: 0 }, isAFetch: false },
  ];

  it("has a sample for every kind of request", () => {
    expect(REQUEST_SAMPLES.map(({ request }) => request.kind).sort()).toEqual(Object.values(TRADE2_REQUEST_KINDS).sort());
  });

  it.each(REQUEST_SAMPLES)("says $isAFetch of a $request.kind request", ({ request, isAFetch }) => {
    expect(isATrade2Fetch(request)).toBe(isAFetch);
  });
});
