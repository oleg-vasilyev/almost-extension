import { describe, expect, it, vi } from "vitest";
import type { BadgeHost } from "../../models/badge-hosts.ts";
import { hostStates } from "./host-states.ts";


const script = { id: "an-id", matches: ["https://a.test/*"], js: ["content-scripts/a.js"], runAt: "document_idle" } as const;

const FIRST: BadgeHost = { key: "first", origins: ["https://first.test/*"], script };

const SECOND: BadgeHost = { key: "second", origins: ["https://second.test/*", "https://www.second.test/*"], script };

const THIRD: BadgeHost = { key: "third", origins: ["https://third.test/*"], script };

const containingOnly = (granted: readonly string[]) =>
  vi.fn(async ({ origins }: { origins: string[] }) => {
    await Promise.resolve();

    return origins.every((origin) => granted.includes(origin));
  });

describe("hostStates", () => {
  it("says every host is off when none is granted, in the model's order", async () => {
    expect(await hostStates([FIRST, SECOND, THIRD], containingOnly([]))).toEqual([
      { host: FIRST, on: false },
      { host: SECOND, on: false },
      { host: THIRD, on: false },
    ]);
  });

  it("says every host is on when every host is granted", async () => {
    const contains = containingOnly(["https://first.test/*", "https://second.test/*", "https://www.second.test/*", "https://third.test/*"]);

    expect(await hostStates([FIRST, SECOND, THIRD], contains)).toEqual([
      { host: FIRST, on: true },
      { host: SECOND, on: true },
      { host: THIRD, on: true },
    ]);
  });

  it("keeps a granted host beside the ones that are not, each in its place", async () => {
    expect(await hostStates([FIRST, SECOND, THIRD], containingOnly(["https://first.test/*", "https://third.test/*"]))).toEqual([
      { host: FIRST, on: true },
      { host: SECOND, on: false },
      { host: THIRD, on: true },
    ]);
  });

  it("asks Chrome once per host, with all of the host's origins together, so a host with one origin missing is off", async () => {
    const contains = containingOnly(["https://second.test/*"]);

    expect(await hostStates([FIRST, SECOND], contains)).toEqual([
      { host: FIRST, on: false },
      { host: SECOND, on: false },
    ]);
    expect(contains.mock.calls).toEqual([[{ origins: ["https://first.test/*"] }], [{ origins: ["https://second.test/*", "https://www.second.test/*"] }]]);
  });

  it("says nothing for no hosts", async () => {
    expect(await hostStates([], containingOnly([]))).toEqual([]);
  });
});
