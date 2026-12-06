export interface OfferedHost {
  readonly name: string;
  readonly origins: readonly string[];
}

export interface Offer {
  readonly ask: string;
  readonly hosts: readonly OfferedHost[];
  readonly chipLabel: (hostName: string) => string;
  readonly artAddress: string;
  readonly request: (origins: readonly string[]) => void;
}

const NO_HOSTS = 0;

const ART_IN_PIXELS = 16;

export const drawTheOffer = (root: Element, offer: Offer): boolean => {
  const page = root.ownerDocument;

  if (offer.hosts.length === NO_HOSTS) {
    root.replaceChildren();

    return false;
  }

  const ask = page.createElement("p");
  const chips = page.createElement("div");

  ask.textContent = offer.ask;
  chips.append(...offer.hosts.map((host) => chipFor(page, host, offer)));
  root.replaceChildren(ask, chips);

  return true;
};

const chipFor = (page: Document, host: OfferedHost, offer: Offer): HTMLButtonElement => {
  const chip = page.createElement("button");
  const art = page.createElement("img");
  const name = page.createElement("span");

  chip.type = "button";
  chip.setAttribute("aria-label", offer.chipLabel(host.name));
  chip.addEventListener("click", () => {
    offer.request(host.origins);
  });
  art.src = offer.artAddress;
  art.alt = "";
  art.width = ART_IN_PIXELS;
  art.height = ART_IN_PIXELS;
  name.textContent = host.name;
  chip.append(art, name);

  return chip;
};
