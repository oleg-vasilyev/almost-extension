import { describe, expect, it } from "vitest";
import { BADGE_HOSTS } from "./badge-hosts.ts";


const WITHOUT_THE_STAR = /\*$/u;

describe("BADGE_HOSTS", () => {
  it("names mobalytics and poe.ninja, asks for each one's origin and registers the badge's script for the guides' pages and for the characters' and the shared builds' pages, the script's file as the build writes it", () => {
    expect(BADGE_HOSTS).toEqual([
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
    ]);
  });

  it("keeps every page a host's script runs on inside the origins the player is asked to allow, since a script outside them would never run", () => {
    for (const host of BADGE_HOSTS) {
      for (const pattern of host.script.matches) {
        expect(host.origins.some((origin) => pattern.startsWith(origin.replace(WITHOUT_THE_STAR, "")))).toBe(true);
      }
    }
  });
});
