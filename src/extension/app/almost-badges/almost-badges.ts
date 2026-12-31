import { THE_BADGE_ART, THE_LETTER_A_ART } from "../models/badge-art.ts";
import { type BadgePresses, badgePressesOn } from "./badge-press/badge-press.ts";
import { badgeStyleOf } from "./badge-style/badge-style.ts";
import { BADGE_CLASSES, PILL_INSET_FROM_THE_TILE_IN_PIXELS, DISPLAY_FONT, GROWN_LETTER_A_IN_PIXELS } from "./models/badge-parts.ts";
import { BADGE_SUSPICIONS, BADGE_SUSPICION_SOURCE } from "./models/badge-suspicions.ts";
import type { BadgeLook } from "./models/badge-look.ts";
import type { FoundItem, ItemReading } from "./models/item-reading.ts";
import type { PageWindow } from "./models/page-window.ts";
import { type PageVisits, suspectAPageWithoutItems } from "./page-without-items/page-without-items.ts";
import type { ExtensionErrorReports } from "../error-reports/error-reports.ts";
import type { ExtensionCopy } from "../models/extension-copy.ts";


export interface BadgeNeeds {
  readonly site: string;
  readonly copy: Pick<ExtensionCopy, "openInAlmost" | "badgeWordAfterItsA" | "badgeTooltip" | "badgeOpening" | "badgeOpeningTooltip" | "badgeNoBuild" | "badgeNoBuildTooltip">;
  readonly fontAddress: string;
  readonly look: BadgeLook;
  readonly reports: Pick<ExtensionErrorReports, "suspect" | "erred">;
}

interface BuiltBadge {
  readonly badge: HTMLAnchorElement;
  readonly pill: HTMLElement;
  readonly text: HTMLElement;
}

type ItemOfABadge = Pick<FoundItem, "key" | "address" | "readAheadOfAPress" | "askForItsBuild">;

type ItemOfEachBadge = WeakMap<Element, ItemOfABadge>;

interface Scanning {
  readonly page: Document;
  readonly view: PageWindow;
  readonly needs: BadgeNeeds;
  readonly reading: ItemReading;
  readonly itemOfEachBadge: ItemOfEachBadge;
  readonly visits: PageVisits;
  readonly presses: BadgePresses;
}

export const badgeTheItems = (page: Document, needs: BadgeNeeds, reading: ItemReading): (() => void) => {
  const view = viewOf(page);
  const visits = suspectAPageWithoutItems(view, reading.itemPages, () => {
    needs.reports.suspect({ source: BADGE_SUSPICION_SOURCE, reason: reading.noItemSuspicion });
  });
  const itemOfEachBadge: ItemOfEachBadge = new WeakMap();
  const presses = badgePressesOn({
    page,
    copy: needs.copy,
    askForTheBuildOf: (badge) => itemOfEachBadge.get(badge)?.askForItsBuild ?? null,
    makeTheAddressWhole: (badge) => {
      scanThePage();
      keepTheAddressCurrent(badge, itemOfEachBadge);
    },
    noBuildGiven: () => {
      needs.reports.suspect({ source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.noCodeAnswered });
    },
  });
  const scanning: Scanning = { page, view, needs, reading, itemOfEachBadge, visits, presses };
  const scanThePage = (): void => {
    try {
      scan(scanning);
    } catch (error) {
      needs.reports.erred(error);
    }
  };
  const frame = oncePerFrame(view, scanThePage);
  const watcher = new view.MutationObserver(frame.request);

  scanThePage();
  watcher.observe(page.body, { childList: true, subtree: true, attributeFilter: WATCHED_ATTRIBUTES });

  return () => {
    watcher.disconnect();
    frame.cancel();
    visits.stop();
  };
};

const BADGE_STYLE_ID = "almost-guide-badge-style";

const WATCHED_ATTRIBUTES = ["href", "value"];

const EVENTS_BEFORE_IT_OPENS = ["pointerdown", "focus"] as const;

const EVENTS_AHEAD_OF_A_PRESS = ["pointerenter", "focus"] as const;

