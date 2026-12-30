import CINZEL_BOLD from "@fontsource/cinzel/files/cinzel-latin-700-normal.woff2?inline";
import { ERROR_REPORT_PAGES, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import { errorReportsOn } from "./error-reports/error-reports.ts";
import { ERROR_REPORT_MESSAGE, type ErrorReportMessage } from "./models/error-report-messages.ts";
import { ENGLISH_EXTENSION_COPY } from "./models/extension-copy.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { badgeTheItems } from "./almost-badges/almost-badges.ts";
import { guideBuildsAskedWith } from "./maxroll-item-reading/build-asking/build-asking.ts";
import { maxrollItemReading } from "./maxroll-item-reading/maxroll-item-reading.ts";
import { MAXROLL_BADGE_LOOK } from "./maxroll-item-reading/models/maxroll-badge-look.ts";


const aBackgroundGone = (): null => null;

const toTheBackground = async (report: ErrorReport): Promise<unknown> => {
  const message: ErrorReportMessage = { type: ERROR_REPORT_MESSAGE, report };

  return browser.runtime.sendMessage(message);
};

const MAXROLL_COPY = {
  ...ENGLISH_EXTENSION_COPY,
  openInAlmost: ENGLISH_EXTENSION_COPY.openInAlmostFromMaxroll,
  badgeNoBuild: ENGLISH_EXTENSION_COPY.badgeNoBuildOnMaxroll,
};

export default defineContentScript({
  registration: "runtime",
  main(context) {
    const reports = errorReportsOn({
      page: ERROR_REPORT_PAGES.maxrollGuide,
      version: browser.runtime.getManifest().version,
      origin: new URL(browser.runtime.getURL("/")).origin,
      send: (report) => {
        void toTheBackground(report).catch(aBackgroundGone);
      },
    });
    const reading = maxrollItemReading(guideBuildsAskedWith(async (...asked) => window.fetch(...asked)));
    const stop = badgeTheItems(document, { site: SITE_ADDRESS, copy: MAXROLL_COPY, fontAddress: CINZEL_BOLD, look: MAXROLL_BADGE_LOOK, reports }, reading);

    context.onInvalidated(stop);
  },
});
