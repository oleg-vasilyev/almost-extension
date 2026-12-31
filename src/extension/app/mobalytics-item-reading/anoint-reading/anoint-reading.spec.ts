import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { anointOf } from "./anoint-reading.ts";


const A_CARDS_ID = "a-card-only-this-spec-opens";

const THE_ANOINT = "Allocates A Passive Only This Spec Names";

const ANOTHER_ANOINT = "Allocates Another Passive Only This Spec Names";

const A_MODIFIER = "+40 to a stat only this spec names";

const HOW_LONG_A_CARD_IS_AWAITED_MS = 300;

const ONE_BEFORE_IT = HOW_LONG_A_CARD_IS_AWAITED_MS - 1;

const HOW_LONG_A_CARD_CLOSES_MS = 100;

const UNSEEN = "0";

const SEEN = "";

interface Tile {
  readonly tile: HTMLElement;
  readonly holder: HTMLElement;
  readonly picture: HTMLElement;
}

const cardOf = (...lines: readonly string[]): HTMLElement => {
  const card = document.createElement("div");
  const box = document.createElement("div");

  card.id = A_CARDS_ID;
  box.append(
    ...lines.map((line) => {
      const row = document.createElement("div");
      const words = document.createElement("span");

      words.textContent = line;
      row.append(words);

      return row;
    })
  );
  card.append(box);

  return card;
};

const thePointerIs = (on: boolean, ...elements: readonly HTMLElement[]): void => {
  for (const element of elements) {
    vi.spyOn(element, "matches").mockReturnValue(on);
  }
};

const aTile = (): Tile => {
  const tile = document.createElement("div");
  const holder = document.createElement("div");
  const picture = document.createElement("img");
  const theTradeIcon = document.createElement("div");

  holder.setAttribute("data-tippy-delegate-id", "the item's");
  theTradeIcon.setAttribute("data-tippy-delegate-id", "the trade icon's");
  holder.append(picture);
  tile.append(theTradeIcon, holder);
  document.body.append(tile);
  thePointerIs(false, tile, holder);

  return { tile, holder, picture };
};

const show = (holder: HTMLElement, card: HTMLElement): void => {
  document.body.append(card);
  holder.setAttribute("aria-describedby", card.id);
};

const close = (holder: HTMLElement, card: HTMLElement): void => {
  holder.removeAttribute("aria-describedby");
  card.remove();
};

const opensUnderThePointer = ({ tile, holder }: Tile, card: HTMLElement): void => {
  tile.addEventListener("mouseover", () => {
    queueMicrotask(() => {
      show(holder, card);
    });
  });
  holder.addEventListener("mouseleave", () => {
    close(holder, card);
  });
};

const leavingsOf = (element: HTMLElement): ReturnType<typeof vi.fn> => {
  const leftSpy = vi.fn();

  element.addEventListener("mouseleave", leftSpy);

  return leftSpy;
};