const POSITION_THAT_IGNORES_OFFSETS = "static";

const POSITION_THAT_HOLDS_A_BADGE = "relative";

const EDGES_OF_THE_TILE = 2;

const OUT_OF_THE_TAB_ORDER = -1;

const BADGE_ART_ADDRESS = `data:image/svg+xml,${encodeURIComponent(THE_BADGE_ART)}`;

const LETTER_A_ADDRESS = `data:image/svg+xml,${encodeURIComponent(THE_LETTER_A_ART)}`;

const viewOf = (page: Document): PageWindow => {
  if (page.defaultView === null) {
    throw new Error("A page with no window cannot be watched for items to badge");
  }

  return page.defaultView;
};

const oncePerFrame = (view: PageWindow, work: () => void): { readonly request: () => void; readonly cancel: () => void } => {
  let waiting: number | null = null;

  return {
    request: () => {
      waiting ??= view.requestAnimationFrame(() => {
        waiting = null;
        work();
      });
    },
    cancel: () => {
      if (waiting !== null) {
        view.cancelAnimationFrame(waiting);
        waiting = null;
      }
    },
  };
};

const scan = (scanning: Scanning): void => {
  const { view, needs, reading, visits } = scanning;
  const found = reading.itemsIn(view, needs.site);

  visits.scanned(found);

  for (const reason of found.suspicions) {
    needs.reports.suspect({ source: BADGE_SUSPICION_SOURCE, reason });
  }

  dropTheBadgesWhoseItemWent(scanning, found.items);

  for (const item of found.items) {
    badgeTheItem(item, scanning);
  }

  keepEveryAddressCurrent(scanning, found.items);
};

const itemOfABadgeOf = ({ key, address, readAheadOfAPress, askForItsBuild }: FoundItem): ItemOfABadge => ({ key, address, readAheadOfAPress, askForItsBuild });

const isTheItemOf = (badge: Element, badged: ItemOfABadge, item: FoundItem): boolean =>
  item.tile === badge.parentElement && item.key === badged.key;

const keepEveryAddressCurrent = ({ page, itemOfEachBadge }: Scanning, items: readonly FoundItem[]): void => {
  for (const badge of page.querySelectorAll(`.${BADGE_CLASSES.badge}`)) {
    const badged = itemOfEachBadge.get(badge) ?? null;
    const itsItem = badged === null ? null : (items.find((item) => isTheItemOf(badge, badged, item)) ?? null);

    if (badged !== null && itsItem !== null) {
      itemOfEachBadge.set(badge, itemOfABadgeOf(itsItem));
      keepTheAddressCurrent(badge, itemOfEachBadge);
    }
  }
};

const keepTheAddressCurrent = (badge: Element, itemOfEachBadge: ItemOfEachBadge): void => {
  const address = itemOfEachBadge.get(badge)?.address() ?? null;

  if (address !== null && badge.getAttribute("href") !== address) {
    badge.setAttribute("href", address);
  }
};

const readAheadOfAPressOn = async (badge: Element, itemOfEachBadge: ItemOfEachBadge): Promise<void> => {
  const read = itemOfEachBadge.get(badge)?.readAheadOfAPress ?? null;

  if (read !== null) {
    await read();
    keepTheAddressCurrent(badge, itemOfEachBadge);
  }
};

const dropTheBadgesWhoseItemWent = ({ page, itemOfEachBadge }: Scanning, items: readonly FoundItem[]): void => {
  for (const badge of page.querySelectorAll(`.${BADGE_CLASSES.badge}`)) {
    const badged = itemOfEachBadge.get(badge) ?? null;

    if (badged === null || !items.some((item) => isTheItemOf(badge, badged, item))) {
      badge.remove();
    }
  }
};

const badgeTheItem = (item: FoundItem, scanning: Scanning): void => {
  const { page, view, needs, itemOfEachBadge, presses } = scanning;
  const { tile } = item;

  if (tile.querySelector(`.${BADGE_CLASSES.badge}`) !== null) {
    return;
  }

  const built = buildBadge(page, needs, item, itemOfEachBadge);

  itemOfEachBadge.set(built.badge, itemOfABadgeOf(item));
  addTheStyle(page, needs);
  keepTheBadgeInside(tile, view);
  tile.append(built.badge);
  growWhereThereIsRoom(tile, built);
  presses.watch(built.badge);
};

