import {
  A_PSEUDO_STAT_ID,
  SECONDS_AN_EXCHANGE_HOUR_LASTS,
  TRADE2_BRIDGE,
  TRADE2_FAILURES,
  TRADE2_REQUEST_KINDS,
  type Trade2Answer,
  type Trade2AnswerEnvelope,
  type Trade2FetchRequest,
  type Trade2Failure,
  type Trade2Reply,
  type Trade2Request,
} from "../models/trade2-bridge-messages.ts";
import { REQUEST_READINGS, type RequestEnvelopeReading } from "../models/trade2-request-readings.ts";


export const isATrade2Fetch = (request: Trade2Request): request is Trade2FetchRequest =>
  request.kind === TRADE2_REQUEST_KINDS.fetch || request.kind === TRADE2_REQUEST_KINDS.fetchWithTotals;

export const trade2RequestOf = (data: unknown): Trade2Request | null => {
  if (!isRecord(data)) {
    return null;
  }

  switch (data["kind"]) {
    case TRADE2_REQUEST_KINDS.search:
      return holdsOnly(data, SEARCH_FIELDS) && typeof data["league"] === "string" && Object.hasOwn(data, "body")
        ? { kind: TRADE2_REQUEST_KINDS.search, league: data["league"], body: data["body"] }
        : null;

    case TRADE2_REQUEST_KINDS.fetch:
      return holdsOnly(data, FETCH_FIELDS) && typeof data["searchId"] === "string" && isStrings(data["listingIds"])
        ? { kind: TRADE2_REQUEST_KINDS.fetch, searchId: data["searchId"], listingIds: data["listingIds"] }
        : null;

    case TRADE2_REQUEST_KINDS.fetchWithTotals:
      return holdsOnly(data, FETCH_WITH_TOTALS_FIELDS) &&
        typeof data["searchId"] === "string" &&
        isStrings(data["listingIds"]) &&
        isPseudoStatIds(data["pseudos"])
        ? {
            kind: TRADE2_REQUEST_KINDS.fetchWithTotals,
            searchId: data["searchId"],
            listingIds: data["listingIds"],
            pseudos: data["pseudos"],
          }
        : null;

    case TRADE2_REQUEST_KINDS.static:
      return holdsOnly(data, STATIC_FIELDS) ? { kind: TRADE2_REQUEST_KINDS.static } : null;

    case TRADE2_REQUEST_KINDS.travel:
      return holdsOnly(data, TRAVEL_FIELDS) && typeof data["token"] === "string"
        ? { kind: TRADE2_REQUEST_KINDS.travel, token: data["token"] }
        : null;

    case TRADE2_REQUEST_KINDS.leagues:
      return holdsOnly(data, LEAGUES_FIELDS) ? { kind: TRADE2_REQUEST_KINDS.leagues } : null;

    case TRADE2_REQUEST_KINDS.currencyExchange:
      return holdsOnly(data, CURRENCY_EXCHANGE_FIELDS) && isAnHour(data["hour"])
        ? { kind: TRADE2_REQUEST_KINDS.currencyExchange, hour: data["hour"] }
        : null;

    default:
      return null;
  }
};

export const requestEnvelopeOf = (data: unknown): RequestEnvelopeReading => {
  if (!isRecord(data) || data["type"] !== TRADE2_BRIDGE.request || !isId(data["id"])) {
    return NOT_A_REQUEST;
  }

  const request = trade2RequestOf(data["request"]);

  return request === null
    ? { kind: REQUEST_READINGS.unknown, id: data["id"] }
    : { kind: REQUEST_READINGS.request, envelope: { type: TRADE2_BRIDGE.request, id: data["id"], request } };
};

export const answerEnvelopeOf = (data: unknown): Trade2AnswerEnvelope | null => {
  if (!isRecord(data) || data["type"] !== TRADE2_BRIDGE.answer || !isId(data["id"])) {
    return null;
  }

  const answer = trade2AnswerOf(data["answer"]);

  return answer === null ? null : { type: TRADE2_BRIDGE.answer, id: data["id"], answer };
};

export const trade2AnswerOf = (data: unknown): Trade2Answer | null => {
  if (!isRecord(data)) {
    return null;
  }

  if (data["ok"] === true) {
    const reply = replyOf(data["reply"]);

    return reply === null ? null : { ok: true, reply };
  }

  return data["ok"] === false && isFailure(data["failure"]) ? { ok: false, failure: data["failure"] } : null;
};

type Fields = Readonly<Record<string, unknown>>;

const FAILURES: readonly unknown[] = Object.values(TRADE2_FAILURES);

const NOT_A_REQUEST: RequestEnvelopeReading = { kind: REQUEST_READINGS.none };

const SEARCH_FIELDS = ["kind", "league", "body"];

const FETCH_FIELDS = ["kind", "searchId", "listingIds"];

const FETCH_WITH_TOTALS_FIELDS = ["kind", "searchId", "listingIds", "pseudos"];

const STATIC_FIELDS = ["kind"];

const TRAVEL_FIELDS = ["kind", "token"];

const LEAGUES_FIELDS = ["kind"];

const CURRENCY_EXCHANGE_FIELDS = ["kind", "hour"];

const THE_EPOCH = 0;

const NO_REMAINDER = 0;

const isRecord = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const holdsOnly = (data: Fields, fields: readonly string[]): boolean => Object.keys(data).every((field) => fields.includes(field));

const isId = (value: unknown): value is number => Number.isSafeInteger(value);

const isAnHour = (value: unknown): value is number =>
  isId(value) && value >= THE_EPOCH && value % SECONDS_AN_EXCHANGE_HOUR_LASTS === NO_REMAINDER;

const isStrings = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isPseudoStatIds = (value: unknown): value is readonly string[] =>
  isStrings(value) && value.length > 0 && value.every((id) => A_PSEUDO_STAT_ID.test(id));

const isFailure = (value: unknown): value is Trade2Failure => FAILURES.includes(value);

const isStringRecord = (value: unknown): value is Readonly<Record<string, string>> =>
  isRecord(value) && Object.values(value).every((item) => typeof item === "string");

const replyOf = (data: unknown): Trade2Reply | null =>
  isRecord(data) && isId(data["status"]) && isStringRecord(data["rateLimits"]) && Object.hasOwn(data, "body")
    ? { status: data["status"], rateLimits: data["rateLimits"], body: data["body"] }
    : null;
