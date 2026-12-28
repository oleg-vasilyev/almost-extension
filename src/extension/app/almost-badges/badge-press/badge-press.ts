import type { ExtensionCopy } from "../../models/extension-copy.ts";
import { BADGE_CLASSES } from "../models/badge-parts.ts";
import type { ItemsFound } from "../models/item-reading.ts";


export interface BadgePressNeeds {
  readonly page: Document;
  readonly copy: Pick<ExtensionCopy, "openInAlmost" | "badgeTooltip" | "badgeOpening" | "badgeOpeningTooltip" | "badgeNoBuild" | "badgeNoBuildTooltip">;
  readonly makeTheAddressWhole: (badge: HTMLAnchorElement) => void;
  readonly noBuildGiven: () => void;
}

export interface BadgePresses {
  readonly scanned: (askForTheBuild: ItemsFound["askForTheBuild"]) => void;
  readonly watch: (badge: HTMLAnchorElement) => void;
}

const PRESS_STATES = { resting: "resting", asking: "asking", noBuild: "no-build" } as const;

type PressState = (typeof PRESS_STATES)[keyof typeof PRESS_STATES];

export const badgePressesOn = (needs: BadgePressNeeds): BadgePresses => {
  let state: PressState = PRESS_STATES.resting;
  let askForTheBuild: ItemsFound["askForTheBuild"] = null;

  const turnTo = (next: PressState): void => {
    state = next;
    dressEveryBadge(needs, state);
  };

  const askThenOpen = async (badge: HTMLAnchorElement, press: MouseEvent, ask: () => Promise<boolean>): Promise<void> => {
    turnTo(PRESS_STATES.asking);

    if (await ask()) {
      askForTheBuild = null;
      turnTo(PRESS_STATES.resting);
      needs.makeTheAddressWhole(badge);
      badge.dispatchEvent(aClickOpeningAs(press));
    } else {
      turnTo(PRESS_STATES.noBuild);
      needs.noBuildGiven();
    }
  };

  const pressed = (press: MouseEvent, badge: HTMLAnchorElement): void => {
    if (askForTheBuild === null || press.button === SECONDARY_BUTTON) {
      return;
    }

    press.preventDefault();

    if (state !== PRESS_STATES.asking) {
      void askThenOpen(badge, press, askForTheBuild);
    }
  };

  return {
    scanned: (ask) => {
      askForTheBuild = ask;
    },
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
  for (const badge of needs.page.querySelectorAll<HTMLElement>(`.${BADGE_CLASSES.badge}`)) {
    dress(badge, needs, state);
  }
};

const dress = (badge: HTMLElement, { copy }: BadgePressNeeds, state: PressState): void => {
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
