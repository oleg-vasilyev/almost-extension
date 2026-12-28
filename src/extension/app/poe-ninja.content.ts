import CINZEL_BOLD from "@fontsource/cinzel/files/cinzel-latin-700-normal.woff2?inline";
import type { ErrorReport } from "@almost/shared/models/error-report.ts";
import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import { errorReportsOn } from "./error-reports/error-reports.ts";
import { ERROR_REPORT_MESSAGE, type ErrorReportMessage } from "./models/error-report-messages.ts";
import { ENGLISH_EXTENSION_COPY } from "./models/extension-copy.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { badgeTheItems } from "./almost-badges/almost-badges.ts";
import { errorReportPageOf } from "./poe-ninja-error-report-page/poe-ninja-error-report-page.ts";
import { pageCodeAskedWith } from "./poe-ninja-item-reading/path-of-building-code-asking/path-of-building-code-asking.ts";
import { poeNinjaItemReading } from "./poe-ninja-item-reading/poe-ninja-item-reading.ts";
import { POE_NINJA_BADGE_LOOK } from "./poe-ninja-item-reading/models/poe-ninja-badge-look.ts";


const aBackgroundGone = (): null => null;

const toTheBackground = async (report: ErrorReport): Promise<unknown> => {
  const message: ErrorReportMessage = { type: ERROR_REPORT_MESSAGE, report };

  return browser.runtime.sendMessage(message);
};

export default defineContentScript({
  registration: "runtime",
  main(context) {
    const reports = errorReportsOn({
      page: errorReportPageOf(window.location.pathname),
      version: browser.runtime.getManifest().version,
      origin: new URL(browser.runtime.getURL("/")).origin,
      send: (report) => {
        void toTheBackground(report).catch(aBackgroundGone);
      },
    });
    const reading = poeNinjaItemReading(pageCodeAskedWith(async (...asked) => window.fetch(...asked)));
    const stop = badgeTheItems(document, { site: SITE_ADDRESS, copy: ENGLISH_EXTENSION_COPY, fontAddress: CINZEL_BOLD, look: POE_NINJA_BADGE_LOOK, reports }, reading);

    context.onInvalidated(stop);
  },
});
