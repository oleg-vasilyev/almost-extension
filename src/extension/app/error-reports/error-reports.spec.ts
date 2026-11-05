import { beforeEach, describe, expect, it, vi } from "vitest";
import { ERROR_REPORT_CAPS, ERROR_REPORT_KINDS, ERROR_REPORT_PAGES, type ErrorReport } from "@almost/shared/models/error-report.ts";
import { ThrownTextStub } from "@almost/shared/thrown-text/thrown-text.stub.ts";


const thrownText = new ThrownTextStub();

vi.mock("@almost/shared/thrown-text/thrown-text.ts", () => thrownText.module);

const { errorReportsOn } = await import("./error-reports.ts");


const send = vi.fn<(report: ErrorReport) => void>();

const A_VERSION = "7.8.9";

const AN_ORIGIN = "chrome-extension://an-origin-nothing-else-says";

const A_SOURCE = "a-source-of-doubt";

const ANOTHER_SOURCE = "another-source-of-doubt";

const A_REASON = "a-reason-for-doubt";

const ANOTHER_REASON = "another-reason-for-doubt";

const A_NAME = "AName";

const A_MESSAGE = "a thrown message";

const A_FRAME = "a-frame.js:3:4";

const ANOTHER_THROWN_TEXT = { name: "AnotherName", message: "another thrown message", frames: ["another-frame.js:5:6"] };

const A_THROWN_VALUE = new Error("a thrown value");

const ANOTHER_THROWN_VALUE = new TypeError("another thrown value");

const AN_ARGUMENT = 3;

const ANOTHER_ARGUMENT = 4;

const A_RESULT = "a result";

const A_FALLBACK = "a fallback";

const ONCE = 1;

const TWICE = 2;

const NEVER = 0;

const ONE_MORE = 1;

const reportsOn = (): ReturnType<typeof errorReportsOn> =>
  errorReportsOn({ page: ERROR_REPORT_PAGES.guide, version: A_VERSION, origin: AN_ORIGIN, send });

const sentReasons = (): readonly unknown[] =>
  send.mock.calls.map(([report]) => (report.kind === ERROR_REPORT_KINDS.suspicion ? report.reason : report.kind));

beforeEach(() => {
  vi.clearAllMocks();
  thrownText.reads({ name: A_NAME, message: A_MESSAGE, frames: [A_FRAME] });
});