describe("anointOf", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.replaceChildren();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("with the item's card closed", () => {
    it("opens the card, gives the anoint in the card's own words, and closes the card", async () => {
      const item = aTile();
      const card = cardOf("A Base Only This Spec Names", ` ${THE_ANOINT} `, A_MODIFIER);

      opensUnderThePointer(item, card);

      expect(await anointOf(item.tile, window)).toBe(THE_ANOINT);
      expect(card.isConnected).toBe(false);
    });

    it("keeps the card it opens unseen until it has had the time to close, then seen, so the player's own pointer never opens an unseen one", async () => {
      const item = aTile();
      const card = cardOf(THE_ANOINT);

      opensUnderThePointer(item, card);
      await anointOf(item.tile, window);
      await vi.advanceTimersByTimeAsync(HOW_LONG_A_CARD_CLOSES_MS - 1);
      expect(card.style.opacity).toBe(UNSEEN);

      await vi.advanceTimersByTimeAsync(1);

      expect(card.style.opacity).toBe(SEEN);
    });

    it("hides a card that opens empty, and waits for its words", async () => {
      const item = aTile();
      const card = cardOf();

      opensUnderThePointer(item, card);

      const reading = anointOf(item.tile, window);

      await vi.advanceTimersByTimeAsync(1);
      expect(card.style.opacity).toBe(UNSEEN);

      card.append(cardOf(THE_ANOINT).firstElementChild ?? "");

      expect(await reading).toBe(THE_ANOINT);
    });

    it("takes the pointer off the tile too when the pointer is not on it, so no mark of a pointer stays", async () => {
      const item = aTile();
      const tileLeftSpy = leavingsOf(item.tile);

      opensUnderThePointer(item, cardOf(THE_ANOINT));
      await anointOf(item.tile, window);

      expect(tileLeftSpy).toHaveBeenCalledOnce();
    });

    it("leaves the tile pointed at when the player's pointer is on it", async () => {
      const item = aTile();
      const tileLeftSpy = leavingsOf(item.tile);
      const card = cardOf(THE_ANOINT);

      thePointerIs(true, item.tile);
      opensUnderThePointer(item, card);
      await anointOf(item.tile, window);

      expect(tileLeftSpy).not.toHaveBeenCalled();
      expect(card.isConnected).toBe(false);
    });

    it("hands the card over, seen, to a player whose pointer came onto the picture meanwhile", async () => {
      const item = aTile();
      const card = cardOf(THE_ANOINT);

      opensUnderThePointer(item, card);
      thePointerIs(true, item.tile, item.holder);

      expect(await anointOf(item.tile, window)).toBe(THE_ANOINT);
      expect(card.isConnected).toBe(true);
      expect(card.style.opacity).toBe(SEEN);
      expect(item.holder.matches).toHaveBeenCalledWith(":hover");
    });

    it("gives none once the card has not come for as long as it is awaited, and takes the pointer off", async () => {
      const item = aTile();
      const holderLeftSpy = leavingsOf(item.holder);
      const answeredSpy = vi.fn();

      void anointOf(item.tile, window).then(answeredSpy);
      await vi.advanceTimersByTimeAsync(ONE_BEFORE_IT);
      expect(answeredSpy).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);

      expect(answeredSpy).toHaveBeenCalledExactlyOnceWith(null);
      expect(holderLeftSpy).toHaveBeenCalledOnce();
    });
  });

  it("reads a card the player has open, and leaves it open and seen", async () => {
    const { tile, holder, picture } = aTile();
    const card = cardOf(THE_ANOINT);
    const pointedAtSpy = vi.fn();

    picture.addEventListener("mouseover", pointedAtSpy);
    show(holder, card);

    const holderLeftSpy = leavingsOf(holder);

    expect(await anointOf(tile, window)).toBe(THE_ANOINT);
    expect(card.style.opacity).toBe(SEEN);
    expect(pointedAtSpy).not.toHaveBeenCalled();
    expect(holderLeftSpy).not.toHaveBeenCalled();
  });

  it.each([
    { name: "a card with no anoint", lines: [A_MODIFIER] },
    { name: "a card that says the word inside another line", lines: [`${A_MODIFIER} and ${THE_ANOINT}`] },
    { name: "a card with several, as a jewel's own modifiers are", lines: [THE_ANOINT, ANOTHER_ANOINT] },
  ])("gives none for $name", async ({ lines }) => {
    const { tile, holder } = aTile();

    show(holder, cardOf(...lines));

    expect(await anointOf(tile, window)).toBeNull();
  });

  it("gives none at once for a tile with no picture, or with a picture no card opens over", async () => {
    const tileWithoutAPicture = document.createElement("div");
    const tileWithoutACard = document.createElement("div");

    tileWithoutACard.append(document.createElement("img"));
    document.body.append(tileWithoutAPicture, tileWithoutACard);

    expect(await anointOf(tileWithoutAPicture, window)).toBeNull();
    expect(await anointOf(tileWithoutACard, window)).toBeNull();
  });
});
