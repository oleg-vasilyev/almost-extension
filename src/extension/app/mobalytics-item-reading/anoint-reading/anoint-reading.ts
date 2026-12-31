import type { PageWindow } from "../../almost-badges/models/page-window.ts";


export const anointOf = async (tile: HTMLElement, view: PageWindow): Promise<string | null> => {
  const picture = tile.querySelector("img");
  const holder = picture?.closest<HTMLElement>(WHAT_OPENS_A_CARD) ?? null;

  if (picture === null || holder === null) {
    return null;
  }

  return cardOf(holder) === null ? await anointOnACardOpenedUnseen({ tile, holder, picture }, view) : await anointOnTheCardOf(holder, view, leaveItSeen);
};

const WHAT_OPENS_A_CARD = "[data-tippy-delegate-id]";

const NAMES_ITS_OPEN_CARD = "aria-describedby";

const CARD_OPENS_WITHIN_MS = 300;

const CARD_CLOSES_WITHIN_MS = 100;

const UNSEEN = "0";

const SEEN = "";

const UNDER_THE_POINTER = ":hover";

const AN_ANOINTS_WORDS = /^Allocates \S.*$/u;

interface TileToPointAt {
  readonly tile: HTMLElement;
  readonly holder: HTMLElement;
  readonly picture: HTMLElement;
}

const anointOnACardOpenedUnseen = async ({ tile, holder, picture }: TileToPointAt, view: PageWindow): Promise<string | null> => {
  const reading = anointOnTheCardOf(holder, view, keepItUnseen);

  picture.dispatchEvent(new view.MouseEvent("mouseover", { bubbles: true }));

  const anoint = await reading;

  const card = cardOf(holder);

  if (holder.matches(UNDER_THE_POINTER)) {
    showAgain(card);
  } else {
    takeThePointerOff(tile.matches(UNDER_THE_POINTER) ? [holder] : [holder, tile], view);
    view.setTimeout(() => {
      showAgain(card);
    }, CARD_CLOSES_WITHIN_MS);
  }

  return anoint;
};

const showAgain = (card: HTMLElement | null): void => {
  if (card !== null) {
    card.style.opacity = SEEN;
  }
};

const takeThePointerOff = (elements: readonly HTMLElement[], view: PageWindow): void => {
  for (const element of elements) {
    element.dispatchEvent(new view.MouseEvent("mouseleave"));
  }
};

const leaveItSeen = (): void => {};

const keepItUnseen = (card: HTMLElement): void => {
  card.style.opacity = UNSEEN;
};

const anointOnTheCardOf = async (holder: HTMLElement, view: PageWindow, asItOpens: (card: HTMLElement) => void): Promise<string | null> =>
  await new Promise((resolve) => {
    const settle = (anoint: string | null): void => {
      watcher.disconnect();
      view.clearTimeout(givingUp);
      resolve(anoint);
    };
    const look = (): void => {
      const card = cardOf(holder);

      if (card === null) {
        return;
      }

      asItOpens(card);

      if (card.textContent !== "") {
        settle(anointIn(card));
      }
    };
    const watcher = new view.MutationObserver(look);
    const givingUp = view.setTimeout(() => {
      settle(null);
    }, CARD_OPENS_WITHIN_MS);

    watcher.observe(view.document.body, { subtree: true, childList: true, characterData: true, attributeFilter: [NAMES_ITS_OPEN_CARD] });
    look();
  });

const cardOf = (holder: HTMLElement): HTMLElement | null => holder.ownerDocument.getElementById(holder.getAttribute(NAMES_ITS_OPEN_CARD) ?? "");

const anointIn = (card: HTMLElement): string | null => {
  const [anoint = null, ...others] = [...card.querySelectorAll("*")].flatMap(({ childElementCount, textContent }) => {
    const words = textContent.trim();

    return childElementCount === 0 && AN_ANOINTS_WORDS.test(words) ? [words] : [];
  });

  return others.length === 0 ? anoint : null;
};
