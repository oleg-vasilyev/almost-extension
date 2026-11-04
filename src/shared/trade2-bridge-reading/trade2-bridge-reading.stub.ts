import { vi } from "vitest";
import type { Trade2Answer, Trade2AnswerEnvelope, Trade2Request } from "../models/trade2-bridge-messages.ts";
import { REQUEST_READINGS, type RequestEnvelopeReading } from "../models/trade2-request-readings.ts";


type GuardsModule = typeof import("./trade2-bridge-reading.ts");

export class Trade2BridgeReadingStub {
  public trade2RequestOfSpy = vi.fn<GuardsModule["trade2RequestOf"]>();

  public requestEnvelopeOfSpy = vi.fn<GuardsModule["requestEnvelopeOf"]>();

  public answerEnvelopeOfSpy = vi.fn<GuardsModule["answerEnvelopeOf"]>();

  public trade2AnswerOfSpy = vi.fn<GuardsModule["trade2AnswerOf"]>();

  public isATrade2FetchSpy = vi.fn<GuardsModule["isATrade2Fetch"]>();

  public readonly module: GuardsModule;

  public constructor() {
    this.fetches(false);
    this.request(null);
    this.requestEnvelope({ kind: REQUEST_READINGS.none });
    this.answerEnvelope(null);
    this.answer(null);

    this.module = {
      trade2AnswerOf: (...args: Parameters<GuardsModule["trade2AnswerOf"]>) => this.trade2AnswerOfSpy(...args),
      trade2RequestOf: (...args: Parameters<GuardsModule["trade2RequestOf"]>) => this.trade2RequestOfSpy(...args),
      requestEnvelopeOf: (...args: Parameters<GuardsModule["requestEnvelopeOf"]>) => this.requestEnvelopeOfSpy(...args),
      answerEnvelopeOf: (...args: Parameters<GuardsModule["answerEnvelopeOf"]>) => this.answerEnvelopeOfSpy(...args),
      isATrade2Fetch: (...args: Parameters<GuardsModule["isATrade2Fetch"]>) => this.isATrade2FetchSpy(...args),
    } as unknown as GuardsModule;
  }

  public fetches(isAFetch: boolean): void {
    this.isATrade2FetchSpy.mockReturnValue(isAFetch);
  }

  public answer(answer: Trade2Answer | null): void {
    this.trade2AnswerOfSpy.mockReturnValue(answer);
  }

  public request(request: Trade2Request | null): void {
    this.trade2RequestOfSpy.mockReturnValue(request);
  }

  public requestEnvelope(reading: RequestEnvelopeReading): void {
    this.requestEnvelopeOfSpy.mockReturnValue(reading);
  }

  public answerEnvelope(envelope: Trade2AnswerEnvelope | null): void {
    this.answerEnvelopeOfSpy.mockReturnValue(envelope);
  }
}
