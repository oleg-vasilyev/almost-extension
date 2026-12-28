import type { PageWindow } from "../../../almost-badges/models/page-window.ts";


export const PAGE_CODE_KINDS = { given: "given", notAsked: "not-asked", nowhere: "nowhere" } as const;

export type PageCode =
  | { readonly kind: typeof PAGE_CODE_KINDS.given; readonly code: string }
  | { readonly kind: typeof PAGE_CODE_KINDS.notAsked; readonly ask: () => Promise<boolean> }
  | { readonly kind: typeof PAGE_CODE_KINDS.nowhere };

export type PageCodeOn = (view: PageWindow) => PageCode;
