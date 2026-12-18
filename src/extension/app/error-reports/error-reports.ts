import { ERROR_REPORT_CAPS, ERROR_REPORT_KINDS, type ERROR_REPORT_PAGES, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { thrownTextOf } from "@almost/shared/thrown-text/thrown-text.ts";


export type ExtensionPage = typeof ERROR_REPORT_PAGES.guide | typeof ERROR_REPORT_PAGES.character | typeof ERROR_REPORT_PAGES.sharedBuild | typeof ERROR_REPORT_PAGES.background;

export interface ErrorReportsNeeds {
  readonly page: ExtensionPage;
  readonly version: string;
  readonly origin: string;
  readonly send: (report: ErrorReport) => void;
}

export interface ExtensionSuspicion {
  readonly source: string;
  readonly reason: string;
}

export interface ExtensionErrorReports {
  suspect(suspicion: ExtensionSuspicion): void;
  erred(error: unknown): void;
  guarded<Args extends readonly unknown[], Result>(listener: (...args: Args) => Result, otherwise: Result): (...args: Args) => Result;
}

export const errorReportsOn = (needs: ErrorReportsNeeds): ExtensionErrorReports => {
  const sent = new Set<string>();
  const erred = (error: unknown): void => {
    sendOnce(needs, sent, uncaughtErrorOf(needs, error));
  };

  return {
    suspect: ({ source, reason }) => {
      sendOnce(needs, sent, { kind: ERROR_REPORT_KINDS.suspicion, page: needs.page, version: needs.version, source, reason });
    },
    erred,
    guarded:
      (listener, otherwise) =>
      (...args) => {
        try {
          return listener(...args);
        } catch (error) {
          erred(error);

          return otherwise;
        }
      },
  };
};

const uncaughtErrorOf = (needs: ErrorReportsNeeds, error: unknown): ErrorReport => ({
  kind: ERROR_REPORT_KINDS.uncaughtError,
  page: needs.page,
  version: needs.version,
  ...thrownTextOf(error, needs.origin),
});

const sendOnce = (needs: ErrorReportsNeeds, sent: Set<string>, report: ErrorReport): void => {
  const key = keyOf(report);

  if (sent.has(key) || sent.size >= ERROR_REPORT_CAPS.mostPerPageLoad) {
    return;
  }

  sent.add(key);
  needs.send(report);
};

const keyOf = (report: ErrorReport): string => {
  switch (report.kind) {
    case ERROR_REPORT_KINDS.suspicion:
      return JSON.stringify([report.kind, report.source, report.reason]);
    case ERROR_REPORT_KINDS.crash:
    case ERROR_REPORT_KINDS.uncaughtError:
      return JSON.stringify([report.kind, report.name, report.message]);
    case ERROR_REPORT_KINDS.didNotStart:
      return JSON.stringify([report.kind]);
  }
};
