import { BADGE_OFFER, type BadgeOfferMessage } from "@almost/shared/models/badge-offer.ts";
import { browser } from "wxt/browser";
import { THE_BADGE_ART } from "../models/badge-art.ts";
import { BADGE_HOSTS } from "../models/badge-hosts.ts";
import { BADGE_TOGGLE_STATES, type BadgeToggleState } from "../models/badge-toggle-states.ts";
import { ENGLISH_EXTENSION_COPY } from "../models/extension-copy.ts";
import { hostStates } from "./host-states/host-states.ts";
import { type DrawnToggle, drawTheOffer } from "./offer-drawing/offer-drawing.ts";
import { type OutcomeLines, tellTheOutcome } from "./toggle-outcome/toggle-outcome.ts";


type OfferedHost = (typeof BADGE_HOSTS)[number];

interface DialogInFlight {
  readonly key: OfferedHost["key"];
  shown: boolean;
}

interface OfferPage {
  readonly toggles: Element;
  readonly lines: OutcomeLines;
  readonly draws: { started: number };
  request: DialogInFlight | null;
}

const ART_ADDRESS = `data:image/svg+xml,${encodeURIComponent(THE_BADGE_ART)}`;

const ANY_PARENT = "*";

const A_REGRANT_CHROME_ANSWERS_AT_ONCE_WITHIN_MS = 300;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const NO_HOST = 0;

const NO_PART = "The badge offer page lacks its part";

const nameOf = (host: OfferedHost): string => ENGLISH_EXTENSION_COPY.badgeHostNames[host.key];

const originsOf = (host: OfferedHost): { origins: string[] } => ({ origins: [...host.origins] });

const tellTheSite = (drawn: boolean): void => {
  const message: BadgeOfferMessage = { type: BADGE_OFFER.drawnMessage, drawn };

  window.parent.postMessage(message, ANY_PARENT);
};

const stateOf = (offerPage: OfferPage, host: OfferedHost, on: boolean): BadgeToggleState => {
  const request = offerPage.request;

  if (request !== null && request.key === host.key && request.shown) {
    return BADGE_TOGGLE_STATES.requesting;
  }

  return on ? BADGE_TOGGLE_STATES.on : BADGE_TOGGLE_STATES.off;
};

const drawTheLatest = async (offerPage: OfferPage): Promise<void> => {
  offerPage.draws.started += 1;

  const thisDraw = offerPage.draws.started;
  const states = await hostStates(BADGE_HOSTS, async (permissions) => browser.permissions.contains(permissions));

  if (thisDraw !== offerPage.draws.started) {
    return;
  }

  drawTheOffer(offerPage.toggles, {
    toggles: states.map(({ host, on }) => ({ host, name: nameOf(host), state: stateOf(offerPage, host, on) })),
    toggleName: ENGLISH_EXTENSION_COPY.badgeToggleName,
    stateWords: ENGLISH_EXTENSION_COPY.badgeToggleStateWords,
    artAddress: ART_ADDRESS,
    flip: (toggle) => {
      flip(offerPage, toggle);
    },
  });
  tellTheSite(states.length > NO_HOST);
};

const redraw = (offerPage: OfferPage): void => {
  void drawTheLatest(offerPage);
};

const flip = (offerPage: OfferPage, toggle: DrawnToggle<OfferedHost>): void => {
  if (offerPage.request !== null) {
    return;
  }

  switch (toggle.state) {
    case BADGE_TOGGLE_STATES.on:
      turnOff(offerPage, toggle.host);
      break;

    case BADGE_TOGGLE_STATES.off:
      turnOn(offerPage, toggle.host);
      break;

    case BADGE_TOGGLE_STATES.requesting:
      break;

    default:
      toggle.state satisfies never;
  }
};

const turnOff = (offerPage: OfferPage, host: OfferedHost): void => {
  browser.permissions
    .remove(originsOf(host))
    .then((removed) => {
      if (removed) {
        tellTheOutcome(offerPage.lines, { reload: ENGLISH_EXTENSION_COPY.badgeReloadLine(nameOf(host)), heard: ENGLISH_EXTENSION_COPY.badgeOutcomes.turnedOff(nameOf(host)) });
      }
    })
    .catch(() => null)
    .finally(() => {
      redraw(offerPage);
    });
};

const turnOn = (offerPage: OfferPage, host: OfferedHost): void => {
  const request: DialogInFlight = { key: host.key, shown: false };
  const showTheRequest = window.setTimeout(() => {
    request.shown = true;
    tellTheOutcome(offerPage.lines, { reload: null, heard: ENGLISH_EXTENSION_COPY.badgeOutcomes.requesting(nameOf(host)) });
    redraw(offerPage);
  }, A_REGRANT_CHROME_ANSWERS_AT_ONCE_WITHIN_MS);

  offerPage.request = request;
  new Promise<boolean>((resolve) => {
    resolve(browser.permissions.request(originsOf(host)));
  })
    .catch(() => false)
    .then((granted) => {
      window.clearTimeout(showTheRequest);
      offerPage.request = null;
      tellTheOutcome(
        offerPage.lines,
        granted
          ? { reload: ENGLISH_EXTENSION_COPY.badgeReloadLine(nameOf(host)), heard: ENGLISH_EXTENSION_COPY.badgeOutcomes.turnedOn(nameOf(host)) }
          : { reload: null, heard: ENGLISH_EXTENSION_COPY.badgeOutcomes.stayedOff(nameOf(host)) }
      );
      redraw(offerPage);
    })
    .catch(() => null);
};

const A_KEYS_CLICK = 0;

const handTheKeyboardBackAfterAPointersClick = (page: Document): void => {
  page.addEventListener("click", (event) => {
    if (event.detail > A_KEYS_CLICK) {
      window.parent.focus();
    }
  });
};

const thePagesPart = (page: Document, selector: string): HTMLElement => {
  const part = page.querySelector<HTMLElement>(selector);

  if (part === null) {
    throw new Error(`${NO_PART} ${selector}`);
  }

  return part;
};

const offerTheBadge = (page: Document): void => {
  const offerPage: OfferPage = {
    toggles: thePagesPart(page, ".toggles"),
    lines: { reloadLine: thePagesPart(page, ".reload"), heardLine: thePagesPart(page, ".heard"), reducedMotion: window.matchMedia(REDUCED_MOTION).matches },
    draws: { started: 0 },
    request: null,
  };

  handTheKeyboardBackAfterAPointersClick(page);
  browser.permissions.onAdded.addListener(() => {
    redraw(offerPage);
  });
  browser.permissions.onRemoved.addListener(() => {
    redraw(offerPage);
  });
  redraw(offerPage);
};

offerTheBadge(document);
