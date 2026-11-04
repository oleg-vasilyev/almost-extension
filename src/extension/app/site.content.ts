import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import { markThePage } from "./extension-mark/extension-mark.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { relayTrade2 } from "./trade2-relay/trade2-relay.ts";


const THE_SITE = [`${SITE_ADDRESS}/*`];

const THE_SITE_ON_THIS_MACHINE = ["http://localhost/*", "http://127.0.0.1:4300/*"];

const THE_STORES_BUILD = "store";

export default defineContentScript({
  matches: import.meta.env.MODE === THE_STORES_BUILD ? THE_SITE : [...THE_SITE, ...THE_SITE_ON_THIS_MACHINE],
  runAt: "document_start",
  main(context) {
    markThePage(document.documentElement);
    relayTrade2(window, {
      send: async (request) => (await browser.runtime.sendMessage(request)) as unknown,
      isGone: () => context.isInvalid,
    });
  },
});
