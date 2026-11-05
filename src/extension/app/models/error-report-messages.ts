import type { ErrorReport } from "@almost/shared/models/error-report.ts";


export const ERROR_REPORT_MESSAGE = "almost-error-report";

export type ErrorReportMessage = { readonly type: typeof ERROR_REPORT_MESSAGE; readonly report: ErrorReport };
