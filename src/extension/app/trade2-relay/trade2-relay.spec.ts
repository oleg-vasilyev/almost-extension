import { beforeEach, describe, expect, it, vi } from "vitest";
import { Trade2BridgeReadingStub } from "@almost/shared/trade2-bridge-reading/trade2-bridge-reading.stub.ts";
import {
  TRADE2_BRIDGE,
  TRADE2_FAILURES,
  TRADE2_REQUEST_KINDS,
  type Trade2Answer,
  type Trade2AnswerEnvelope,
  type Trade2Request,
  type Trade2RequestEnvelope,
} from "@almost/shared/models/trade2-bridge-messages.ts";
import { REQUEST_READINGS } from "@almost/shared/models/trade2-request-readings.ts";


const guards = new Trade2BridgeReadingStub();

vi.mock("@almost/shared/trade2-bridge-reading/trade2-bridge-reading.ts", () => guards.module);

const { relayTrade2 } = await import("./trade2-relay.ts");


const THE_PAGES_ORIGIN = "http://127.0.0.1:4300";

const ANOTHER_ORIGIN = "https://evil.example";

const AN_ID = 7;

const A_STATUS = 207;

const ONCE = 1;

const THE_NEXT_TASK = 0;

const A_REQUEST: Trade2Request = { kind: TRADE2_REQUEST_KINDS.search, league: "Standard", body: { query: {} } };

const AN_ENVELOPE: Trade2RequestEnvelope = { type: TRADE2_BRIDGE.request, id: AN_ID, request: A_REQUEST };

const A_REQUEST_READ = { kind: REQUEST_READINGS.request, envelope: AN_ENVELOPE } as const;

const AN_UNKNOWN_REQUEST = { kind: REQUEST_READINGS.unknown, id: AN_ID } as const;

const THE_POSTED_DATA = { what: "whatever the page posted" };

const WHAT_THE_WORKER_SAID = { from: "the background worker" };

const AN_ANSWER: Trade2Answer = { ok: true, reply: { status: A_STATUS, rateLimits: {}, body: { total: 6 } } };

const NO_ANSWER: Trade2AnswerEnvelope = {
  type: TRADE2_BRIDGE.answer,
  id: AN_ID,
  answer: { ok: false, failure: TRADE2_FAILURES.noAnswer },
};

const DISCONNECTED: Trade2AnswerEnvelope = {
  type: TRADE2_BRIDGE.answer,
  id: AN_ID,
  answer: { ok: false, failure: TRADE2_FAILURES.disconnected },
};

const UNKNOWN_REQUEST: Trade2AnswerEnvelope = {
  type: TRADE2_BRIDGE.answer,
  id: AN_ID,
  answer: { ok: false, failure: TRADE2_FAILURES.unknownRequest },
};

const CONTEXT_INVALIDATED = new Error("Extension context invalidated.");

type Listener = (event: MessageEvent<unknown>) => void;

class FakePage {
  public listeners: Listener[] = [];

  public readonly postMessage = vi.fn<(message: Trade2AnswerEnvelope, targetOrigin: string) => void>();

  public readonly location = { origin: THE_PAGES_ORIGIN };

  public addEventListener(_type: "message", listener: Listener): void {
    this.listeners.push(listener);
  }

  public hear(event: { source: unknown; origin: string; data: unknown }): void {
    this.listeners.forEach((listener) => {
      listener(event as MessageEvent<unknown>);
    });
  }
}

const send = vi.fn<(request: Trade2Request) => Promise<unknown>>();

const isGone = vi.fn<() => boolean>();

const relayingPage = (): FakePage => {
  const page = new FakePage();

  relayTrade2(page, { send, isGone });

  return page;
};

const settled = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, THE_NEXT_TASK);
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  guards.requestEnvelope(A_REQUEST_READ);
  guards.answer(AN_ANSWER);
  send.mockResolvedValue(WHAT_THE_WORKER_SAID);
  isGone.mockReturnValue(false);
});

