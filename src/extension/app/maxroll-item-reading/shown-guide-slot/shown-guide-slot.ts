import type { PageWindow } from "../../almost-badges/models/page-window.ts";
import type { ItemTile } from "../item-tiles/item-tiles.ts";
import type { GuideSlot } from "../models/guide-slot.ts";
import { PAGE_SELECTORS, THE_OPEN_WEAPON_SET, WEAPON_SLOTS } from "../models/page-markup.ts";


export const shownGuideSlotOf = ({ tile, slot }: ItemTile, view: PageWindow): GuideSlot | null => {
  const section = tile.closest(PAGE_SELECTORS.buildSection);
  const variant = section === null ? null : shownVariantIn(section, view);

  return section === null || variant === null
    ? null
    : { ...variant, setIndex: shownSetIndexIn(section), slot: `${slot}${SLOTS_THE_SWAP_CHANGES.has(slot) ? setsNumberIn(shownWeaponSetOf(tile, view)) : ""}` };
};

const SLOTS_THE_SWAP_CHANGES: ReadonlySet<string> = new Set(Object.values(WEAPON_SLOTS));

const A_PLANNERS_PATH = /^\/poe2\/planner\/(?<profile>[^/]+)\/?$/u;

const THE_VARIANT_PARAMETER = "variant";

const THE_FIRST = 0;

const BEFORE_THE_LAST = -2;

const NOT_FOUND = -1;

const TRANSPARENT: ReadonlySet<string> = new Set(["", "transparent", "rgba(0, 0, 0, 0)"]);

const THE_FIRST_SETS_MARK = "::before";

const THE_SECOND_SETS_MARK = "::after";

const THE_SECOND_SET = 1;

const shownVariantIn = (section: Element, view: PageWindow): Pick<GuideSlot, "profileId" | "variantId"> | null =>
  [...section.querySelectorAll(PAGE_SELECTORS.plannerLink)].flatMap((link) => variantNamedBy(link.getAttribute("href") ?? "", view.location.origin))[THE_FIRST] ?? null;

const variantNamedBy = (href: string, origin: string): readonly Pick<GuideSlot, "profileId" | "variantId">[] => {
  const address = URL.parse(href, origin);
  const profileId = A_PLANNERS_PATH.exec(address?.pathname ?? "")?.groups?.["profile"] ?? null;
  const variantId = address?.searchParams.get(THE_VARIANT_PARAMETER) ?? null;

  return profileId === null || variantId === null ? [] : [{ profileId, variantId }];
};

const shownSetIndexIn = (section: Element): number => {
  const sets = [...section.querySelectorAll(PAGE_SELECTORS.tabList)].at(BEFORE_THE_LAST) ?? null;
  const open = [...(sets?.querySelectorAll(PAGE_SELECTORS.tab) ?? [])].findIndex((tab) => tab.matches(PAGE_SELECTORS.selectedTab));

  return open === NOT_FOUND ? THE_FIRST : open;
};

const shownWeaponSetOf = (tile: HTMLElement, view: PageWindow): number => {
  const swap = tile.parentElement?.querySelector(PAGE_SELECTORS.weaponSwap) ?? null;

  if (swap === null) {
    return THE_FIRST;
  }

  const open = [...swap.children].findIndex((set) => THE_OPEN_WEAPON_SET.test(set.className));

  return open === NOT_FOUND ? shownOfTwoSets(swap, view) : open;
};

const shownOfTwoSets = (swap: Element, view: PageWindow): number =>
  isLit(swap, THE_SECOND_SETS_MARK, view) && !isLit(swap, THE_FIRST_SETS_MARK, view) ? THE_SECOND_SET : THE_FIRST;

const isLit = (swap: Element, mark: string, view: PageWindow): boolean => !TRANSPARENT.has(view.getComputedStyle(swap, mark).backgroundColor);

const setsNumberIn = (set: number): string => (set === THE_FIRST ? "" : String(set + 1));
