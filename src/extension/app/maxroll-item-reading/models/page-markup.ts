export const PAGE_SELECTORS = {
  tile: ".poe2-PaperdollSlot",
  buildSection: "section",
  plannerLink: 'a[href*="/poe2/planner/"]',
  tabList: '[role="tablist"]',
  tab: '[role="tab"]',
  selectedTab: '[aria-selected="true"]',
  weaponSwap: ':scope > [class*="SwapButton"]',
} as const;

export const PAGE_CLASSES = { emptyTile: "poe2-empty" } as const;

export const THE_SLOT_IN_A_CLASS = /(?:^|\s)poe2-slot-(?<slot>\S+)/u;

export const THE_OPEN_WEAPON_SET = /_on__/u;

export const WEAPON_SLOTS = { weapon: "Weapon", offHand: "Offhand" } as const;

export const EQUIPMENT_TAB = "Equipment";

export const A_JEWEL_INSIDE_AN_ITEM = "ItemJewel";
