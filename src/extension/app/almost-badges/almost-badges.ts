import { itemFinderAddressFor, pathOfBuildingCodeFragmentFor } from "@almost/shared/item-finder-address/item-finder-address.ts";
import { THE_BADGE_ART, THE_LETTER_A_ART } from "./models/badge-art.ts";
import { BADGE_CLASSES, PILL_INSET_FROM_THE_TILE_IN_PIXELS, DISPLAY_FONT, GROWN_LETTER_A_IN_PIXELS, THE_BADGE_STYLE } from "./models/badge-style.ts";
import { BADGE_SUSPICION_SOURCE, BADGE_SUSPICIONS, type BadgeSuspicion } from "./models/badge-suspicions.ts";
import { A_GUIDES_ADDRESS } from "./models/guide-address.ts";
import { type GuideVisits, suspectAGuideWithoutTradeLinks } from "./guide-without-trade-links/guide-without-trade-links.ts";
import { pathOfBuildingCodeIn } from "./path-of-building-code-reading/path-of-building-code-reading.ts";
import type { ExtensionErrorReports } from "../error-reports/error-reports.ts";
import type { ExtensionCopy } from "../models/extension-copy.ts";


export interface BadgeNeeds {
  readonly site: string;
  readonly copy: ExtensionCopy;
  readonly fontAddress: string;
  readonly reports: Pick<ExtensionErrorReports, "suspect" | "erred">;
}

type PageWindow = Window & typeof globalThis;

interface BuiltBadge {
  readonly badge: HTMLAnchorElement;
  readonly pill: HTMLElement;
  readonly text: HTMLElement;
}

type GuideLinkOfEachBadge = WeakMap<Element, string>;

export const badgeTheGuideItems = (page: Document, needs: BadgeNeeds): (() => void) => {
  const view = viewOf(page);
  const linkOfEachBadge: GuideLinkOfEachBadge = new WeakMap();
  const visits = suspectAGuideWithoutTradeLinks(view, () => {
    needs.reports.suspect({ source: BADGE_SUSPICION_SOURCE, reason: BADGE_SUSPICIONS.noTradeLinkSeen });
  });
  const scanTheGuide = (): void => {
    try {
      scan(page, view, needs, linkOfEachBadge, visits);
    } catch (error) {
      needs.reports.erred(error);
    }
  };
  const frame = oncePerFrame(view, scanTheGuide);
  const watcher = new view.MutationObserver(frame.request);

  scanTheGuide();
  watcher.observe(page.body, { childList: true, subtree: true, attributeFilter: WATCHED_ATTRIBUTES });

  return () => {
    watcher.disconnect();
    frame.cancel();
    visits.stop();
  };
};

const BADGE_STYLE_ID = "almost-guide-badge-style";

const TRADE_LINKS = 'a[href^="https://www.pathofexile.com/trade2/search/"]';

const ITEM_POPUPS = "[data-tippy-root]";

const WATCHED_ATTRIBUTES = ["href", "value"];

const EVENTS_BEFORE_IT_OPENS = ["pointerdown", "focus"] as const;

const NO_FRAGMENT = "";

const POSITION_THAT_IGNORES_OFFSETS = "static";

const POSITION_THAT_HOLDS_A_BADGE = "relative";

const EDGES_OF_THE_TILE = 2;

const BADGE_ART_ADDRESS = `data:image/svg+xml,${encodeURIComponent(THE_BADGE_ART)}`;

const LETTER_A_ADDRESS = `data:image/svg+xml,${encodeURIComponent(THE_LETTER_A_ART)}`;

