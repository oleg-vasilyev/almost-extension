import { resolve } from "node:path";
import { BADGE_OFFER } from "@almost/shared/models/badge-offer.ts";
import { defineConfig } from "wxt";
import { BADGE_HOSTS } from "./app/models/badge-hosts.ts";
import { ENGLISH_EXTENSION_COPY } from "./app/models/extension-copy.ts";
import { THE_DATA_COLLECTION_REPORTS_NEED } from "./app/models/report-data-collection.ts";
import { THE_STORES_BUILD } from "./app/models/build-modes.ts";
import { siteMatchPatternsFor } from "./app/models/site-match-patterns.ts";


// The bundler names each entry point in a comment by its absolute path, which would make the
// zip depend on the folder it was built in and carry that folder's name to every player.
const THE_FOLDER_IT_IS_BUILT_IN = `${resolve(import.meta.dirname, "../..").replaceAll("\\", "/")}/`;

const THE_PAGE_PATH_WITHOUT_ITS_SLASH = BADGE_OFFER.page.slice(1);

const THE_BADGE_HOSTS_ORIGINS = BADGE_HOSTS.flatMap((host) => host.origins);

const FIREFOX = "firefox";

const THE_MANIFEST_VERSION = 3;

const THE_GECKO_SETTINGS = {
  gecko: {
    id: "almost@almost.trade",
    strict_min_version: "140.0",
    data_collection_permissions: { required: ["none"], optional: [THE_DATA_COLLECTION_REPORTS_NEED] },
  },
} as const;


// WXT runs from this folder, its sources are app/ and its build lands beside the site's
// under reports/. The entry points sit at app/'s root, where WXT reads every `*.ts` as an
// entry and every `*/index.ts` too, so nothing else goes there: a spec or a helper beside
// them would build into the extension. Explicit imports only: auto-imports
// would put defineContentScript and browser in scope with no import line, which the
// layering lint could never see. The manifest's name — the brand and the words players search
// Google for (PLAN.md §8, what players search for) — and its description, the
// two lines of it a player reads — on Chrome's extensions page and in the store listing,
// which the dashboard cannot edit — come from the extension's copy table, and the rest of the listing is
// deploy/store-listing/store-listing.md. It asks for three hosts: trade2's two, so the background
// can search with the player's own session at pathofexile2.com and read the leagues at the older
// www.pathofexile.com, which alone answers them to an extension, and Grinding Gear Games' CDN, whose currency
// exchange sends no CORS header a page could read it by, and for the `scripting` permission,
// which the background registers the badge's content scripts with. The badge hosts, mobalytics,
// poe.ninja and Maxroll, are optional in the store's build: the player turns each on from the offer page, whose
// button asks Chrome for the host's origins, and the page is the one web-accessible
// resource, for the site's pages to frame. Chrome keeps a content script registered before its
// host is granted and runs it once it is. This machine's build holds the badge hosts as
// required, beside the three above and with the page open to this machine's site too, so the badge runs
// with no dialog that nobody could answer headless;
// scripts/gates/e2e/extension-permissions/extension-permissions.ts holds the built manifest to that list.
// Firefox gives an extension's page framed in a web page no permissions API, so no click
// there can ask for a host: its build asks for the badge hosts at install, frames no offer
// page and carries none (docs/decisions/firefox-asks-for-the-badge-hosts-at-install.md).
// It carries the gecko ID a Manifest V3 add-on must have, and asks for no data but, as an
// option the player may refuse, technical and interaction data: the error reports, which the
// background sends only once that is allowed; Firefox reads that key from 140. Its zip carries
// no sources zip of WXT's: the public repository's tag is the source Mozilla is given. Every build
// is Manifest V3, which WXT makes for Chrome alone unless told.
// The empty `action` gives the toolbar button a click of its own, which the background
// answers by opening the site — the released one, from every build.
// `wxt zip src/extension --mode store`, run from the repository's root, builds what the store
// gets — from the root because the bundler's comments name each module from the folder it runs
// in, and the public repository builds from its root — into chrome-mv3-store beside this
// machine's build: without the site's addresses on this machine, and — since WXT
// keeps its own console lines in every mode but production — with them.
// Nothing is minified, so a player can read the code Chrome installed and set it beside
// the public repository's (docs/decisions/the-extension-has-a-public-repository.md).
export default defineConfig({
  srcDir: "app",
  entrypointsDir: ".",
  outDir: "../../reports/extension",
  imports: false,
  vite: () => ({
    build: { minify: false },
    plugins: [{ name: "paths-from-the-repository", renderChunk: (code: string) => code.replaceAll(THE_FOLDER_IT_IS_BUILT_IN, "") }],
  }),
  manifestVersion: THE_MANIFEST_VERSION,
  zip: { artifactTemplate: "almost-{{version}}-{{browser}}{{modeSuffix}}.zip", zipSources: false },
  manifest: ({ mode, browser }) => {
    const isFirefox = browser === FIREFOX;
    const badgeHostsAreOptional = mode === THE_STORES_BUILD && !isFirefox;

    return {
      name: ENGLISH_EXTENSION_COPY.name,
      description: ENGLISH_EXTENSION_COPY.description,
      permissions: ["scripting"],
      host_permissions: ["https://pathofexile2.com/*", "https://www.pathofexile.com/*", "https://web.poecdn.com/*", ...(badgeHostsAreOptional ? [] : THE_BADGE_HOSTS_ORIGINS)],
      ...(badgeHostsAreOptional ? { optional_host_permissions: THE_BADGE_HOSTS_ORIGINS } : {}),
      ...(isFirefox
        ? { browser_specific_settings: THE_GECKO_SETTINGS }
        : {
            web_accessible_resources: [
              {
                resources: [THE_PAGE_PATH_WITHOUT_ITS_SLASH],
                matches: [...siteMatchPatternsFor(mode)],
              },
            ],
          }),
      action: {},
    };
  },
});
