import { maxrollItemFragmentFor } from "@almost/shared/item-finder-address/item-finder-address.ts";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { FoundItem, ItemReading, ItemsFound } from "../almost-badges/models/item-reading.ts";
import type { PageWindow } from "../almost-badges/models/page-window.ts";
import { itemInAGuideSlot } from "./item-in-a-guide-slot/item-in-a-guide-slot.ts";
import { type ItemTile, itemTilesOn, showsEquipment } from "./item-tiles/item-tiles.ts";
import { A_MAXROLL_GUIDES_ADDRESS } from "./models/guide-address.ts";
import { GUIDE_BUILD_KINDS, type GuideBuildOf } from "./models/guide-build.ts";
import type { GuideSlot } from "./models/guide-slot.ts";
import { shownGuideSlotOf } from "./shown-guide-slot/shown-guide-slot.ts";


export const maxrollItemReading = (buildOf: GuideBuildOf): ItemReading => ({
  itemsIn: (view, site) => itemsOnAGuide({ view, site, buildOf }),
  itemPages: A_MAXROLL_GUIDES_ADDRESS,
  noItemSuspicion: BADGE_SUSPICIONS.noItemSeen,
});

interface GuideReading {
  readonly view: PageWindow;
  readonly site: string;
  readonly buildOf: GuideBuildOf;
}

const NOTHING_FOUND: ItemsFound = { seen: 0, itemsExpected: false, items: [], suspicions: [] };

const itemsOnAGuide = (reading: GuideReading): ItemsFound => {
  const { location, document: page } = reading.view;

  if (!A_MAXROLL_GUIDES_ADDRESS.test(location.pathname)) {
    return NOTHING_FOUND;
  }

  const items = itemTilesOn(page).flatMap((tile) => foundItemOf(tile, reading));

  return { seen: items.length, itemsExpected: showsEquipment(page), items, suspicions: [] };
};

const foundItemOf = (tile: ItemTile, reading: GuideReading): FoundItem[] => {
  const shown = shownGuideSlotOf(tile, reading.view);

  if (shown === null) {
    return [];
  }

  const asking = reading.buildOf(shown.profileId);

  return [
    {
      tile: tile.tile,
      key: `${shown.profileId}:${tile.slot}`,
      address: () => addressOf(tile, shown, reading),
      inTabOrder: true,
      readAheadOfAPress: null,
      askForItsBuild: asking.kind === GUIDE_BUILD_KINDS.notAsked ? asking.ask : null,
    },
  ];
};

const addressOf = (tile: ItemTile, lastShown: GuideSlot, { view, site, buildOf }: GuideReading): string => {
  const shownNow = shownGuideSlotOf(tile, view);
  const shown = shownNow !== null && shownNow.profileId === lastShown.profileId ? shownNow : lastShown;
  const asking = buildOf(shown.profileId);

  switch (asking.kind) {
    case GUIDE_BUILD_KINDS.given:
      return `${site}/${maxrollItemFragmentFor(itemInAGuideSlot(asking.build, shown))}`;
    case GUIDE_BUILD_KINDS.notAsked:
      return site;
  }
};
