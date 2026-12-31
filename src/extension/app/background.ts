import { ERROR_REPORT_PAGES } from "@almost/shared/models/error-report.ts";
import { type Browser, browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";
import { holdTheBadgeScripts } from "./badge-script-registrations/badge-script-registrations.ts";
import { errorReportIn } from "./error-reports/message-reading/message-reading.ts";
import { errorReportsOn } from "./error-reports/error-reports.ts";
import { postReport } from "./error-reports/posted-reports/posted-reports.ts";
import { BADGE_HOSTS } from "./models/badge-hosts.ts";
import { THE_DATA_COLLECTION_REPORTS_NEED } from "./models/report-data-collection.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { openTheSiteOnEveryClick } from "./toolbar-button/toolbar-button.ts";
import { answerTrade2, type HostHolding } from "./trade2-call/trade2-call.ts";
import { openTheGoodbyePageOnceRemoved } from "./uninstall-address/uninstall-address.ts";


const NO_ANSWER_TO_WAIT_FOR = false;

const fetchOnTheWorker: typeof fetch = async (url, init) => fetch(url, init);

const waitOnTheWorker = async (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

const THE_REPORTS_PERMISSION: Browser.permissions.Permissions & { readonly data_collection: readonly string[] } = {
  data_collection: [THE_DATA_COLLECTION_REPORTS_NEED],
};

const reportsAreAllowed = async (): Promise<boolean> => (import.meta.env.FIREFOX ? browser.permissions.contains(THE_REPORTS_PERMISSION) : true);

const theManifestsPatternFor = (origin: string): string | null =>
  (browser.runtime.getManifest().host_permissions ?? []).find((pattern: string) => pattern.startsWith(`${origin}/`)) ?? null;

const holdsTheHost: HostHolding = async (origin) => {
  const pattern = theManifestsPatternFor(origin);

  return import.meta.env.FIREFOX || pattern === null ? true : browser.permissions.contains({ origins: [pattern] });
};

export default defineBackground(() => {
  const reports = errorReportsOn({
    page: ERROR_REPORT_PAGES.background,
    version: browser.runtime.getManifest().version,
    origin: new URL(browser.runtime.getURL("/")).origin,
    send: (report) => {
      postReport(report, fetchOnTheWorker, reportsAreAllowed);
    },
  });

  self.addEventListener("error", (event) => {
    reports.erred(event.error);
  });
  self.addEventListener("unhandledrejection", (event) => {
    reports.erred(event.reason);
  });
  browser.runtime.onMessage.addListener(reports.guarded(answerOurOwn, NO_ANSWER_TO_WAIT_FOR));
  holdTheBadgeScripts({ scripting: browser.scripting, hosts: BADGE_HOSTS, wait: waitOnTheWorker, suspect: reports.suspect }).catch((error: unknown) => {
    reports.erred(error);
  });
  openTheSiteOnEveryClick({
    clicks: browser.action.onClicked,
    openTab: async (url) => browser.tabs.create({ url }),
    site: SITE_ADDRESS,
  });
  openTheGoodbyePageOnceRemoved({
    setUninstallAddress: async (address) => browser.runtime.setUninstallURL(address),
    site: SITE_ADDRESS,
    version: browser.runtime.getManifest().version,
    erred: reports.erred,
  });
});

type MessageListener = Parameters<typeof browser.runtime.onMessage.addListener>[0];

const answerOurOwn = (...[message, sender, sendResponse]: Parameters<MessageListener>): boolean => {
  if (sender.id !== browser.runtime.id) {
    return NO_ANSWER_TO_WAIT_FOR;
  }

  const report = errorReportIn(message);

  if (report !== null) {
    postReport(report, fetchOnTheWorker, reportsAreAllowed);

    return NO_ANSWER_TO_WAIT_FOR;
  }

  return answerTrade2(message, sendResponse, fetchOnTheWorker, holdsTheHost);
};
