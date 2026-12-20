export const TRADE2_REQUEST_KINDS = {
  search: "search",
  fetch: "fetch",
  fetchWithTotals: "fetch-with-totals",
  static: "static",
  travel: "travel",
  leagues: "leagues",
  currencyExchange: "currency-exchange",
} as const;

export type Trade2Request =
  | { readonly kind: typeof TRADE2_REQUEST_KINDS.search; readonly league: string; readonly body: unknown }
  | { readonly kind: typeof TRADE2_REQUEST_KINDS.currencyExchange; readonly hour: number }
  | { readonly kind: typeof TRADE2_REQUEST_KINDS.static }
  | { readonly kind: typeof TRADE2_REQUEST_KINDS.leagues }
  | { readonly kind: typeof TRADE2_REQUEST_KINDS.travel; readonly token: string }
  | {
      readonly kind: typeof TRADE2_REQUEST_KINDS.fetch;
      readonly searchId: string;
      readonly listingIds: readonly string[];
    }
  | {
      readonly kind: typeof TRADE2_REQUEST_KINDS.fetchWithTotals;
      readonly searchId: string;
      readonly listingIds: readonly string[];
      readonly pseudos: readonly string[];
    };

export type Trade2FetchRequest = Extract<
  Trade2Request,
  { readonly kind: typeof TRADE2_REQUEST_KINDS.fetch | typeof TRADE2_REQUEST_KINDS.fetchWithTotals }
>;

export const A_FETCH_TAKES_AT_MOST = 10;

export const SECONDS_AN_EXCHANGE_HOUR_LASTS = 3600;

export const A_PSEUDO_STAT_ID = /^pseudo\.[a-z0-9_]+$/;

export interface Trade2Reply {
  readonly status: number;
  readonly rateLimits: Readonly<Record<string, string>>;
  readonly body: unknown;
}

export const TRADE2_FAILURES = {
  unreachable: "unreachable",
  refused: "refused",
  noAnswer: "no-answer",
  disconnected: "disconnected",
  unknownRequest: "unknown-request",
  noAccess: "no-access",
} as const;

export type Trade2Failure = (typeof TRADE2_FAILURES)[keyof typeof TRADE2_FAILURES];

export type Trade2Answer =
  | { readonly ok: true; readonly reply: Trade2Reply }
  | { readonly ok: false; readonly failure: Trade2Failure };

export const TRADE2_BRIDGE = {
  request: "almost:trade2-request",
  answer: "almost:trade2-answer",
} as const;

export interface Trade2RequestEnvelope {
  readonly type: typeof TRADE2_BRIDGE.request;
  readonly id: number;
  readonly request: Trade2Request;
}

export interface Trade2AnswerEnvelope {
  readonly type: typeof TRADE2_BRIDGE.answer;
  readonly id: number;
  readonly answer: Trade2Answer;
}
