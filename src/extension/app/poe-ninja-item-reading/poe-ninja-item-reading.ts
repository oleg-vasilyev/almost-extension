import { buildPageAddressFor } from "@almost/shared/build-page-address/build-page-address.ts";
import { BADGED_ITEM_KINDS, type BadgedItem } from "@almost/shared/models/badged-item.ts";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { FoundItem, ItemReading, ItemsFound } from "../almost-badges/models/item-reading.ts";
import type { PageWindow } from "../almost-badges/models/page-window.ts";
import { A_CHARACTERS_ADDRESS } from "./models/character-address.ts";
import {
  GRID_AREA_IN_A_STYLE_ATTRIBUTE,
  PAGE_CLASSES,
  PAGE_SELECTORS,
  PAGE_TEXTS,
  WEAPON_TAB_AREA_BY_WEAPON_AREA,
} from "./models/page-markup.ts";
import { A_SHARED_BUILDS_ADDRESS } from "./models/shared-build-address.ts";
import { COIN_SLOTS_IN_ORDER, GEAR_SLOTS_BY_AREA, SLOTS_BY_AREA_BY_WEAPON_TAB, SLOTS_IN_ORDER_BY_FLASK_AREA } from "./models/slots-by-area.ts";
import { PAGE_CODE_KINDS, type PageCode, type PageCodeOn } from "./path-of-building-code-asking/models/page-code.ts";


interface TileRead {
  readonly tile: HTMLElement;
  readonly item: BadgedItem | null;
  readonly inTabOrder: boolean;
}

export const poeNinjaItemReading = (codeOn: PageCodeOn): ItemReading => ({
  itemsIn: (view, site) => itemsOnAPage(view, site, codeOn),
  itemPages: A_CHARACTERS_ADDRESS,
  noItemSuspicion: BADGE_SUSPICIONS.noItemSeen,
});

const NOTHING_FOUND: ItemsFound = { seen: 0, itemsExpected: true, items: [], suspicions: [] };

const NO_LABEL = "";

const NO_AREA = "";

const itemsOnAPage = (view: PageWindow, site: string, codeOn: PageCodeOn): ItemsFound => {
  const page = view.document;

  if (!holdsItems(view.location.pathname)) {
    return NOTHING_FOUND;
  }

  const code = codeOn(view);

  if (code.kind === PAGE_CODE_KINDS.nowhere) {
    return NOTHING_FOUND;
  }

  const tiles = [...equipmentTilesOn(page), ...coinTilesOn(page), ...jewelTilesOn(page)];
  const askForItsBuild = code.kind === PAGE_CODE_KINDS.notAsked ? code.ask : null;
  const items = tiles.flatMap((read) => foundItemOf(read, askForItsBuild, (item) => addressOf(site, item, codeOn(view))));

  return { seen: items.length, itemsExpected: true, items, suspicions: [] };
};

const holdsItems = (pathname: string): boolean => A_CHARACTERS_ADDRESS.test(pathname) || A_SHARED_BUILDS_ADDRESS.test(pathname);

const equipmentTilesOn = (page: Document): TileRead[] => {
  const equipment = page.querySelector<HTMLElement>(PAGE_SELECTORS.equipment);

  return equipment === null ? [] : [...gearTilesIn(equipment), ...flaskAndCharmTilesIn(equipment)];
};

const gearTilesIn = (equipment: HTMLElement): TileRead[] =>
  childrenOf(equipment)
    .filter((child) => child.classList.contains(PAGE_CLASSES.tile))
    .map((tile) => slotTileRead(tile, gearSlotOf(areaOf(tile), equipment)))
    .filter((read) => read.item !== null);

const gearSlotOf = (area: string, equipment: HTMLElement): string | null => {
  const tabsArea = WEAPON_TAB_AREA_BY_WEAPON_AREA.get(area) ?? null;
  const slotsUnderATab = tabsArea === null ? null : slotsUnderTheTabShownIn(equipment, tabsArea);

  return slotsUnderATab?.get(area) ?? GEAR_SLOTS_BY_AREA.get(area) ?? null;
};

