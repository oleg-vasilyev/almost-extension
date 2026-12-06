import type { BADGE_OFFER } from "@almost/shared/models/badge-offer.ts";
import "wxt/browser";


declare module "wxt/browser" {
  export interface WxtRuntime {
    getURL(path: typeof BADGE_OFFER.page | "/"): string;
  }
}
