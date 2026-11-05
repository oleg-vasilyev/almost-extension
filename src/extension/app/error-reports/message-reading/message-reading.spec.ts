import { describe, expect, it } from "vitest";
import { ERROR_REPORT_KINDS, ERROR_REPORT_PAGES } from "@almost/shared/models/error-report.ts";
import { ERROR_REPORT_MESSAGE } from "../../models/error-report-messages.ts";
import { errorReportIn } from "./message-reading.ts";


const A_VERSION = "7.8.9";

const reportOf = (kind: string): Record<string, unknown> => ({ kind, page: ERROR_REPORT_PAGES.guide, version: A_VERSION });

const KINDS: readonly string[] = Object.values(ERROR_REPORT_KINDS);

const A_REPORT = reportOf(ERROR_REPORT_KINDS.suspicion);

describe("errorReportIn", () => {
  it.each(KINDS)("returns the same report object for a message carrying a %s", (kind) => {
    const report = reportOf(kind);

    expect(errorReportIn({ type: ERROR_REPORT_MESSAGE, report })).toBe(report);
  });

  it("returns null for a message of another type", () => {
    expect(errorReportIn({ type: "another-message", report: A_REPORT })).toBeNull();
  });

  it("returns null for a message with no type", () => {
    expect(errorReportIn({ report: A_REPORT })).toBeNull();
  });

  it.each([
    ["null", null],
    ["a string", ERROR_REPORT_MESSAGE],
    ["an array", [ERROR_REPORT_MESSAGE, A_REPORT]],
  ])("returns null for a message that is %s", (_name, message) => {
    expect(errorReportIn(message)).toBeNull();
  });

  it("returns null for a message with no report", () => {
    expect(errorReportIn({ type: ERROR_REPORT_MESSAGE })).toBeNull();
  });

  it.each([
    ["null", null],
    ["a string", ERROR_REPORT_KINDS.suspicion],
    ["an array", [ERROR_REPORT_KINDS.suspicion]],
  ])("returns null for a report that is %s", (_name, report) => {
    expect(errorReportIn({ type: ERROR_REPORT_MESSAGE, report })).toBeNull();
  });

  it("returns null for a report of an unknown kind", () => {
    expect(errorReportIn({ type: ERROR_REPORT_MESSAGE, report: reportOf("an-unknown-kind") })).toBeNull();
  });

  it("returns null for a report with no kind", () => {
    expect(errorReportIn({ type: ERROR_REPORT_MESSAGE, report: { page: ERROR_REPORT_PAGES.guide, version: A_VERSION } })).toBeNull();
  });
});
