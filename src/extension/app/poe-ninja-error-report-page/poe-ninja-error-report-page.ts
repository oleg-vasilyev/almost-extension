import { ERROR_REPORT_PAGES } from "@almost/shared/models/error-report.ts";
import { A_SHARED_BUILDS_ADDRESS } from "../poe-ninja-item-reading/models/shared-build-address.ts";


export type PoeNinjaErrorReportPage = typeof ERROR_REPORT_PAGES.character | typeof ERROR_REPORT_PAGES.sharedBuild;

export const errorReportPageOf = (pathname: string): PoeNinjaErrorReportPage =>
  A_SHARED_BUILDS_ADDRESS.test(pathname) ? ERROR_REPORT_PAGES.sharedBuild : ERROR_REPORT_PAGES.character;
