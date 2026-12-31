import { describe, expect, it } from "vitest";
import { ERROR_REPORTS_ADDRESS, ERROR_REPORT_CAPS, ERROR_REPORT_KINDS, ERROR_REPORT_PAGES } from "./error-report.ts";


describe("the error report's contract", () => {
  it("is sent to /api/errors, the address both apps and the receiver share", () => {
    expect(ERROR_REPORTS_ADDRESS).toBe("/api/errors");
  });

  it("names the four kinds of report the receiver reads", () => {
    expect(ERROR_REPORT_KINDS).toEqual({ crash: "crash", uncaughtError: "uncaught-error", suspicion: "suspicion", didNotStart: "did-not-start" });
  });

  it("names every page a report may come from, a poe.ninja character's page, a poe.ninja shared build's page, a Maxroll guide and the extension's background among them", () => {
    expect(ERROR_REPORT_PAGES).toEqual({
      finder: "finder",
      build: "build",
      welcome: "welcome",
      privacy: "privacy",
      terms: "terms",
      contact: "contact",
      credits: "credits",
      articles: "articles",
      oops: "oops",
      goodbye: "goodbye",
      other: "other",
      guide: "guide",
      character: "character",
      sharedBuild: "shared-build",
      maxrollGuide: "maxroll-guide",
      background: "background",
    });
  });

  it("caps what one page load sends, as the receiver caps what it takes", () => {
    expect(ERROR_REPORT_CAPS).toEqual({
      mostPerPageLoad: 20,
      mostPerBatch: 20,
      mostBytes: 65_536,
      mostMessageCharacters: 200,
      mostFrames: 10,
      mostFrameCharacters: 120,
      mostWordCharacters: 80,
    });
  });
});
