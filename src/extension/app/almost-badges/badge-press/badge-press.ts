import type { ExtensionCopy } from "../../models/extension-copy.ts";
import { BADGE_CLASSES } from "../models/badge-parts.ts";
import type { FoundItem } from "../models/item-reading.ts";


export interface BadgePressNeeds {
  readonly page: Document;
  readonly copy: Pick<ExtensionCopy, "openInAlmost" | "badgeTooltip" | "badgeOpening" | "badgeOpeningTooltip" | "badgeNoBuild" | "badgeNoBuildTooltip">;
  readonly askForTheBuildOf: (badge: HTMLAnchorElement) => FoundItem["askForItsBuild"];
  readonly makeTheAddressWhole: (badge: HTMLAnchorElement) => void;
  readonly noBuildGiven: () => void;
}

export interface BadgePresses {
  readonly watch: (badge: HTMLAnchorElement) => void;
}

const PRESS_STATES = { resting: "resting", asking: "asking", noBuild: "no-build" } as const;

type PressState = (typeof PRESS_STATES)[keyof typeof PRESS_STATES];

export const badgePressesOn = (needs: BadgePressNeeds): BadgePresses => {
  let state: PressState = PRESS_STATES.resting;
  let itOpensItself = false;

  const turnTo = (next: PressState): void => {
    state = next;
    dressEveryBadge(needs, state);
  };

  const openAs = (badge: HTMLAnchorElement, press: MouseEvent): void => {
    itOpensItself = true;
    badge.dispatchEvent(aClickOpeningAs(press));
    itOpensItself = false;
  };

  const askThenOpen = async (badge: HTMLAnchorElement, press: MouseEvent, ask: () => Promise<boolean>): Promise<void> => {
    turnTo(PRESS_STATES.asking);

    if (await ask()) {
      turnTo(PRESS_STATES.resting);
      needs.makeTheAddressWhole(badge);
      openAs(badge, press);
    } else {
      turnTo(PRESS_STATES.noBuild);
      needs.noBuildGiven();
    }
  };

  const pressed = (press: MouseEvent, badge: HTMLAnchorElement): void => {
    const ask = needs.askForTheBuildOf(badge);

    if (itOpensItself || ask === null || press.button === SECONDARY_BUTTON) {
      return;
    }

    press.preventDefault();

    if (state !== PRESS_STATES.asking) {
      void askThenOpen(badge, press, ask);
    }
  };

  return {
    watch: (badge) => {
      dress(badge, needs, state);

      for (const event of PRESSES_THAT_OPEN) {
        badge.addEventListener(event, (press) => {
          pressed(press, badge);
        });
      }
    },
  };
};

const PRESSES_THAT_OPEN = ["click", "auxclick"] as const;

const MIDDLE_BUTTON = 1;

const SECONDARY_BUTTON = 2;

const aClickOpeningAs = ({ button, ctrlKey, metaKey, shiftKey }: MouseEvent): MouseEvent => {
  const isMiddle = button === MIDDLE_BUTTON;

  return new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: ctrlKey || isMiddle, metaKey: metaKey || isMiddle, shiftKey });
};

const dressEveryBadge = (needs: BadgePressNeeds, state: PressState): void => {
  for (const badge of needs.page.querySelectorAll<HTMLAnchorElement>(`.${BADGE_CLASSES.badge}`)) {
    dress(badge, needs, state);
  }
};

const dress = (badge: HTMLAnchorElement, { copy, askForTheBuildOf }: BadgePressNeeds, stateOfThePage: PressState): void => {
  const state = askForTheBuildOf(badge) === null ? PRESS_STATES.resting : stateOfThePage;
  const tooltip = badge.querySelector(`.${BADGE_CLASSES.tooltip}`);
  const { spoken, shown } = wordsOf(copy, state);

  badge.classList.toggle(BADGE_CLASSES.asking, state === PRESS_STATES.asking);
  badge.setAttribute("aria-label", spoken);

  if (tooltip !== null) {
    tooltip.textContent = shown;
  }
};

const wordsOf = (copy: BadgePressNeeds["copy"], state: PressState): { readonly spoken: string; readonly shown: string } => {
  switch (state) {
    case PRESS_STATES.resting:
      return { spoken: copy.openInAlmost, shown: copy.badgeTooltip };
    case PRESS_STATES.asking:
      return { spoken: copy.badgeOpening, shown: copy.badgeOpeningTooltip };
    case PRESS_STATES.noBuild:
      return { spoken: copy.badgeNoBuild, shown: copy.badgeNoBuildTooltip };
  }
};