const slotsUnderTheTabShownIn = (equipment: HTMLElement, tabsArea: string): ReadonlyMap<string, string> | null => {
  const tabs = childrenOf(equipment).find((child) => areaOf(child) === tabsArea) ?? null;
  const [shown = null] = [...(tabs?.querySelectorAll<HTMLElement>(PAGE_SELECTORS.weaponTabs) ?? [])]
    .filter((tab) => tab.querySelector(PAGE_SELECTORS.weaponTabs) === null && !tab.classList.contains(PAGE_CLASSES.dimmedTab))
    .flatMap((tab) => SLOTS_BY_AREA_BY_WEAPON_TAB.get(textOf(tab)) ?? []);

  return shown;
};

const flaskAndCharmTilesIn = (equipment: HTMLElement): TileRead[] =>
  childrenOf(equipment).flatMap((part) => {
    const slots = SLOTS_IN_ORDER_BY_FLASK_AREA.get(areaOf(part)) ?? null;

    return slots === null ? [] : tilesOf(part).map((tile, index) => slotTileRead(tile, slots[index] ?? null));
  });

const slotTileRead = (tile: HTMLElement, slot: string | null): TileRead => ({
  tile,
  item: slot === null ? null : { kind: BADGED_ITEM_KINDS.slot, slot },
  inTabOrder: true,
});

const jewelTilesOn = (page: Document): TileRead[] => cardsOfTheSection(page, PAGE_TEXTS.jewelSectionHeading).flatMap(jewelTileReadOf);

const jewelTileReadOf = (card: HTMLElement): TileRead[] => {
  const parts = childrenOf(card);
  const [tile = null] = parts;
  const label = labelOf(parts);

  return tile === null ? [] : [{ tile, item: label === NO_LABEL ? null : { kind: BADGED_ITEM_KINDS.jewel, label }, inTabOrder: false }];
};

const coinTilesOn = (page: Document): TileRead[] =>
  cardsOfTheSection(page, PAGE_TEXTS.coinSectionHeading).flatMap((card, index) => {
    const slot = COIN_SLOTS_IN_ORDER[index] ?? null;

    return labelledTileOf(card).flatMap((tile) => (slot === null ? [] : [{ tile, item: { kind: BADGED_ITEM_KINDS.slot, slot }, inTabOrder: false }]));
  });

const labelledTileOf = (card: HTMLElement): HTMLElement[] => {
  const parts = childrenOf(card);
  const [tile = null] = parts;

  return tile === null || labelOf(parts) === NO_LABEL ? [] : [tile];
};

const labelOf = (parts: readonly HTMLElement[]): string => (parts.length > 1 ? textOf(parts[parts.length - 1] ?? null) : NO_LABEL);

const cardsOfTheSection = (page: Document, headingText: string): HTMLElement[] => {
  const heading = [...page.querySelectorAll(PAGE_SELECTORS.sectionHeading)].find((candidate) => textOf(candidate) === headingText) ?? null;

  return [...(heading?.parentElement?.querySelectorAll<HTMLElement>(PAGE_SELECTORS.cardsOfASection) ?? [])];
};

const foundItemOf = ({ tile, item, inTabOrder }: TileRead, askForItsBuild: FoundItem["askForItsBuild"], addressFor: (item: BadgedItem) => string): FoundItem[] =>
  item === null ? [] : [{ tile, key: keyOf(item), address: () => addressFor(item), inTabOrder, readAheadOfAPress: null, askForItsBuild }];

const keyOf = (item: BadgedItem): string => {
  switch (item.kind) {
    case BADGED_ITEM_KINDS.slot:
      return `${item.kind}:${item.slot}`;
    case BADGED_ITEM_KINDS.jewel:
      return `${item.kind}:${item.label}`;
  }
};

const addressOf = (site: string, item: BadgedItem, code: PageCode): string => {
  switch (code.kind) {
    case PAGE_CODE_KINDS.given:
      return buildPageAddressFor(site, { code: code.code, item });
    case PAGE_CODE_KINDS.notAsked:
    case PAGE_CODE_KINDS.nowhere:
      return site;
  }
};

const childrenOf = (part: HTMLElement): HTMLElement[] => [...part.querySelectorAll<HTMLElement>(PAGE_SELECTORS.childrenOfAPart)];

const tilesOf = (part: HTMLElement): HTMLElement[] => [...part.querySelectorAll<HTMLElement>(PAGE_SELECTORS.tilesOfAPart)];

const areaOf = (part: Element): string => GRID_AREA_IN_A_STYLE_ATTRIBUTE.exec(part.getAttribute("style") ?? "")?.[1] ?? NO_AREA;

const textOf = (part: Element | null): string => (part?.textContent ?? "").replace(/\s+/gu, " ").trim();
