import { requestEnvelopeOf, trade2AnswerOf } from "@almost/shared/trade2-bridge-reading/trade2-bridge-reading.ts";
import {
  TRADE2_BRIDGE,
  TRADE2_FAILURES,
  type Trade2Answer,
  type Trade2AnswerEnvelope,
  type Trade2Request,
} from "@almost/shared/models/trade2-bridge-messages.ts";
import { REQUEST_READINGS } from "@almost/shared/models/trade2-request-readings.ts";


export interface RelayPage {
  addEventListener(type: "message", listener: (event: MessageEvent<unknown>) => void): void;
  postMessage(message: Trade2AnswerEnvelope, targetOrigin: string): void;
  readonly location: { readonly origin: string };
}

export interface RelayExtension {
  send(request: Trade2Request): Promise<unknown>;
  isGone(): boolean;
}

export const relayTrade2 = (page: RelayPage, extension: RelayExtension): void => {
  page.addEventListener("message", (event) => {
    void relayed(page, extension, event);
  });
};

const NO_ANSWER: Trade2Answer = { ok: false, failure: TRADE2_FAILURES.noAnswer };

const DISCONNECTED: Trade2Answer = { ok: false, failure: TRADE2_FAILURES.disconnected };

const UNKNOWN_REQUEST: Trade2Answer = { ok: false, failure: TRADE2_FAILURES.unknownRequest };

const relayed = async (
  page: RelayPage,
  extension: RelayExtension,
  event: MessageEvent<unknown>
): Promise<void> => {
  if (event.source !== page || event.origin !== page.location.origin) {
    return;
  }

  const reading = requestEnvelopeOf(event.data);

  switch (reading.kind) {
    case REQUEST_READINGS.none:
      return;

    case REQUEST_READINGS.unknown:
      answer(page, reading.id, extension.isGone() ? DISCONNECTED : UNKNOWN_REQUEST);

      return;

    case REQUEST_READINGS.request:
      answer(page, reading.envelope.id, await answerOf(extension, reading.envelope.request));

      return;

    default:
      reading satisfies never;
  }
};

const answer = (page: RelayPage, id: number, answered: Trade2Answer): void => {
  page.postMessage({ type: TRADE2_BRIDGE.answer, id, answer: answered }, page.location.origin);
};

const answerOf = async (extension: RelayExtension, request: Trade2Request): Promise<Trade2Answer> => {
  if (extension.isGone()) {
    return DISCONNECTED;
  }

  try {
    return trade2AnswerOf(await extension.send(request)) ?? NO_ANSWER;
  } catch {
    return extension.isGone() ? DISCONNECTED : NO_ANSWER;
  }
};
