import { fragmentOfPairs, pairsOfFragment, type FragmentPair } from "../fragment-pairs/fragment-pairs.ts";
import { BADGED_ITEM_KINDS, type BadgedItem } from "../models/badged-item.ts";
import { BUILD_PAGE_PATH, type BuildPageHandOver } from "../models/build-page-hand-over.ts";


export const buildPageAddressFor = (site: string, handOver: BuildPageHandOver): string =>
  `${site}/${BUILD_PAGE_PATH}${fragmentOfPairs([[FRAGMENT_KEYS.build, handOver.code], itemPairOf(handOver.item)])}`;

export const buildPageHandOverOf = (fragment: string): BuildPageHandOver | null => {
  const values = pairsOfFragment(fragment);
  const code = values.get(FRAGMENT_KEYS.build) ?? "";
  const item = badgedItemOf(values.get(FRAGMENT_KEYS.slot) ?? "", values.get(FRAGMENT_KEYS.jewel) ?? "");

  return code === "" || item === null ? null : { code, item };
};

const FRAGMENT_KEYS = { build: "build", slot: "slot", jewel: "jewel" } as const;

const itemPairOf = (item: BadgedItem): FragmentPair => {
  switch (item.kind) {
    case BADGED_ITEM_KINDS.slot:
      return [FRAGMENT_KEYS.slot, item.slot];
    case BADGED_ITEM_KINDS.jewel:
      return [FRAGMENT_KEYS.jewel, item.label];
  }
};

const badgedItemOf = (slot: string, label: string): BadgedItem | null => {
  if (slot !== "" && label === "") {
    return { kind: BADGED_ITEM_KINDS.slot, slot };
  }
  if (label !== "" && slot === "") {
    return { kind: BADGED_ITEM_KINDS.jewel, label };
  }
  return null;
};
