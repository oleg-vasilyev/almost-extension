import { THE_STORES_BUILD } from "./build-modes.ts";
import { SITE_ADDRESS } from "./site-address.ts";


const THE_RELEASED_SITE = [`${SITE_ADDRESS}/*`] as const;

const THE_SITE_ON_THIS_MACHINE = ["http://localhost/*", "http://127.0.0.1:4300/*"] as const;

const SITE_MATCH_PATTERNS = {
  store: THE_RELEASED_SITE,
  thisMachine: [...THE_RELEASED_SITE, ...THE_SITE_ON_THIS_MACHINE],
} as const;

export const siteMatchPatternsFor = (mode: string): readonly string[] =>
  mode === THE_STORES_BUILD ? SITE_MATCH_PATTERNS.store : SITE_MATCH_PATTERNS.thisMachine;
