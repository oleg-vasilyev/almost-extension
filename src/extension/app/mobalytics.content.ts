import CINZEL_BOLD from "@fontsource/cinzel/files/cinzel-latin-700-normal.woff2?inline";
import { ERROR_REPORT_PAGES, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { THE_EXTENSIONS_SCHEME } from "@almost/shared/models/extension-origin.ts";
import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import { errorReportsOn } from "./error-reports/error-reports.ts";
import { ERROR_REPORT_MESSAGE, type ErrorReportMessage } from "./models/error-report-messages.ts";
import { ENGLISH_EXTENSION_COPY } from "./models/extension-copy.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { badgeTheGuideItems } from "./almost-badges/almost-badges.ts";


const aBackgroundGone = (): null => null;

const toTheBackground = async (report: ErrorReport): Promise<unknown> => {
  const message: ErrorReportMessage = { type: ERROR_REPORT_MESSAGE, report };

  return browser.runtime.sendMessage(message);
};

export default defineContentScript({
  matches: ["https://mobalytics.gg/poe-2/*"],
  main(context) {
    const reports = errorReportsOn({
      page: ERROR_REPORT_PAGES.guide,
      version: browser.runtime.getManifest().version,
      origin: `${THE_EXTENSIONS_SCHEME}${browser.runtime.id}`,
      send: (report) => {
        void toTheBackground(report).catch(aBackgroundGone);
      },
    });
    const stop = badgeTheGuideItems(document, { site: SITE_ADDRESS, copy: ENGLISH_EXTENSION_COPY, fontAddress: CINZEL_BOLD, reports });

    context.onInvalidated(stop);
  },
});
