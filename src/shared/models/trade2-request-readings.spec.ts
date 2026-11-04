import { describe, expect, it } from "vitest";
import { REQUEST_READINGS } from "./trade2-request-readings.ts";


describe("REQUEST_READINGS", () => {
  it("names the three ways a window message reads: a request to send on, a page's request this extension does not know, or nothing of the page's", () => {
    expect(REQUEST_READINGS).toEqual({ request: "request", unknown: "unknown", none: "none" });
  });
});
