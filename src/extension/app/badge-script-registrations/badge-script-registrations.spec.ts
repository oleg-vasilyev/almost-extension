import { beforeEach, describe, expect, it, vi } from "vitest";
import { BADGE_SUSPICION_SOURCE, BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { ExtensionSuspicion } from "../error-reports/error-reports.ts";
import type { BadgeHost } from "../models/badge-hosts.ts";
import { holdTheBadgeScripts, type RegisteredScript } from "./badge-script-registrations.ts";
import { BadgeScriptingStub } from "./badge-script-registrations.stub.ts";


const A_HOST: BadgeHost = {
  key: "first",
  origins: ["https://first.test/*"],
  script: { id: "first", matches: ["https://first.test/guides/*"], js: ["content-scripts/first.js"], runAt: "document_idle" },
};

const ANOTHER_HOST: BadgeHost = {
  key: "second",
  origins: ["https://second.test/*"],
  script: { id: "second", matches: ["https://second.test/*"], js: ["content-scripts/second.js"], runAt: "document_start" },
};

const A_STALE_SCRIPT: RegisteredScript = { id: "retired", matches: ["https://retired.test/*"], js: ["content-scripts/retired.js"], runAt: "document_idle" };

const registrationOf = (host: BadgeHost, persistAcrossSessions = true): RegisteredScript => ({
  id: host.script.id,
  matches: [...host.script.matches],
  js: [...host.script.js],
  runAt: host.script.runAt,
  persistAcrossSessions,
});

const ONCE = 1;

const TWICE = 2;

const waitSpy = vi.fn<(milliseconds: number) => Promise<void>>();

const suspectSpy = vi.fn<(suspicion: ExtensionSuspicion) => void>();

describe("holdTheBadgeScripts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    waitSpy.mockResolvedValue();
  });

  it("registers every host's script when Chrome holds none, which is a fresh install or a profile that lost them", async () => {
    const scripting = new BadgeScriptingStub();

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST, ANOTHER_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(scripting.registerSpy.mock.calls).toEqual([
      [
        [
          { id: "first", matches: ["https://first.test/guides/*"], js: ["content-scripts/first.js"], runAt: "document_idle" },
          { id: "second", matches: ["https://second.test/*"], js: ["content-scripts/second.js"], runAt: "document_start" },
        ],
      ],
    ]);
    expect(scripting.updateSpy).not.toHaveBeenCalled();
    expect(scripting.unregisterSpy).not.toHaveBeenCalled();
  });

  it("calls nothing at all, at every start of the worker, when what Chrome holds already equals the model", async () => {
    const scripting = new BadgeScriptingStub([registrationOf(A_HOST), registrationOf(ANOTHER_HOST)]);

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST, ANOTHER_HOST], wait: waitSpy, suspect: suspectSpy });
    await holdTheBadgeScripts({ scripting, hosts: [A_HOST, ANOTHER_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(waitSpy).not.toHaveBeenCalled();
    expect(suspectSpy).not.toHaveBeenCalled();
    expect(scripting.registerSpy).not.toHaveBeenCalled();
    expect(scripting.updateSpy).not.toHaveBeenCalled();
    expect(scripting.unregisterSpy).not.toHaveBeenCalled();
  });

  it("registers only the host Chrome lacks, and leaves the held one as it is", async () => {
    const scripting = new BadgeScriptingStub([registrationOf(A_HOST, false)]);

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST, ANOTHER_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(scripting.registerSpy.mock.calls.flatMap(([scripts]) => scripts.map((script) => script.id))).toEqual(["second"]);
    expect(scripting.updateSpy).not.toHaveBeenCalled();
    expect(scripting.held.map((script) => script.id)).toEqual(["first", "second"]);
  });

  it("unregisters a held script the model no longer has, and touches no other", async () => {
    const scripting = new BadgeScriptingStub([A_STALE_SCRIPT, registrationOf(A_HOST)]);

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(scripting.unregisterSpy.mock.calls).toEqual([[["retired"]]]);
    expect(scripting.held).toEqual([registrationOf(A_HOST)]);
  });

  it.each([
    ["pages it matches", { ...registrationOf(A_HOST), matches: ["https://first.test/*"] }],
    ["files it runs", { ...registrationOf(A_HOST), js: ["content-scripts/older.js"] }],
    ["moment it starts at", { ...registrationOf(A_HOST), runAt: "document_start" as const }],
  ])("updates a held script whose %s differ from the model, rather than registering it twice", async (_what, held) => {
    const scripting = new BadgeScriptingStub([held]);

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(scripting.updateSpy.mock.calls).toEqual([
      [[{ id: "first", matches: ["https://first.test/guides/*"], js: ["content-scripts/first.js"], runAt: "document_idle" }]],
    ]);
    expect(scripting.registerSpy).not.toHaveBeenCalled();
    expect(scripting.held).toHaveLength(1);
  });

  it("brings Chrome to equal the model in one run when a script is stale, one is outdated and one is missing", async () => {
    const outdated = { ...registrationOf(A_HOST), js: ["content-scripts/older.js"] };
    const scripting = new BadgeScriptingStub([A_STALE_SCRIPT, outdated]);

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST, ANOTHER_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(scripting.held.map(({ id, matches, js, runAt }) => ({ id, matches, js, runAt }))).toEqual([
      { id: "first", matches: ["https://first.test/guides/*"], js: ["content-scripts/first.js"], runAt: "document_idle" },
      { id: "second", matches: ["https://second.test/*"], js: ["content-scripts/second.js"], runAt: "document_start" },
    ]);
  });

  it("looks again a moment later when Chrome refuses a script it is still registering and did not list, and registers the one it truly lacks, and tells of it as a suspicion", async () => {
    const scripting = new BadgeScriptingStub([], [registrationOf(A_HOST)]);
    waitSpy.mockImplementation(async () => {
      scripting.finishRegistering();
    });

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST, ANOTHER_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(waitSpy.mock.calls).toEqual([[1000]]);
    expect(suspectSpy.mock.calls).toEqual([[{ source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.retriedRegistration }]]);
    expect(scripting.held.map((script) => script.id)).toEqual(["first", "second"]);
  });

  it("updates the script Chrome was still registering when it turns out to be an outdated one", async () => {
    const scripting = new BadgeScriptingStub([], [{ ...registrationOf(A_HOST), js: ["content-scripts/older.js"] }]);
    waitSpy.mockImplementation(async () => {
      scripting.finishRegistering();
    });

    await holdTheBadgeScripts({ scripting, hosts: [A_HOST], wait: waitSpy, suspect: suspectSpy });

    expect(scripting.held.map((script) => script.js)).toEqual([["content-scripts/first.js"]]);
  });

  it("passes on Chrome's second refusal, so the worker's error reports see it, and looks no third time", async () => {
    const scripting = new BadgeScriptingStub();
    scripting.registerSpy
      .mockImplementationOnce(() => {
        throw new Error("the first refusal");
      })
      .mockImplementation(() => {
        throw new Error("the second refusal");
      });

    await expect(holdTheBadgeScripts({ scripting, hosts: [A_HOST], wait: waitSpy, suspect: suspectSpy })).rejects.toThrow("the second refusal");
    expect(waitSpy).toHaveBeenCalledTimes(ONCE);
    expect(scripting.registerSpy).toHaveBeenCalledTimes(TWICE);
    expect(suspectSpy).not.toHaveBeenCalled();
  });
});
