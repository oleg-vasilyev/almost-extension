export const THE_TRADE_LINK_PARAMETER: string = "trade";

export interface BuildFragment {
  readonly slot: string;
  readonly set: string;
  readonly build: string;
}

export const itemFinderAddressFor = (site: string, tradeLink: string): string =>
  `${site}/?${THE_TRADE_LINK_PARAMETER}=${encodeURIComponent(tradeLink)}`;

export const buildFragmentFor = (fragment: BuildFragment): string =>
  `${FRAGMENT_START}${KEYS_IN_ORDER.map((key) => `${key}${A_VALUE_FOLLOWS}${encodeURIComponent(fragment[key])}`).join(PAIRS_APART)}`;

export const buildFragmentOf = (fragment: string): BuildFragment | null => {
  const values = new Map(pairsOf(fragment));
  const slot = values.get(FRAGMENT_KEYS.slot) ?? "";
  const set = values.get(FRAGMENT_KEYS.set) ?? "";
  const build = values.get(FRAGMENT_KEYS.build) ?? "";

  return slot === "" || set === "" || build === "" ? null : { slot, set, build };
};

export const pathOfBuildingCodeFragmentFor = (code: string): string =>
  `${FRAGMENT_START}${FRAGMENT_KEYS.build}${A_VALUE_FOLLOWS}${encodeURIComponent(code)}`;

export const pathOfBuildingCodeFragmentOf = (fragment: string): string | null => {
  const build = new Map(pairsOf(fragment)).get(FRAGMENT_KEYS.build) ?? "";

  return build === "" || buildFragmentOf(fragment) !== null ? null : build;
};

const FRAGMENT_KEYS = { slot: "slot", set: "set", build: "build" } as const;

const FRAGMENT_START = "#";

const A_VALUE_FOLLOWS = "=";

const PAIRS_APART = "&";

const KEYS_IN_ORDER = [FRAGMENT_KEYS.slot, FRAGMENT_KEYS.set, FRAGMENT_KEYS.build] as const;

const pairsOf = (fragment: string): readonly (readonly [string, string])[] =>
  withoutItsStart(fragment)
    .split(PAIRS_APART)
    .flatMap((pair) => {
      const at = pair.indexOf(A_VALUE_FOLLOWS);

      return at < 0 ? [] : [[pair.slice(0, at), decodedOrEmpty(pair.slice(at + A_VALUE_FOLLOWS.length))] as const];
    });

const withoutItsStart = (fragment: string): string => (fragment.startsWith(FRAGMENT_START) ? fragment.slice(FRAGMENT_START.length) : fragment);

const decodedOrEmpty = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
};
