import { itemFinderAddressFor, pathOfBuildingCodeFragmentFor } from "@almost/shared/item-finder-address/item-finder-address.ts";
import type { ItemReading, ItemsFound } from "../almost-badges/models/item-reading.ts";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { PageWindow } from "../almost-badges/models/page-window.ts";
import { A_GUIDES_ADDRESS } from "./models/guide-address.ts";
import { pathOfBuildingCodeIn } from "./path-of-building-code-reading/path-of-building-code-reading.ts";


type LinkReading = Pick<ItemsFound, "items" | "suspicions">;

const TRADE_LINKS = ['a[href^="https://www.pathofexile.com/trade2/search/"]', 'a[href^="https://pathofexile2.com/trade/search/"]'].join(", ");

const A_GZIPPED_QUERY = /^H4sI[\w-]+$/u;

const A_PATH_SEPARATOR = "/";

const THE_LAST = -1;

const ITEM_POPUPS = "[data-tippy-root]";

const NO_FRAGMENT = "";

const ITS_OWN_LINK_ALONE = 1;

const NOTHING_TO_BADGE: LinkReading = { items: [], suspicions: [] };

export const MOBALYTICS_ITEM_READING: ItemReading = {
  itemsIn: (view, site) => itemsIn(view, site),
  itemPages: A_GUIDES_ADDRESS,
  noItemSuspicion: BADGE_SUSPICIONS.noTradeLinkSeen,
};

const itemsIn = (view: PageWindow, site: string): ItemsFound => {
  const page = view.document;
  const links = tradeLinksIn(page);
  const readings = links.map((link) => readLink(link, page, view, site));
  const onAGuide = A_GUIDES_ADDRESS.test(view.location.pathname);

  return {
    seen: links.length,
    itemsExpected: true,
    items: readings.flatMap((reading) => reading.items),
    suspicions: onAGuide ? readings.flatMap((reading) => reading.suspicions) : [],
  };
};

const tradeLinksIn = (root: ParentNode): HTMLAnchorElement[] =>
  [...root.querySelectorAll<HTMLAnchorElement>(TRADE_LINKS)].filter((link) => link.closest(ITEM_POPUPS) === null);

const readLink = (link: HTMLAnchorElement, page: Document, view: PageWindow, site: string): LinkReading => {
  const tile = tileOf(link, view);

  if (tile === null) {
    return { items: [], suspicions: [BADGE_SUSPICIONS.noTile] };
  }

  const href = link.getAttribute("href") ?? "";
  const search = searchOf(href);

  if (search === null) {
    return packsItsQueryIntoItsPath(href) ? itemOf(tile, page, site, href) : NOTHING_TO_BADGE;
  }

  if (queryIn(search) === null) {
    return { items: [], suspicions: [BADGE_SUSPICIONS.unreadableTradeLink] };
  }

  return itemOf(tile, page, site, href);
};

const itemOf = (tile: HTMLElement, page: Document, site: string, href: string): LinkReading => ({
  items: [{ tile, key: href, address: () => addressOf(page, site, href), inTabOrder: true, askForItsBuild: null }],
  suspicions: [],
});

const packsItsQueryIntoItsPath = (href: string): boolean => {
  try {
    return A_GZIPPED_QUERY.test(new URL(href).pathname.split(A_PATH_SEPARATOR).at(THE_LAST) ?? "");
  } catch {
    return false;
  }
};

const addressOf = (page: Document, site: string, tradeLink: string): string => {
  const code = pathOfBuildingCodeIn(page);

  return itemFinderAddressFor(site, tradeLink) + (code === null ? NO_FRAGMENT : pathOfBuildingCodeFragmentFor(code));
};

const searchOf = (href: string): string | null => {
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

const tileOf = (link: Element, view: PageWindow): HTMLElement | null => {
  let ancestor = link.parentElement;

  while (ancestor !== null && ancestor.querySelector("img") === null) {
    ancestor = ancestor.parentElement;
  }

  return ancestor instanceof view.HTMLElement && tradeLinksIn(ancestor).length === ITS_OWN_LINK_ALONE ? ancestor : null;
};
