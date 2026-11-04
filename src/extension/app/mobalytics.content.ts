import CINZEL_BOLD from "@fontsource/cinzel/files/cinzel-latin-700-normal.woff2?inline";
import { defineContentScript } from "wxt/utils/define-content-script";
import { ENGLISH_EXTENSION_COPY } from "./models/extension-copy.ts";
import { SITE_ADDRESS } from "./models/site-address.ts";
import { badgeTheGuideItems } from "./almost-badges/almost-badges.ts";


export default defineContentScript({
  matches: ["https://mobalytics.gg/poe-2/*"],
  main(context) {
    const stop = badgeTheGuideItems(document, { site: SITE_ADDRESS, copy: ENGLISH_EXTENSION_COPY, fontAddress: CINZEL_BOLD });

    context.onInvalidated(stop);
  },
});
