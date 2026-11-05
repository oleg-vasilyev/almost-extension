import { ERROR_REPORT_PAGES } from "@almost/shared/models/error-report.ts";
import { THE_EXTENSIONS_SCHEME } from "@almost/shared/models/extension-origin.ts";
import { browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";
import { errorReportIn } from "./error-reports/message-reading/message-reading.ts";
import { errorReportsOn } from "./error-reports/error-reports.ts";
import { postReport } from "./error-reports/posted-reports/posted-reports.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { openTheSiteOnEveryClick } from "./toolbar-button/toolbar-button.ts";
import { answerTrade2 } from "./trade2-call/trade2-call.ts";


const NO_ANSWER_TO_WAIT_FOR = false;

const fetchOnTheWorker: typeof fetch = async (url, init) => fetch(url, init);

export default defineBackground(() => {
  const reports = errorReportsOn({
    page: ERROR_REPORT_PAGES.background,
    version: browser.runtime.getManifest().version,
    origin: `${THE_EXTENSIONS_SCHEME}${browser.runtime.id}`,
    send: (report) => {
      postReport(report, fetchOnTheWorker);
    },
  });

  self.addEventListener("error", (event) => {
    reports.erred(event.error);
  });
  self.addEventListener("unhandledrejection", (event) => {
    reports.erred(event.reason);
  });
  browser.runtime.onMessage.addListener(reports.guarded(answerOurOwn, NO_ANSWER_TO_WAIT_FOR));
  openTheSiteOnEveryClick({
    clicks: browser.action.onClicked,
    openTab: async (url) => browser.tabs.create({ url }),
    site: SITE_ADDRESS,
  });
});

type MessageListener = Parameters<typeof browser.runtime.onMessage.addListener>[0];

const answerOurOwn = (...[message, sender, sendResponse]: Parameters<MessageListener>): boolean => {
  if (sender.id !== browser.runtime.id) {
    return NO_ANSWER_TO_WAIT_FOR;
  }

  const report = errorReportIn(message);

  if (report !== null) {
    postReport(report, fetchOnTheWorker);

    return NO_ANSWER_TO_WAIT_FOR;
  }

  return answerTrade2(message, sendResponse, fetchOnTheWorker);
};
