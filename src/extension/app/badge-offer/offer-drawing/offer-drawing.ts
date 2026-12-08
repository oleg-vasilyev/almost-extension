import { BADGE_TOGGLE_STATES, type BadgeToggleState } from "../../models/badge-toggle-states.ts";


export interface ToggledHost {
  readonly key: string;
}

export interface DrawnToggle<Host extends ToggledHost> {
  readonly host: Host;
  readonly name: string;
  readonly state: BadgeToggleState;
}

export interface Offer<Host extends ToggledHost> {
  readonly toggles: readonly DrawnToggle<Host>[];
  readonly toggleName: (hostName: string) => string;
  readonly stateWords: Readonly<Record<BadgeToggleState, string>>;
  readonly artAddress: string;
  readonly flip: (toggle: DrawnToggle<Host>) => void;
}

const ART_IN_PIXELS = 16;

const SWITCH_ROLE = "switch";

const NO_BUTTON = "The badge offer drew no button for a host it offers";

const NO_WORD = "A badge toggle lacks its word";

export const drawTheOffer = <Host extends ToggledHost>(root: Element, offer: Offer<Host>): void => {
  const buttons = buttonsFor(root, offer);

  for (const toggle of offer.toggles) {
    showTheState(theButtonOf(buttons, toggle), toggle, offer);
  }
};

const theButtonOf = <Host extends ToggledHost>(buttons: readonly HTMLButtonElement[], toggle: DrawnToggle<Host>): HTMLButtonElement => {
  const button = buttons.find((each) => each.dataset["key"] === toggle.host.key) ?? null;

  if (button === null) {
    throw new Error(NO_BUTTON);
  }

  return button;
};

const buttonsFor = <Host extends ToggledHost>(root: Element, offer: Offer<Host>): readonly HTMLButtonElement[] => {
  const drawn = [...root.querySelectorAll("button")];
  const drawnKeys = drawn.map((button) => button.dataset["key"] ?? null).join("\n");
  const keys = offer.toggles.map((toggle) => toggle.host.key).join("\n");

  if (drawn.length === offer.toggles.length && drawnKeys === keys) {
    return drawn;
  }

  const fresh = offer.toggles.map((toggle) => buttonFor(root.ownerDocument, toggle, offer));

  root.replaceChildren(...fresh);

  return fresh;
};

const buttonFor = <Host extends ToggledHost>(page: Document, toggle: DrawnToggle<Host>, offer: Offer<Host>): HTMLButtonElement => {
  const button = page.createElement("button");

  button.type = "button";
  button.setAttribute("role", SWITCH_ROLE);
  button.setAttribute("aria-label", offer.toggleName(toggle.name));
  button.dataset["key"] = toggle.host.key;
  button.append(partOf(page, "name", toggle.name), trackOf(page, offer.artAddress), wordOf(page));

  return button;
};

const partOf = (page: Document, part: string, text: string): HTMLSpanElement => {
  const span = page.createElement("span");

  span.className = part;
  span.textContent = text;

  return span;
};

const trackOf = (page: Document, artAddress: string): HTMLSpanElement => {
  const track = partOf(page, "track", "");
  const knob = partOf(page, "knob", "");
  const art = page.createElement("img");

  track.setAttribute("aria-hidden", "true");
  art.src = artAddress;
  art.alt = "";
  art.width = ART_IN_PIXELS;
  art.height = ART_IN_PIXELS;
  knob.append(art);
  track.append(partOf(page, "rule", ""), partOf(page, "glint", ""), knob);

  return track;
};

const wordOf = (page: Document): HTMLSpanElement => {
  const word = partOf(page, "word", "");

  word.setAttribute("aria-hidden", "true");

  return word;
};

const showTheState = <Host extends ToggledHost>(button: HTMLButtonElement, toggle: DrawnToggle<Host>, offer: Offer<Host>): void => {
  const word = button.querySelector(".word");

  if (word === null) {
    throw new Error(NO_WORD);
  }

  button.dataset["state"] = toggle.state;
  button.setAttribute("aria-checked", String(toggle.state === BADGE_TOGGLE_STATES.on));
  button.toggleAttribute("aria-busy", toggle.state === BADGE_TOGGLE_STATES.requesting);
  button.onclick = () => {
    offer.flip(toggle);
  };

  word.textContent = offer.stateWords[toggle.state];
};
