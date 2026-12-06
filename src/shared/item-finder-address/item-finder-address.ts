import { fragmentOfPairs, pairsOfFragment } from "../fragment-pairs/fragment-pairs.ts";


export const THE_TRADE_LINK_PARAMETER: string = "trade";

export interface BuildFragment {
  readonly slot: string;
  readonly set: string;
  readonly build: string;
}

export const itemFinderAddressFor = (site: string, tradeLink: string): string =>
  `${site}/?${THE_TRADE_LINK_PARAMETER}=${encodeURIComponent(tradeLink)}`;

export const buildFragmentFor = (fragment: BuildFragment): string => fragmentOfPairs(KEYS_IN_ORDER.map((key) => [key, fragment[key]] as const));

export const buildFragmentOf = (fragment: string): BuildFragment | null => {
  const values = pairsOfFragment(fragment);
  const slot = values.get(FRAGMENT_KEYS.slot) ?? "";
  const set = values.get(FRAGMENT_KEYS.set) ?? "";
  const build = values.get(FRAGMENT_KEYS.build) ?? "";

  return slot === "" || set === "" || build === "" ? null : { slot, set, build };
};

export const pathOfBuildingCodeFragmentFor = (code: string): string => fragmentOfPairs([[FRAGMENT_KEYS.build, code]]);

export const pathOfBuildingCodeFragmentOf = (fragment: string): string | null => {
  const build = pairsOfFragment(fragment).get(FRAGMENT_KEYS.build) ?? "";

  return build === "" || buildFragmentOf(fragment) !== null ? null : build;
};

const FRAGMENT_KEYS = { slot: "slot", set: "set", build: "build" } as const;

const KEYS_IN_ORDER = [FRAGMENT_KEYS.slot, FRAGMENT_KEYS.set, FRAGMENT_KEYS.build] as const;
