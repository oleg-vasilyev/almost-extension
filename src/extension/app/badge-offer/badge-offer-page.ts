import { BADGE_OFFER, type BadgeOfferMessage } from "@almost/shared/models/badge-offer.ts";
import { browser } from "wxt/browser";
import { THE_BADGE_ART } from "../models/badge-art.ts";
import { BADGE_HOSTS } from "../models/badge-hosts.ts";
import { ENGLISH_EXTENSION_COPY } from "../models/extension-copy.ts";
import { hostsToOffer } from "./hosts-to-offer/hosts-to-offer.ts";
import { drawTheOffer } from "./offer-drawing/offer-drawing.ts";
import { theSameHostsAreOffered } from "./the-same-hosts-offered/the-same-hosts-offered.ts";


const ART_ADDRESS = `data:image/svg+xml,${encodeURIComponent(THE_BADGE_ART)}`;

const ANY_PARENT = "*";

interface OfferPage {
  readonly page: Document;
  readonly draws: { started: number; lastDrawn: readonly string[] | null };
}

const containsOrigins = async (permissions: { origins: string[] }): Promise<boolean> => browser.permissions.contains(permissions);

const requestOrigins = (origins: readonly string[]): void => {
  void browser.permissions.request({ origins: [...origins] });
};

const tellTheSite = (drawn: boolean): void => {
  const message: BadgeOfferMessage = { type: BADGE_OFFER.drawnMessage, drawn };

  window.parent.postMessage(message, ANY_PARENT);
};

const drawTheLatest = async (offerPage: OfferPage): Promise<void> => {
  offerPage.draws.started += 1;

  const thisDraw = offerPage.draws.started;
  const hosts = await hostsToOffer(BADGE_HOSTS, containsOrigins);

  if (thisDraw !== offerPage.draws.started || theSameHostsAreOffered(offerPage.draws.lastDrawn, hosts)) {
    return;
  }

  offerPage.draws.lastDrawn = hosts.map((host) => host.key);

  const drawn = drawTheOffer(offerPage.page.body, {
    ask: ENGLISH_EXTENSION_COPY.badgeOfferAsk,
    hosts: hosts.map((host) => ({ name: ENGLISH_EXTENSION_COPY.badgeHostNames[host.key], origins: host.origins })),
    chipLabel: ENGLISH_EXTENSION_COPY.badgeOfferChip,
    artAddress: ART_ADDRESS,
    request: requestOrigins,
  });

  tellTheSite(drawn);
};

const redrawWhenPermissionsChange = (offerPage: OfferPage): void => {
  const redraw = (): void => {
    void drawTheLatest(offerPage);
  };

  browser.permissions.onAdded.addListener(redraw);
  browser.permissions.onRemoved.addListener(redraw);
};

const offerTheBadge = (page: Document): void => {
  const offerPage: OfferPage = { page, draws: { started: 0, lastDrawn: null } };

  redrawWhenPermissionsChange(offerPage);
  void drawTheLatest(offerPage);
};

offerTheBadge(document);
