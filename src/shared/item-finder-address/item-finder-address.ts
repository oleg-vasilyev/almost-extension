import { fragmentOfPairs, pairsOfFragment } from "../fragment-pairs/fragment-pairs.ts";


export const THE_TRADE_LINK_PARAMETER: string = "trade";

export const THE_ANOINT_PARAMETER: string = "anoint";

export interface BuildFragment {
  readonly slot: string;
  readonly set: string;
  readonly build: string;
}

export const itemFinderAddressFor = (site: string, tradeLink: string): string =>
  `${site}/?${THE_TRADE_LINK_PARAMETER}=${encodeURIComponent(tradeLink)}`;

export const itemFinderAddressWithAnAnointFor = (site: string, tradeLink: string, anoint: string): string =>
  `${itemFinderAddressFor(site, tradeLink)}&${THE_ANOINT_PARAMETER}=${encodeURIComponent(anoint)}`;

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

export const maxrollItemFragmentFor = (item: unknown): string => fragmentOfPairs([[FRAGMENT_KEYS.maxrollItem, jsonThatOutlivesARewrite(item)]]);

export const maxrollItemJsonOf = (fragment: string): string | null => {
  const json = pairsOfFragment(fragment).get(FRAGMENT_KEYS.maxrollItem) ?? "";

  return json === "" ? null : json;
};

const FRAGMENT_KEYS = { slot: "slot", set: "set", build: "build", maxrollItem: "maxroll" } as const;

const KEYS_IN_ORDER = [FRAGMENT_KEYS.slot, FRAGMENT_KEYS.set, FRAGMENT_KEYS.build] as const;

const WHAT_A_ROUTER_LEAVES_BARE = /[&#]/gu;

const HEXADECIMAL = 16;

const DIGITS_OF_AN_ESCAPE = 4;

const jsonThatOutlivesARewrite = (item: unknown): string => JSON.stringify(item).replace(WHAT_A_ROUTER_LEAVES_BARE, unicodeEscapeOf);

const unicodeEscapeOf = (character: string): string => `\\u${character.charCodeAt(0).toString(HEXADECIMAL).padStart(DIGITS_OF_AN_ESCAPE, "0")}`;
