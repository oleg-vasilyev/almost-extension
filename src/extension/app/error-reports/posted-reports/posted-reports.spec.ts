import { beforeEach, describe, expect, it, vi } from "vitest";
import { ERROR_REPORT_KINDS, ERROR_REPORT_PAGES, ERROR_REPORTS_ADDRESS, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { SITE_ADDRESS } from "../../models/site-address.ts";
import { postReport } from "./posted-reports.ts";


const fetcher = vi.fn<typeof fetch>();

const A_REASON = "a-reason";

const A_REPORT: ErrorReport = {
  kind: ERROR_REPORT_KINDS.suspicion,
  page: ERROR_REPORT_PAGES.guide,
  version: "7.8.9",
  source: "a-source",
  reason: A_REASON,
};

const ONCE = 1;

const THE_NEXT_TASK = 0;

const settled = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, THE_NEXT_TASK);
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  fetcher.mockResolvedValue(new Response());
});

describe("postReport", () => {
  it("posts to the receiver at the site's address", () => {
    postReport(A_REPORT, fetcher);

    expect(fetcher).toHaveBeenCalledTimes(ONCE);
    expect(fetcher.mock.calls[0]?.[0]).toBe(`${SITE_ADDRESS}${ERROR_REPORTS_ADDRESS}`);
  });

  it("posts with no-cors, keepalive and a plain-text content type", () => {
    postReport(A_REPORT, fetcher);

    expect(fetcher.mock.calls[0]?.[1]).toEqual({
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "content-type": "text/plain" },
      body: expect.any(String),
    });
  });

  it("posts a batch of the one report as the body", () => {
    postReport(A_REPORT, fetcher);

    const body = fetcher.mock.calls[0]?.[1]?.body;

    expect(typeof body).toBe("string");
    expect(JSON.parse(String(body))).toEqual({ reports: [A_REPORT] });
  });

  it("returns nothing and lets no rejection escape when the post fails", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    fetcher.mockRejectedValue(new TypeError("a failed post"));

    const result = postReport(A_REPORT, fetcher);
    await settled();
    process.off("unhandledRejection", unhandled);

    expect(result).toBeUndefined();
    expect(fetcher).toHaveBeenCalledTimes(ONCE);
    expect(unhandled).not.toHaveBeenCalled();
  });
});
