import { itemFinderAddressFor, itemFinderAddressWithAnAnointFor, pathOfBuildingCodeFragmentFor } from "@almost/shared/item-finder-address/item-finder-address.ts";
import type { ItemReading, ItemsFound } from "../almost-badges/models/item-reading.ts";
import { BADGE_SUSPICIONS } from "../almost-badges/models/badge-suspicions.ts";
import type { PageWindow } from "../almost-badges/models/page-window.ts";
import { A_GUIDES_ADDRESS } from "./models/guide-address.ts";
import type { anointOf as anointOnThePage } from "./anoint-reading/anoint-reading.ts";
import { pathOfBuildingCodeIn } from "./path-of-building-code-reading/path-of-building-code-reading.ts";


type LinkReading = Pick<ItemsFound, "items" | "suspicions">;

interface AnointRead {
  readonly tradeLink: string;
  readonly anoint: string | null;
}

interface PageRead {
  readonly view: PageWindow;
  readonly site: string;
  readonly anointOf: typeof anointOnThePage;
  readonly anointOfEachTile: WeakMap<HTMLElement, AnointRead>;
}

const TRADE_LINKS = ['a[href^="https://www.pathofexile.com/trade2/search/"]', 'a[href^="https://pathofexile2.com/trade/search/"]'].join(", ");

const A_GZIPPED_QUERY = /^H4sI[\w-]+$/u;

const A_PATH_SEPARATOR = "/";

const THE_LAST = -1;

const ITEM_POPUPS = "[data-tippy-root]";

const NO_FRAGMENT = "";

const ITS_OWN_LINK_ALONE = 1;

const NOTHING_TO_BADGE: LinkReading = { items: [], suspicions: [] };

export const mobalyticsItemReading = (anointOf: typeof anointOnThePage): ItemReading => {
  const anointOfEachTile = new WeakMap<HTMLElement, AnointRead>();

  return {
    itemsIn: (view, site) => itemsIn({ view, site, anointOf, anointOfEachTile }),
    itemPages: A_GUIDES_ADDRESS,
    noItemSuspicion: BADGE_SUSPICIONS.noTradeLinkSeen,
  };
};

const itemsIn = (pageRead: PageRead): ItemsFound => {
  const { view } = pageRead;
  const links = tradeLinksIn(view.document);
  const readings = links.map((link) => readLink(link, pageRead));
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

const readLink = (link: HTMLAnchorElement, pageRead: PageRead): LinkReading => {
  const tile = tileOf(link, pageRead.view);

  if (tile === null) {
    return { items: [], suspicions: [BADGE_SUSPICIONS.noTile] };
  }

  const href = link.getAttribute("href") ?? "";
  const search = searchOf(href);

  if (search === null) {
    return packsItsQueryIntoItsPath(href) ? itemOf(tile, href, pageRead) : NOTHING_TO_BADGE;
  }

  if (queryIn(search) === null) {
    return { items: [], suspicions: [BADGE_SUSPICIONS.unreadableTradeLink] };
  }

  return itemOf(tile, href, pageRead);
};

const itemOf = (tile: HTMLElement, tradeLink: string, pageRead: PageRead): LinkReading => ({
  items: [
    {
      tile,
      key: tradeLink,
      address: () => addressOf(tile, tradeLink, pageRead),
      inTabOrder: true,
      readAheadOfAPress: async () => {
        pageRead.anointOfEachTile.set(tile, { tradeLink, anoint: await pageRead.anointOf(tile, pageRead.view) });
      },
      askForItsBuild: null,
    },
  ],
  suspicions: [],
});

const packsItsQueryIntoItsPath = (href: string): boolean => {
  try {
    return A_GZIPPED_QUERY.test(new URL(href).pathname.split(A_PATH_SEPARATOR).at(THE_LAST) ?? "");
  } catch {
    return false;
  }
};

const addressOf = (tile: HTMLElement, tradeLink: string, { view, site, anointOfEachTile }: PageRead): string => {
  const read = anointOfEachTile.get(tile) ?? null;
  const anoint = read !== null && read.tradeLink === tradeLink ? read.anoint : null;
  const code = pathOfBuildingCodeIn(view.document);

  return (
    (anoint === null ? itemFinderAddressFor(site, tradeLink) : itemFinderAddressWithAnAnointFor(site, tradeLink, anoint)) +
    (code === null ? NO_FRAGMENT : pathOfBuildingCodeFragmentFor(code))
  );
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
