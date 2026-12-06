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

const allowed = async (): Promise<boolean> => true;

const refused = async (): Promise<boolean> => false;

const unaskable = async (): Promise<boolean> => {
  throw new TypeError("a permission the browser cannot check");
};

const settled = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, THE_NEXT_TASK);
  });
};

const withUnhandledRejectionsWatched = async (run: () => Promise<void>): Promise<ReturnType<typeof vi.fn>> => {
  const unhandled = vi.fn();
  process.on("unhandledRejection", unhandled);

  try {
    await run();
  } finally {
    process.off("unhandledRejection", unhandled);
  }

  return unhandled;
};

beforeEach(() => {
  vi.clearAllMocks();
  fetcher.mockResolvedValue(new Response());
});

describe("postReport", () => {
  it("posts to the receiver at the site's address", async () => {
    postReport(A_REPORT, fetcher, allowed);
    await settled();

    expect(fetcher).toHaveBeenCalledTimes(ONCE);
    expect(fetcher.mock.calls[0]?.[0]).toBe(`${SITE_ADDRESS}${ERROR_REPORTS_ADDRESS}`);
  });

  it("posts with no-cors, keepalive and a plain-text content type", async () => {
    postReport(A_REPORT, fetcher, allowed);
    await settled();

    expect(fetcher.mock.calls[0]?.[1]).toEqual({
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "content-type": "text/plain" },
      body: expect.any(String),
    });
  });

  it("posts a batch of the one report as the body", async () => {
    postReport(A_REPORT, fetcher, allowed);
    await settled();

    const body = fetcher.mock.calls[0]?.[1]?.body;

    expect(typeof body).toBe("string");
    expect(JSON.parse(String(body))).toEqual({ reports: [A_REPORT] });
  });

  it("posts nothing when the player has not allowed the reports", async () => {
    postReport(A_REPORT, fetcher, refused);
    await settled();

    expect(fetcher).not.toHaveBeenCalled();
  });

  it("posts nothing, and lets no rejection escape, when whether they are allowed cannot be told", async () => {
    const unhandled = await withUnhandledRejectionsWatched(async () => {
      postReport(A_REPORT, fetcher, unaskable);
      await settled();
    });

    expect(fetcher).not.toHaveBeenCalled();
    expect(unhandled).not.toHaveBeenCalled();
  });

  it("returns nothing and lets no rejection escape when the post fails", async () => {
    fetcher.mockRejectedValue(new TypeError("a failed post"));
    let result: unknown = null;

    const unhandled = await withUnhandledRejectionsWatched(async () => {
      result = postReport(A_REPORT, fetcher, allowed);
      await settled();
    });

    expect(result).toBeUndefined();
    expect(fetcher).toHaveBeenCalledTimes(ONCE);
    expect(unhandled).not.toHaveBeenCalled();
  });
});
