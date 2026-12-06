import { describe, expect, it, vi } from "vitest";
import type { BadgeHost } from "../../models/badge-hosts.ts";
import { hostsToOffer } from "./hosts-to-offer.ts";


const script = { id: "an-id", matches: ["https://a.test/*"], js: ["content-scripts/a.js"], runAt: "document_idle" } as const;

const FIRST: BadgeHost = { key: "first", origins: ["https://first.test/*"], script };

const SECOND: BadgeHost = { key: "second", origins: ["https://second.test/*", "https://www.second.test/*"], script };

const THIRD: BadgeHost = { key: "third", origins: ["https://third.test/*"], script };

const containingOnly = (granted: readonly string[]) =>
  vi.fn(async ({ origins }: { origins: string[] }) => {
    await Promise.resolve();

    return origins.every((origin) => granted.includes(origin));
  });

describe("hostsToOffer", () => {
  it("offers every host when none is granted, in the model's order", async () => {
    expect(await hostsToOffer([FIRST, SECOND, THIRD], containingOnly([]))).toEqual([FIRST, SECOND, THIRD]);
  });

  it("offers nothing when every host is granted", async () => {
    const contains = containingOnly(["https://first.test/*", "https://second.test/*", "https://www.second.test/*", "https://third.test/*"]);

    expect(await hostsToOffer([FIRST, SECOND, THIRD], contains)).toEqual([]);
  });

  it("offers only the hosts that are not granted, so a chip goes once its host is allowed", async () => {
    expect(await hostsToOffer([FIRST, SECOND, THIRD], containingOnly(["https://first.test/*", "https://third.test/*"]))).toEqual([SECOND]);
  });

  it("asks Chrome once per host, with all of the host's origins together, so a host with one origin missing is still offered", async () => {
    const contains = containingOnly(["https://second.test/*"]);

    expect(await hostsToOffer([FIRST, SECOND], contains)).toEqual([FIRST, SECOND]);
    expect(contains.mock.calls).toEqual([[{ origins: ["https://first.test/*"] }], [{ origins: ["https://second.test/*", "https://www.second.test/*"] }]]);
  });

  it("offers nothing for no hosts", async () => {
    expect(await hostsToOffer([], containingOnly([]))).toEqual([]);
  });
});
