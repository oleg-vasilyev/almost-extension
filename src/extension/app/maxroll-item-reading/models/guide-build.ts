export type GuideBuild = Readonly<Record<string, unknown>>;

export const GUIDE_BUILD_KINDS = {
  notAsked: "not-asked",
  given: "given",
} as const;

export type GuideBuildAsking =
  | { readonly kind: typeof GUIDE_BUILD_KINDS.notAsked; readonly ask: () => Promise<boolean> }
  | { readonly kind: typeof GUIDE_BUILD_KINDS.given; readonly build: GuideBuild };

export type GuideBuildOf = (profileId: string) => GuideBuildAsking;