describe("relayTrade2", () => {
  it("listens to the page's messages", () => {
    const page = relayingPage();

    expect(page.listeners).toHaveLength(ONCE);
  });

  describe("what it ignores", () => {
    it("ignores a message the page did not send itself", async () => {
      const page = relayingPage();

      page.hear({ source: {}, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(send).not.toHaveBeenCalled();
      expect(page.postMessage).not.toHaveBeenCalled();
    });

    it("ignores a message from another origin", async () => {
      const page = relayingPage();

      page.hear({ source: page, origin: ANOTHER_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(send).not.toHaveBeenCalled();
      expect(page.postMessage).not.toHaveBeenCalled();
    });

    it("ignores a message that is no request", async () => {
      guards.requestEnvelope({ kind: REQUEST_READINGS.none });
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(guards.requestEnvelopeOfSpy).toHaveBeenCalledExactlyOnceWith(THE_POSTED_DATA);
      expect(send).not.toHaveBeenCalled();
      expect(page.postMessage).not.toHaveBeenCalled();
    });
  });

  describe("a request", () => {
    it("sends the envelope's request on, and reads the answer out of what came back", async () => {
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledTimes(ONCE);

      expect(guards.requestEnvelopeOfSpy).toHaveBeenCalledExactlyOnceWith(THE_POSTED_DATA);
      expect(send).toHaveBeenCalledExactlyOnceWith(A_REQUEST);
      expect(guards.trade2AnswerOfSpy).toHaveBeenCalledExactlyOnceWith(WHAT_THE_WORKER_SAID);
    });

    it("posts the answer under the envelope's id, to the page's own origin only", async () => {
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledTimes(ONCE);

      expect(page.postMessage).toHaveBeenCalledWith(
        { type: TRADE2_BRIDGE.answer, id: AN_ID, answer: AN_ANSWER },
        THE_PAGES_ORIGIN
      );
    });

    it("posts that nothing answered when what came back is no answer", async () => {
      guards.answer(null);
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledTimes(ONCE);

      expect(page.postMessage).toHaveBeenCalledWith(NO_ANSWER, THE_PAGES_ORIGIN);
    });

    it("posts that nothing answered when sending fails", async () => {
      send.mockRejectedValue(new Error("Could not establish connection. Receiving end does not exist."));
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledTimes(ONCE);

      expect(page.postMessage).toHaveBeenCalledWith(NO_ANSWER, THE_PAGES_ORIGIN);
      expect(guards.trade2AnswerOfSpy).not.toHaveBeenCalled();
    });
  });

  describe("a request this extension does not know", () => {
    it("posts at once that the request is unknown to it, under the envelope's id, without trying to send", async () => {
      guards.requestEnvelope(AN_UNKNOWN_REQUEST);
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledExactlyOnceWith(UNKNOWN_REQUEST, THE_PAGES_ORIGIN);
      expect(send).not.toHaveBeenCalled();
    });

    it("posts that the page is cut off instead, when the extension it speaks for is already gone", async () => {
      guards.requestEnvelope(AN_UNKNOWN_REQUEST);
      isGone.mockReturnValue(true);
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledExactlyOnceWith(DISCONNECTED, THE_PAGES_ORIGIN);
      expect(send).not.toHaveBeenCalled();
    });
  });

  describe("an extension reloaded, updated or turned off under the page", () => {
    it("posts that the page is cut off from it, without trying to send", async () => {
      isGone.mockReturnValue(true);
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledTimes(ONCE);

      expect(page.postMessage).toHaveBeenCalledWith(DISCONNECTED, THE_PAGES_ORIGIN);
      expect(send).not.toHaveBeenCalled();
    });

    it("posts that the page is cut off when the extension went while the request was on its way", async () => {
      send.mockImplementation(async () => {
        isGone.mockReturnValue(true);

        throw CONTEXT_INVALIDATED;
      });
      const page = relayingPage();

      page.hear({ source: page, origin: THE_PAGES_ORIGIN, data: THE_POSTED_DATA });
      await settled();

      expect(page.postMessage).toHaveBeenCalledTimes(ONCE);

      expect(page.postMessage).toHaveBeenCalledWith(DISCONNECTED, THE_PAGES_ORIGIN);
      expect(send).toHaveBeenCalledExactlyOnceWith(A_REQUEST);
    });
  });
});
