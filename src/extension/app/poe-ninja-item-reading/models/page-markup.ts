export const PAGE_SELECTORS = {
  code: 'input[aria-label="Import code for Path of Building"]',
  equipment: '[class*="_equipment_"]',
  childrenOfAPart: ":scope > *",
  tilesOfAPart: ":scope > .group",
  weaponTabs: "div",
  sectionHeading: "h3",
  cardsOfASection: ".w-16",
} as const;

export const PAGE_TEXTS = {
  jewelSectionHeading: "Base Jewels",
  coinSectionHeading: "Coins",
  weaponTabTwo: "II",
} as const;

export const PAGE_CLASSES = {
  tile: "group",
  dimmedTab: "opacity-35",
} as const;

export const WEAPON_TAB_AREA_BY_WEAPON_AREA: ReadonlyMap<string, string> = new Map([
  ["Weapon", "WTab"],
  ["Offhand", "OTab"],
]);

export const GRID_AREA_IN_A_STYLE_ATTRIBUTE = /(?:^|;)\s*grid-area\s*:\s*([^;\s]+)/u;
