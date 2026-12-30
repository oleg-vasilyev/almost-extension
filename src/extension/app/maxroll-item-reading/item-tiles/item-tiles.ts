import { A_JEWEL_INSIDE_AN_ITEM, EQUIPMENT_TAB, PAGE_CLASSES, PAGE_SELECTORS, THE_SLOT_IN_A_CLASS } from "../models/page-markup.ts";


export interface ItemTile {
  readonly tile: HTMLElement;
  readonly slot: string;
}

export const itemTilesOn = (page: Document): readonly ItemTile[] =>
  [...page.querySelectorAll<HTMLElement>(PAGE_SELECTORS.tile)]
    .filter((tile) => !tile.classList.contains(PAGE_CLASSES.emptyTile))
    .flatMap((tile) => {
      const slot = THE_SLOT_IN_A_CLASS.exec(tile.className)?.groups?.["slot"] ?? null;

      return slot === null || slot === A_JEWEL_INSIDE_AN_ITEM ? [] : [{ tile, slot }];
    });

export const showsEquipment = (page: Document): boolean =>
  page.querySelector(PAGE_SELECTORS.tile) !== null || [...page.querySelectorAll(PAGE_SELECTORS.tab)].some((tab) => tab.textContent.trim() === EQUIPMENT_TAB);
