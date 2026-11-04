import { browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { openTheSiteOnEveryClick } from "./toolbar-button/toolbar-button.ts";
import { answerTrade2 } from "./trade2-call/trade2-call.ts";


export default defineBackground(() => {
  browser.runtime.onMessage.addListener(
    (message, sender, sendResponse) =>
      sender.id === browser.runtime.id && answerTrade2(message, sendResponse, (url, init) => fetch(url, init))
  );
  openTheSiteOnEveryClick({
    clicks: browser.action.onClicked,
    openTab: async (url) => browser.tabs.create({ url }),
    site: SITE_ADDRESS,
  });
});