const addTheStyle = (page: Document, needs: BadgeNeeds): void => {
  if (page.getElementById(BADGE_STYLE_ID) !== null) {
    return;
  }

  const style = page.createElement("style");

  style.id = BADGE_STYLE_ID;
  style.textContent = fontFaceOf(needs.fontAddress) + badgeStyleOf(needs.look);
  page.head.append(style);
};

const fontFaceOf = (fontAddress: string): string =>
  `@font-face{font-family:"${DISPLAY_FONT}";font-style:normal;font-weight:700;font-display:swap;src:url(${fontAddress}) format("woff2")}`;

const keepTheBadgeInside = (tile: HTMLElement, view: PageWindow): void => {
  if (view.getComputedStyle(tile).position === POSITION_THAT_IGNORES_OFFSETS) {
    tile.style.position = POSITION_THAT_HOLDS_A_BADGE;
  }
};

const buildBadge = (page: Document, needs: BadgeNeeds, item: FoundItem, itemOfEachBadge: ItemOfEachBadge): BuiltBadge => {
  const badge = page.createElement("a");
  const pill = partOf(page, "span", BADGE_CLASSES.pill);
  const art = partOf(page, "img", BADGE_CLASSES.icon);
  const letter = partOf(page, "img", BADGE_CLASSES.letter);
  const word = partOf(page, "span", BADGE_CLASSES.word);
  const text = partOf(page, "span", BADGE_CLASSES.text);
  const tooltip = partOf(page, "span", BADGE_CLASSES.tooltip);

  badge.className = BADGE_CLASSES.badge;
  badge.setAttribute("href", item.address());

  for (const event of EVENTS_BEFORE_IT_OPENS) {
    badge.addEventListener(event, () => {
      keepTheAddressCurrent(badge, itemOfEachBadge);
    });
  }

  for (const event of EVENTS_AHEAD_OF_A_PRESS) {
    badge.addEventListener(event, () => {
      readAheadOfAPressOn(badge, itemOfEachBadge).catch((error: unknown) => {
        needs.reports.erred(error);
      });
    });
  }

  if (!item.inTabOrder) {
    badge.tabIndex = OUT_OF_THE_TAB_ORDER;
  }

  badge.target = "_blank";
  badge.rel = "noopener";
  art.src = BADGE_ART_ADDRESS;
  art.alt = "";
  letter.src = LETTER_A_ADDRESS;
  letter.alt = "";
  text.textContent = needs.copy.badgeWordAfterItsA;
  word.setAttribute("aria-hidden", "true");
  tooltip.setAttribute("aria-hidden", "true");
  word.append(text);
  pill.append(art, letter, word, tooltip);
  badge.append(pill);

  return { badge, pill, text };
};

const partOf = <Tag extends "span" | "img">(page: Document, tag: Tag, className: string): HTMLElementTagNameMap[Tag] => {
  const part = page.createElement(tag);

  part.className = className;

  return part;
};

const growWhereThereIsRoom = (tile: Element, built: BuiltBadge): void => {
  for (const [target, event] of [
    [tile, "pointerenter"],
    [built.badge, "pointerenter"],
    [built.badge, "focus"],
  ] as const) {
    target.addEventListener(event, () => {
      measureTheRoom(tile, built);
    });
  }
};

const measureTheRoom = (tile: Element, built: BuiltBadge): void => {
  built.badge.classList.toggle(BADGE_CLASSES.roomy, grownWidthOf(built) <= tile.clientWidth);
};

const grownWidthOf = ({ pill, text }: BuiltBadge): number =>
  pill.offsetWidth - pill.clientWidth + GROWN_LETTER_A_IN_PIXELS + text.offsetWidth + PILL_INSET_FROM_THE_TILE_IN_PIXELS * EDGES_OF_THE_TILE;
