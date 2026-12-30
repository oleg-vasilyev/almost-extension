import { beforeEach, describe, expect, it, vi } from "vitest";
import { A_PRESS_MAY_STILL_OPEN_A_TAB_WITHIN_MS } from "../../almost-badges/models/press-limit.ts";
import { GUIDE_BUILD_KINDS, type GuideBuild, type GuideBuildAsking, type GuideBuildOf } from "../models/guide-build.ts";
import { guideBuildsAskedWith } from "./build-asking.ts";


const ONCE = 1;

const OK = 200;

const NOT_FOUND = 404;

const A_PROFILE = "a-profile-only-this-spec-names";

const AN_OTHER_PROFILE = "an-other-profile-only-this-spec-names";

const A_BUILD: GuideBuild = { items: { "1": "an item only this spec's build holds" } };

const AN_OTHER_BUILD: GuideBuild = { items: { "2": "an item only this spec's other build holds" } };

const fetchSpy = vi.fn<typeof fetch>();

const timeoutSpy = vi.spyOn(AbortSignal, "timeout");

const profileHolding = (build: GuideBuild): string => JSON.stringify({ data: JSON.stringify(build) });

const answering = (body: string, status = OK): void => {
  fetchSpy.mockImplementation(async () => Promise.resolve(new Response(body, { status })));
};

const askOf = (asking: GuideBuildAsking): (() => Promise<boolean>) => {
  if (asking.kind !== GUIDE_BUILD_KINDS.notAsked) {
    throw new Error(`The build is ${asking.kind}, so there is nothing to ask.`);
  }

  return asking.ask;
};

const askedFor = async (buildOf: GuideBuildOf, profile = A_PROFILE): Promise<boolean> => askOf(buildOf(profile))();

describe("guideBuildsAskedWith", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchSpy.mockReset();
    answering(profileHolding(A_BUILD));
  });

  it("asks nothing until the ask is called", () => {
    const asking = guideBuildsAskedWith(fetchSpy)(A_PROFILE);

    expect(asking.kind).toBe(GUIDE_BUILD_KINDS.notAsked);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("asks the planner for the profile, its name encoded into the address", async () => {
    await askedFor(guideBuildsAskedWith(fetchSpy), "a profile/with?marks#");

    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("https://planners.maxroll.gg/profiles/load/poe2/a%20profile%2Fwith%3Fmarks%23");
  });

  it("gives up once a press may no longer open a tab, and asks with that limit alone", async () => {
    await askedFor(guideBuildsAskedWith(fetchSpy));

    expect(timeoutSpy).toHaveBeenCalledExactlyOnceWith(A_PRESS_MAY_STILL_OPEN_A_TAB_WITHIN_MS);
    expect(fetchSpy.mock.calls[0]?.[1]).toStrictEqual({ signal: timeoutSpy.mock.results[0]?.value });
  });

  it("says yes and gives the build unpacked from the answer's data from then on, asking no second time", async () => {
    const buildOf = guideBuildsAskedWith(fetchSpy);

    expect(await askedFor(buildOf)).toBe(true);
    expect(buildOf(A_PROFILE)).toEqual({ kind: GUIDE_BUILD_KINDS.given, build: A_BUILD });
    expect(buildOf(A_PROFILE)).toEqual({ kind: GUIDE_BUILD_KINDS.given, build: A_BUILD });
    expect(fetchSpy).toHaveBeenCalledTimes(ONCE);
  });

  it("keeps two profiles' builds apart, each asked for by its own name", async () => {
    const buildOf = guideBuildsAskedWith(fetchSpy);

    await askedFor(buildOf);

    expect(buildOf(AN_OTHER_PROFILE).kind).toBe(GUIDE_BUILD_KINDS.notAsked);

    answering(profileHolding(AN_OTHER_BUILD));
    await askedFor(buildOf, AN_OTHER_PROFILE);

    expect(buildOf(A_PROFILE)).toEqual({ kind: GUIDE_BUILD_KINDS.given, build: A_BUILD });
    expect(buildOf(AN_OTHER_PROFILE)).toEqual({ kind: GUIDE_BUILD_KINDS.given, build: AN_OTHER_BUILD });
    expect(fetchSpy.mock.calls[1]?.[0]).toBe(`https://planners.maxroll.gg/profiles/load/poe2/${AN_OTHER_PROFILE}`);
  });

  it.each([
    ["a refusal, though its body holds a build", profileHolding(A_BUILD), NOT_FOUND],
    ["a body that is no JSON", "<!doctype html>", OK],
    ["JSON that is null", "null", OK],
    ["JSON that is an array", "[]", OK],
    ["no data", "{}", OK],
    ["data that is no string", JSON.stringify({ data: [JSON.stringify(A_BUILD)] }), OK],
    ["data that is an object, not packed", JSON.stringify({ data: A_BUILD }), OK],
    ["data that is broken JSON", JSON.stringify({ data: "{" }), OK],
    ["data that is a JSON array", JSON.stringify({ data: JSON.stringify([A_BUILD]) }), OK],
    ["data that is JSON null", JSON.stringify({ data: "null" }), OK],
    ["data that is a JSON string", JSON.stringify({ data: JSON.stringify("a build") }), OK],
  ])("says no for %s, and the build is still not asked for", async (_case, body, status) => {
    answering(body, status);

    const buildOf = guideBuildsAskedWith(fetchSpy);

    expect(await askedFor(buildOf)).toBe(false);
    expect(buildOf(A_PROFILE).kind).toBe(GUIDE_BUILD_KINDS.notAsked);
  });

  it("says no when the request itself fails, and the next ask may give the build", async () => {
    const buildOf = guideBuildsAskedWith(fetchSpy);

    fetchSpy.mockRejectedValueOnce(new Error("A network error only this spec throws"));

    expect(await askedFor(buildOf)).toBe(false);
    expect(buildOf(A_PROFILE).kind).toBe(GUIDE_BUILD_KINDS.notAsked);
    expect(await askedFor(buildOf)).toBe(true);
    expect(buildOf(A_PROFILE)).toEqual({ kind: GUIDE_BUILD_KINDS.given, build: A_BUILD });
  });
});
