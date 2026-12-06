import { ERROR_REPORTS_ADDRESS, type ErrorReport, type ErrorReportBatch } from "@almost/shared/models/error-report.ts";
import { SITE_ADDRESS } from "../../models/site-address.ts";


const THE_RECEIVERS_ADDRESS = `${SITE_ADDRESS}${ERROR_REPORTS_ADDRESS}`;

const A_POST_NO_PAGE_READS: RequestInit = {
  method: "POST",
  mode: "no-cors",
  keepalive: true,
  headers: { "content-type": "text/plain" },
};

const nothingLeftToTell = (): null => null;

export const postReport = (report: ErrorReport, fetcher: typeof fetch, allowed: () => Promise<boolean>): void => {
  void allowed()
    .then(async (isAllowed) => (isAllowed ? postTheBatch(report, fetcher) : null))
    .catch(nothingLeftToTell);
};

const postTheBatch = async (report: ErrorReport, fetcher: typeof fetch): Promise<Response> => {
  const batch: ErrorReportBatch = { reports: [report] };

  return fetcher(THE_RECEIVERS_ADDRESS, { ...A_POST_NO_PAGE_READS, body: JSON.stringify(batch) });
};
