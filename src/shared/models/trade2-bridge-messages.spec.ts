import { describe, expect, it } from "vitest";
import {
  A_FETCH_TAKES_AT_MOST,
  SECONDS_AN_EXCHANGE_HOUR_LASTS,
  TRADE2_BRIDGE,
  TRADE2_FAILURES,
  TRADE2_REQUEST_KINDS,
} from "./trade2-bridge-messages.ts";


const SECONDS_IN_AN_HOUR = 3600;

describe("the trade2 bridge's words", () => {
  it("lets a fetch carry at most the ten listing ids trade2 takes", () => {
    expect(A_FETCH_TAKES_AT_MOST).toBe(10);
  });

  it("counts an hour of the game's currency exchange as an hour of the clock, in seconds", () => {
    expect(SECONDS_AN_EXCHANGE_HOUR_LASTS).toBe(SECONDS_IN_AN_HOUR);
  });

  it("names every request trade2 is asked", () => {
    expect(TRADE2_REQUEST_KINDS).toEqual({
      search: "search",
      fetch: "fetch",
      fetchWithTotals: "fetch-with-totals",
      static: "static",
      travel: "travel",
      leagues: "leagues",
      currencyExchange: "currency-exchange",
    });
  });

  it("names the six ways a request can fail before trade2 replies", () => {
    expect(TRADE2_FAILURES).toEqual({
      unreachable: "unreachable",
      refused: "refused",
      noAnswer: "no-answer",
      disconnected: "disconnected",
      unknownRequest: "unknown-request",
      noAccess: "no-access",
    });
  });

  it("marks its window messages with a prefix no other script is likely to use", () => {
    expect(TRADE2_BRIDGE).toEqual({ request: "almost:trade2-request", answer: "almost:trade2-answer" });
  });
});
