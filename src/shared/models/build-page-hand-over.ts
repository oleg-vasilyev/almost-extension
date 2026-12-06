import type { BadgedItem } from "./badged-item.ts";


export const BUILD_PAGE_PATH = "from-pob-code";

export interface BuildPageHandOver {
  readonly code: string;
  readonly item: BadgedItem;
}
