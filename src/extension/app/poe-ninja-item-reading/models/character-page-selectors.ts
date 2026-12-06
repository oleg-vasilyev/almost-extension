export const CHARACTER_PAGE_SELECTORS = {
  code: 'input[aria-label="Import code for Path of Building"]',
  equipment: '[class*="_equipment_"]',
  childrenOfAPart: ":scope > *",
  tilesOfAPart: ":scope > .group",
  weaponTabs: "div",
  jewelSectionHeading: "h3",
  jewelCards: ".w-16",
} as const;

export const CHARACTER_PAGE_TEXTS = {
  jewelSectionHeading: "Base Jewels",
  weaponTabTwo: "II",
} as const;

export const CHARACTER_PAGE_CLASSES = {
  tile: "group",
  dimmedTab: "opacity-35",
} as const;

export const WEAPON_TAB_AREA_BY_WEAPON_AREA: ReadonlyMap<string, string> = new Map([
  ["Weapon", "WTab"],
  ["Offhand", "OTab"],
]);

export const GRID_AREA_IN_A_STYLE_ATTRIBUTE = /(?:^|;)\s*grid-area\s*:\s*([^;\s]+)/u;
