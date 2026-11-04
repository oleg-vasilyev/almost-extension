import { describe, expect, it, vi } from "vitest";
import { openTheSiteOnEveryClick } from "./toolbar-button.ts";


const THE_SITE = "https://a-site-only-this-spec-names.test";

const listen = () => {
  const listeners: (() => void)[] = [];
  const openTab = vi.fn(async (_address: string) => {
    await Promise.resolve();
  });

  openTheSiteOnEveryClick({ clicks: { addListener: (listener) => listeners.push(listener) }, openTab, site: THE_SITE });

  return { listeners, openTab, click: () => listeners.forEach((listener) => listener()) };
};

describe("openTheSiteOnEveryClick", () => {
  it("listens for the button's clicks once, and opens nothing before the first", () => {
    const { listeners, openTab } = listen();

    expect(listeners).toHaveLength(1);
    expect(openTab).not.toHaveBeenCalled();
  });

  it("opens the site it was handed in a tab of its own on every click", () => {
    const { openTab, click } = listen();

    click();
    click();

    expect(openTab.mock.calls).toEqual([[THE_SITE], [THE_SITE]]);
  });
});
