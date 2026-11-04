import type { Trade2RequestEnvelope } from "./trade2-bridge-messages.ts";


export const REQUEST_READINGS = {
  request: "request",
  unknown: "unknown",
  none: "none",
} as const;

export type RequestEnvelopeReading =
  | { readonly kind: typeof REQUEST_READINGS.request; readonly envelope: Trade2RequestEnvelope }
  | { readonly kind: typeof REQUEST_READINGS.unknown; readonly id: number }
  | { readonly kind: typeof REQUEST_READINGS.none };
