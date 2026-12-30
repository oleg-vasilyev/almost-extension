import { A_PRESS_MAY_STILL_OPEN_A_TAB_WITHIN_MS } from "../../almost-badges/models/press-limit.ts";
import { GUIDE_BUILD_KINDS, type GuideBuild, type GuideBuildOf } from "../models/guide-build.ts";


export const guideBuildsAskedWith = (askMaxroll: typeof fetch): GuideBuildOf => {
  const given = new Map<string, GuideBuild>();

  return (profileId) => {
    const build = given.get(profileId) ?? null;

    return build === null
      ? {
          kind: GUIDE_BUILD_KINDS.notAsked,
          ask: async () => {
            const answered = await buildAt(profileId, askMaxroll);

            if (answered !== null) {
              given.set(profileId, answered);
            }

            return answered !== null;
          },
        }
      : { kind: GUIDE_BUILD_KINDS.given, build };
  };
};

const THE_PROFILES = "https://planners.maxroll.gg/profiles/load/poe2/";

const buildAt = async (profileId: string, askMaxroll: typeof fetch): Promise<GuideBuild | null> => {
  try {
    const answer = await askMaxroll(`${THE_PROFILES}${encodeURIComponent(profileId)}`, { signal: AbortSignal.timeout(A_PRESS_MAY_STILL_OPEN_A_TAB_WITHIN_MS) });

    return answer.ok ? buildIn(await answer.json()) : null;
  } catch {
    return null;
  }
};

const buildIn = (profile: unknown): GuideBuild | null => {
  const packed = isAnObject(profile) ? profile["data"] : null;
  const build: unknown = typeof packed === "string" ? JSON.parse(packed) : null;

  return isAnObject(build) ? build : null;
};

const isAnObject = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null && !Array.isArray(value);
