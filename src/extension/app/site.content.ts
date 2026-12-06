import { BADGE_OFFER } from "@almost/shared/models/badge-offer.ts";
import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import { markThePage } from "./extension-mark/extension-mark.ts";
import { siteMatchPatternsFor } from "./models/site-match-patterns.ts";
import { relayTrade2 } from "./trade2-relay/trade2-relay.ts";


export default defineContentScript({
  matches: [...siteMatchPatternsFor(import.meta.env.MODE)],
  runAt: "document_start",
  main(context) {
    markThePage(document.documentElement, import.meta.env.FIREFOX ? null : browser.runtime.getURL(BADGE_OFFER.page));
    relayTrade2(window, {
      send: async (request) => (await browser.runtime.sendMessage(request)) as unknown,
      isGone: () => context.isInvalid,
    });
  },
});
