import { ERROR_REPORT_KINDS, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { ERROR_REPORT_MESSAGE } from "../../models/error-report-messages.ts";


const THE_KINDS: readonly unknown[] = Object.values(ERROR_REPORT_KINDS);

export const errorReportIn = (message: unknown): ErrorReport | null => {
  if (!isRecord(message) || message["type"] !== ERROR_REPORT_MESSAGE) {
    return null;
  }

  const report = message["report"];

  return isRecord(report) && THE_KINDS.includes(report["kind"]) ? (report as unknown as ErrorReport) : null;
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
