export type ScriptStart = "document_start" | "document_end" | "document_idle";

export interface BadgeScript {
  readonly id: string;
  readonly matches: readonly string[];
  readonly js: readonly string[];
  readonly runAt: ScriptStart;
}

export interface BadgeHost {
  readonly key: string;
  readonly origins: readonly string[];
  readonly script: BadgeScript;
}

export const BADGE_HOSTS = [
  {
    key: "mobalytics",
    origins: ["https://mobalytics.gg/*"],
    script: {
      id: "mobalytics",
      matches: ["https://mobalytics.gg/poe-2/*"],
      js: ["content-scripts/mobalytics.js"],
      runAt: "document_idle",
    },
  },
  {
    key: "poeNinja",
    origins: ["https://poe.ninja/*"],
    script: {
      id: "poe-ninja",
      matches: ["https://poe.ninja/poe2/builds/*", "https://poe.ninja/poe2/pob/*"],
      js: ["content-scripts/poe-ninja.js"],
      runAt: "document_idle",
    },
  },
  {
    key: "maxroll",
    origins: ["https://maxroll.gg/*"],
    script: {
      id: "maxroll",
      matches: ["https://maxroll.gg/poe2/build-guides/*"],
      js: ["content-scripts/maxroll.js"],
      runAt: "document_idle",
    },
  },
] as const satisfies readonly BadgeHost[];

export type BadgeHostKey = (typeof BADGE_HOSTS)[number]["key"];
