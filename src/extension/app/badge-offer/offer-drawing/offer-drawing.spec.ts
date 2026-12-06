import { beforeEach, describe, expect, it, vi } from "vitest";
import { drawTheOffer, type Offer } from "./offer-drawing.ts";


const THE_ART = "data:image/svg+xml,an-art-only-this-spec-names";

const offerOf = (names: readonly string[], request = vi.fn<(origins: readonly string[]) => void>()): Offer => ({
  ask: "An ask only this spec names",
  hosts: names.map((name) => ({ name, origins: [`https://${name}/*`, `https://www.${name}/*`] })),
  chipLabel: (hostName) => `Spoken label for ${hostName}`,
  artAddress: THE_ART,
  request,
});

describe("drawTheOffer", () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement("body");
  });

  it("draws the ask and one button per host, each with the art and the host's name, and says it drew", () => {
    const drawn = drawTheOffer(root, offerOf(["first.test", "second.test"]));

    expect(drawn).toBe(true);
    expect(root.querySelector("p")?.textContent).toBe("An ask only this spec names");

    const buttons = [...root.querySelectorAll("button")];

    expect(buttons.map((button) => button.textContent)).toEqual(["first.test", "second.test"]);
    expect(buttons.map((button) => button.querySelector("img")?.getAttribute("src"))).toEqual([THE_ART, THE_ART]);
    expect(buttons.map((button) => button.querySelector("img")?.getAttribute("alt"))).toEqual(["", ""]);
  });

  it("gives each button the spoken label from the copy, and the type that keeps it from submitting anything", () => {
    drawTheOffer(root, offerOf(["first.test", "second.test"]));

    const buttons = [...root.querySelectorAll("button")];

    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual(["Spoken label for first.test", "Spoken label for second.test"]);
    expect(buttons.map((button) => button.type)).toEqual(["button", "button"]);
  });

  it("asks for the origins of the host whose button was clicked, and for no other host's, from inside the click itself", () => {
    const request = vi.fn<(origins: readonly string[]) => void>();

    drawTheOffer(root, offerOf(["first.test", "second.test"], request));
    root.querySelectorAll("button")[1]?.click();

    expect(request.mock.calls).toEqual([[["https://second.test/*", "https://www.second.test/*"]]]);
  });

  it("asks for nothing before a click", () => {
    const request = vi.fn<(origins: readonly string[]) => void>();

    drawTheOffer(root, offerOf(["first.test"], request));

    expect(request).not.toHaveBeenCalled();
  });

  it("draws the new hosts in place of the old when it draws again, so a chip goes once its host is allowed", () => {
    drawTheOffer(root, offerOf(["first.test", "second.test"]));
    drawTheOffer(root, offerOf(["second.test"]));

    expect([...root.querySelectorAll("button")].map((button) => button.textContent)).toEqual(["second.test"]);
    expect(root.querySelectorAll("p")).toHaveLength(1);
  });

  it("draws nothing at all, not even the ask, when no host is left to offer, and says it drew nothing", () => {
    drawTheOffer(root, offerOf(["first.test"]));

    const drawn = drawTheOffer(root, offerOf([]));

    expect(drawn).toBe(false);
    expect(root.childElementCount).toBe(0);
    expect(root.textContent).toBe("");
  });
});