const viewOf = (page: Document): PageWindow => {
  if (page.defaultView === null) {
    throw new Error("A page with no window cannot be watched for guide items");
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

const scan = (page: Document, view: PageWindow, needs: BadgeNeeds, linkOfEachBadge: GuideLinkOfEachBadge, visits: GuideVisits): void => {
  const links = guideLinksIn(page);

  visits.scanned(links.length);
  dropTheBadgesWhoseLinkWent(page, linkOfEachBadge);

  for (const link of links) {
    badgeTheItemOf(link, page, view, needs, linkOfEachBadge);
  }

  keepEveryAddressCurrent(page, needs, linkOfEachBadge);
};

const keepEveryAddressCurrent = (page: Document, needs: BadgeNeeds, linkOfEachBadge: GuideLinkOfEachBadge): void => {
  for (const badge of page.querySelectorAll(`.${BADGE_CLASSES.badge}`)) {
    const itsLink = linkOfEachBadge.get(badge) ?? null;

    if (itsLink !== null) {
      keepTheAddressCurrent(badge, page, needs, itsLink);
    }
  }
};

const keepTheAddressCurrent = (badge: Element, page: Document, needs: BadgeNeeds, tradeLink: string): void => {
  const address = addressOf(page, needs, tradeLink);

  if (badge.getAttribute("href") !== address) {
    badge.setAttribute("href", address);
  }
};

const addressOf = (page: Document, needs: BadgeNeeds, tradeLink: string): string => {
  const code = pathOfBuildingCodeIn(page);

  return itemFinderAddressFor(needs.site, tradeLink) + (code === null ? NO_FRAGMENT : pathOfBuildingCodeFragmentFor(code));
};

const guideLinksIn = (root: ParentNode): HTMLAnchorElement[] =>
  [...root.querySelectorAll<HTMLAnchorElement>(TRADE_LINKS)].filter((link) => link.closest(ITEM_POPUPS) === null);

const dropTheBadgesWhoseLinkWent = (page: Document, linkOfEachBadge: GuideLinkOfEachBadge): void => {
  for (const badge of page.querySelectorAll(`.${BADGE_CLASSES.badge}`)) {
    const tile = badge.parentElement;
    const itsLink = linkOfEachBadge.get(badge);

    if (tile === null || !guideLinksIn(tile).some((link) => link.getAttribute("href") === itsLink)) {
      badge.remove();
    }
  }
};

const badgeTheItemOf = (link: HTMLAnchorElement, page: Document, view: PageWindow, needs: BadgeNeeds, linkOfEachBadge: GuideLinkOfEachBadge): void => {
  const tile = tileOf(link);

  if (tile === null) {
    suspectOnAGuide(view, needs, BADGE_SUSPICIONS.noTile);

    return;
  }

  if (tile.querySelector(`.${BADGE_CLASSES.badge}`) !== null) {
    return;
  }

  const href = link.getAttribute("href") ?? "";
  const search = guideSearchOf(href);

  if (search === null) {
    return;
  }

  const query = queryIn(search);

  if (query === null) {
    suspectOnAGuide(view, needs, BADGE_SUSPICIONS.unreadableTradeLink);

    return;
  }

  const built = buildBadge(page, needs, href);

  linkOfEachBadge.set(built.badge, href);
  addTheStyle(page, needs.fontAddress);
  keepTheBadgeInside(tile, view);
  tile.append(built.badge);
  growWhereThereIsRoom(tile, built);
};

const suspectOnAGuide = (view: PageWindow, needs: BadgeNeeds, reason: BadgeSuspicion): void => {
  if (A_GUIDES_ADDRESS.test(view.location.pathname)) {
    needs.reports.suspect({ source: BADGE_SUSPICION_SOURCE, reason });
  }
};

const guideSearchOf = (href: string): string | null => {
  try {
    return new URL(href).searchParams.get("q");
  } catch {
    return null;
  }
};

const queryIn = (search: string): unknown => {
  try {
    const parsed: unknown = JSON.parse(search);

    return isRecord(parsed) ? (parsed["query"] ?? null) : null;
  } catch {
    return null;
  }
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const ITS_OWN_LINK_ALONE = 1;

const tileOf = (link: Element): Element | null => {
  let ancestor = link.parentElement;

  while (ancestor !== null && ancestor.querySelector("img") === null) {
    ancestor = ancestor.parentElement;
  }

  return ancestor !== null && guideLinksIn(ancestor).length === ITS_OWN_LINK_ALONE ? ancestor : null;
};

const addTheStyle = (page: Document, fontAddress: string): void => {
  if (page.getElementById(BADGE_STYLE_ID) !== null) {
    return;
  }

  const style = page.createElement("style");

  style.id = BADGE_STYLE_ID;
  style.textContent = fontFaceOf(fontAddress) + THE_BADGE_STYLE;
  page.head.append(style);
};

const fontFaceOf = (fontAddress: string): string =>
  `@font-face{font-family:"${DISPLAY_FONT}";font-style:normal;font-weight:700;font-display:swap;src:url(${fontAddress}) format("woff2")}`;

const keepTheBadgeInside = (tile: Element, view: PageWindow): void => {
  if (view.getComputedStyle(tile).position === POSITION_THAT_IGNORES_OFFSETS && tile instanceof view.HTMLElement) {
    tile.style.position = POSITION_THAT_HOLDS_A_BADGE;
  }
};

const buildBadge = (page: Document, needs: BadgeNeeds, href: string): BuiltBadge => {
  const badge = page.createElement("a");
  const pill = partOf(page, "span", BADGE_CLASSES.pill);
  const art = partOf(page, "img", BADGE_CLASSES.icon);
  const letter = partOf(page, "img", BADGE_CLASSES.letter);
  const word = partOf(page, "span", BADGE_CLASSES.word);
  const text = partOf(page, "span", BADGE_CLASSES.text);
  const tooltip = partOf(page, "span", BADGE_CLASSES.tooltip);

  badge.className = BADGE_CLASSES.badge;
  badge.setAttribute("href", addressOf(page, needs, href));

  for (const event of EVENTS_BEFORE_IT_OPENS) {
    badge.addEventListener(event, () => {
      keepTheAddressCurrent(badge, page, needs, href);
    });
  }

  badge.target = "_blank";
  badge.rel = "noopener";
  badge.setAttribute("aria-label", needs.copy.openInAlmost);
  art.src = BADGE_ART_ADDRESS;
  art.alt = "";
  letter.src = LETTER_A_ADDRESS;
  letter.alt = "";
  text.textContent = needs.copy.badgeWordAfterItsA;
  tooltip.textContent = needs.copy.badgeTooltip;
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