describe("errorReportsOn", () => {
  describe("suspect", () => {
    it("sends a suspicion with the page, the version, the source and the reason", () => {
      errorReportsOn({ page: ERROR_REPORT_PAGES.background, version: A_VERSION, origin: AN_ORIGIN, send }).suspect({
        source: A_SOURCE,
        reason: A_REASON,
      });

      expect(send).toHaveBeenCalledExactlyOnceWith({
        kind: ERROR_REPORT_KINDS.suspicion,
        page: ERROR_REPORT_PAGES.background,
        version: A_VERSION,
        source: A_SOURCE,
        reason: A_REASON,
      });
    });

    it("keeps the source and the reason in their own places", () => {
      reportsOn().suspect({ source: A_SOURCE, reason: A_REASON });
      reportsOn().suspect({ source: ANOTHER_SOURCE, reason: ANOTHER_REASON });

      expect(send).toHaveBeenNthCalledWith(ONCE, expect.objectContaining({ source: A_SOURCE, reason: A_REASON }));
      expect(send).toHaveBeenNthCalledWith(TWICE, expect.objectContaining({ source: ANOTHER_SOURCE, reason: ANOTHER_REASON }));
    });

    it("sends the same source and reason once", () => {
      const reports = reportsOn();

      reports.suspect({ source: A_SOURCE, reason: A_REASON });
      reports.suspect({ source: A_SOURCE, reason: A_REASON });

      expect(send).toHaveBeenCalledTimes(ONCE);
    });

    it("sends the same source with another reason", () => {
      const reports = reportsOn();

      reports.suspect({ source: A_SOURCE, reason: A_REASON });
      reports.suspect({ source: A_SOURCE, reason: ANOTHER_REASON });

      expect(send).toHaveBeenCalledTimes(TWICE);
    });

    it("sends the same reason from another source", () => {
      const reports = reportsOn();

      reports.suspect({ source: A_SOURCE, reason: A_REASON });
      reports.suspect({ source: ANOTHER_SOURCE, reason: A_REASON });

      expect(send).toHaveBeenCalledTimes(TWICE);
    });

    it("tells apart a source and a reason that would read alike joined by a colon", () => {
      const reports = reportsOn();

      reports.suspect({ source: A_SOURCE, reason: `:${A_REASON}` });
      reports.suspect({ source: `${A_SOURCE}:`, reason: A_REASON });

      expect(send).toHaveBeenCalledTimes(TWICE);
    });
  });

  describe("erred", () => {
    it("sends an uncaught error with the page, the version and exactly the text it read", () => {
      thrownText.reads(ANOTHER_THROWN_TEXT);

      errorReportsOn({ page: ERROR_REPORT_PAGES.background, version: A_VERSION, origin: AN_ORIGIN, send }).erred(A_THROWN_VALUE);

      expect(send).toHaveBeenCalledExactlyOnceWith({
        kind: ERROR_REPORT_KINDS.uncaughtError,
        page: ERROR_REPORT_PAGES.background,
        version: A_VERSION,
        ...ANOTHER_THROWN_TEXT,
      });
    });

    it("asks for the text of the thrown value with the extension's origin", () => {
      reportsOn().erred(A_THROWN_VALUE);

      expect(thrownText.thrownTextOfSpy).toHaveBeenCalledExactlyOnceWith(A_THROWN_VALUE, AN_ORIGIN);
    });

    it("sends the same name and message once, whatever the frames", () => {
      const reports = reportsOn();

      reports.erred(A_THROWN_VALUE);
      thrownText.reads({ name: A_NAME, message: A_MESSAGE, frames: [ANOTHER_THROWN_TEXT.frames[0] ?? ""] });
      reports.erred(ANOTHER_THROWN_VALUE);

      expect(send).toHaveBeenCalledTimes(ONCE);
    });

    it("sends the same message under another name", () => {
      const reports = reportsOn();

      reports.erred(A_THROWN_VALUE);
      thrownText.reads({ name: ANOTHER_THROWN_TEXT.name, message: A_MESSAGE, frames: [A_FRAME] });
      reports.erred(A_THROWN_VALUE);

      expect(send).toHaveBeenCalledTimes(TWICE);
    });

    it("sends the same name with another message", () => {
      const reports = reportsOn();

      reports.erred(A_THROWN_VALUE);
      thrownText.reads({ name: A_NAME, message: ANOTHER_THROWN_TEXT.message, frames: [A_FRAME] });
      reports.erred(A_THROWN_VALUE);

      expect(send).toHaveBeenCalledTimes(TWICE);
    });
  });

  describe("a suspicion and an error alike in their texts", () => {
    it("do not suppress each other, the suspicion first", () => {
      const reports = reportsOn();
      thrownText.reads({ name: A_SOURCE, message: A_REASON, frames: [] });

      reports.suspect({ source: A_SOURCE, reason: A_REASON });
      reports.erred(A_THROWN_VALUE);

      expect(send).toHaveBeenCalledTimes(TWICE);
    });

    it("do not suppress each other, the error first", () => {
      const reports = reportsOn();
      thrownText.reads({ name: A_SOURCE, message: A_REASON, frames: [] });

      reports.erred(A_THROWN_VALUE);
      reports.suspect({ source: A_SOURCE, reason: A_REASON });

      expect(send).toHaveBeenCalledTimes(TWICE);
    });
  });

  describe("the cap on a page load", () => {
    it("sends the most it may and drops the next distinct report", () => {
      const reports = reportsOn();
      const reasons = Array.from({ length: ERROR_REPORT_CAPS.mostPerPageLoad + ONE_MORE }, (_, index) => `${A_REASON}-${String(index)}`);

      for (const reason of reasons) {
        reports.suspect({ source: A_SOURCE, reason });
      }

      expect(sentReasons()).toEqual(reasons.slice(NEVER, ERROR_REPORT_CAPS.mostPerPageLoad));
    });

    it("counts errors and suspicions together", () => {
      const reports = reportsOn();
      const suspicions = ERROR_REPORT_CAPS.mostPerPageLoad - ONE_MORE;

      for (let index = NEVER; index < suspicions; index += ONE_MORE) {
        reports.suspect({ source: A_SOURCE, reason: `${A_REASON}-${String(index)}` });
      }
      reports.erred(A_THROWN_VALUE);
      thrownText.reads(ANOTHER_THROWN_TEXT);
      reports.erred(ANOTHER_THROWN_VALUE);

      expect(send).toHaveBeenCalledTimes(ERROR_REPORT_CAPS.mostPerPageLoad);
      expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ kind: ERROR_REPORT_KINDS.uncaughtError, name: A_NAME }));
    });

    it("is kept by each set of reports on its own", () => {
      const first = reportsOn();
      const second = reportsOn();

      for (let index = NEVER; index < ERROR_REPORT_CAPS.mostPerPageLoad; index += ONE_MORE) {
        first.suspect({ source: A_SOURCE, reason: `${A_REASON}-${String(index)}` });
      }
      send.mockClear();
      second.suspect({ source: A_SOURCE, reason: A_REASON });

      expect(send).toHaveBeenCalledTimes(ONCE);
    });
  });

  describe("guarded", () => {
    it("returns what the listener returns and passes its arguments through", () => {
      const listener = vi.fn((first: number, second: number): string => `${A_RESULT}-${String(first)}-${String(second)}`);

      const result = reportsOn().guarded(listener, A_FALLBACK)(AN_ARGUMENT, ANOTHER_ARGUMENT);

      expect(listener).toHaveBeenCalledExactlyOnceWith(AN_ARGUMENT, ANOTHER_ARGUMENT);
      expect(result).toBe(`${A_RESULT}-${String(AN_ARGUMENT)}-${String(ANOTHER_ARGUMENT)}`);
    });

    it("sends nothing when the listener does not throw", () => {
      reportsOn().guarded(() => A_RESULT, A_FALLBACK)();

      expect(send).not.toHaveBeenCalled();
    });

    it("sends what the listener threw as an uncaught error and returns the otherwise", () => {
      thrownText.reads(ANOTHER_THROWN_TEXT);
      const listener = (): string => {
        throw A_THROWN_VALUE;
      };

      const result = reportsOn().guarded(listener, A_FALLBACK)();

      expect(result).toBe(A_FALLBACK);
      expect(thrownText.thrownTextOfSpy).toHaveBeenCalledExactlyOnceWith(A_THROWN_VALUE, AN_ORIGIN);
      expect(send).toHaveBeenCalledExactlyOnceWith({
        kind: ERROR_REPORT_KINDS.uncaughtError,
        page: ERROR_REPORT_PAGES.guide,
        version: A_VERSION,
        ...ANOTHER_THROWN_TEXT,
      });
    });

    it("returns the otherwise as it was given, a falsy one included", () => {
      const listener = (): boolean => {
        throw A_THROWN_VALUE;
      };

      expect(reportsOn().guarded(listener, false)()).toBe(false);
    });

    it("sends a listener's repeated throw once and still answers the otherwise", () => {
      const listener = (): string => {
        throw A_THROWN_VALUE;
      };
      const guarded = reportsOn().guarded(listener, A_FALLBACK);

      const answers = [guarded(), guarded()];

      expect(answers).toEqual([A_FALLBACK, A_FALLBACK]);
      expect(send).toHaveBeenCalledTimes(ONCE);
    });
  });
});
