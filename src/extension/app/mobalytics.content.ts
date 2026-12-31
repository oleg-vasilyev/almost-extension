import CINZEL_BOLD from "@fontsource/cinzel/files/cinzel-latin-700-normal.woff2?inline";
import { ERROR_REPORT_PAGES, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import { errorReportsOn } from "./error-reports/error-reports.ts";
import { ERROR_REPORT_MESSAGE, type ErrorReportMessage } from "./models/error-report-messages.ts";
import { ENGLISH_EXTENSION_COPY } from "./models/extension-copy.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { badgeTheItems } from "./almost-badges/almost-badges.ts";
import { anointOf } from "./mobalytics-item-reading/anoint-reading/anoint-reading.ts";
import { mobalyticsItemReading } from "./mobalytics-item-reading/mobalytics-item-reading.ts";
import { MOBALYTICS_BADGE_LOOK } from "./mobalytics-item-reading/models/mobalytics-badge-look.ts";


const aBackgroundGone = (): null => null;

const toTheBackground = async (report: ErrorReport): Promise<unknown> => {
  const message: ErrorReportMessage = { type: ERROR_REPORT_MESSAGE, report };

  return browser.runtime.sendMessage(message);
};

export default defineContentScript({
  registration: "runtime",
  main(context) {
    const reports = errorReportsOn({
      page: ERROR_REPORT_PAGES.guide,
      version: browser.runtime.getManifest().version,
      origin: new URL(browser.runtime.getURL("/")).origin,
      send: (report) => {
        void toTheBackground(report).catch(aBackgroundGone);
      },
    });
    const stop = badgeTheItems(document, { site: SITE_ADDRESS, copy: ENGLISH_EXTENSION_COPY, fontAddress: CINZEL_BOLD, look: MOBALYTICS_BADGE_LOOK, reports }, mobalyticsItemReading(anointOf));

    context.onInvalidated(stop);
  },
});
