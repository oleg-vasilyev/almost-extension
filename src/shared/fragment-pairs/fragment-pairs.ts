export type FragmentPair = readonly [key: string, value: string];

export const fragmentOfPairs = (pairs: readonly FragmentPair[]): string =>
  `${FRAGMENT_START}${pairs.map(([key, value]) => `${key}${A_VALUE_FOLLOWS}${encodeURIComponent(value)}`).join(PAIRS_APART)}`;

export const pairsOfFragment = (fragment: string): ReadonlyMap<string, string> =>
  new Map(
    withoutItsStart(fragment)
      .split(PAIRS_APART)
      .flatMap((pair) => {
        const at = pair.indexOf(A_VALUE_FOLLOWS);

        return at < 0 ? [] : [[pair.slice(0, at), decodedOrEmpty(pair.slice(at + A_VALUE_FOLLOWS.length))] as const];
      }),
  );

const FRAGMENT_START = "#";

const A_VALUE_FOLLOWS = "=";

const PAIRS_APART = "&";

const withoutItsStart = (fragment: string): string => (fragment.startsWith(FRAGMENT_START) ? fragment.slice(FRAGMENT_START.length) : fragment);

const decodedOrEmpty = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
};
