import { resolve } from "node:path";
import { defineConfig } from "wxt";
import { ENGLISH_EXTENSION_COPY } from "./app/models/extension-copy.ts";


// The bundler names each entry point in a comment by its absolute path, which would make the
// zip depend on the folder it was built in and carry that folder's name to every player.
const THE_FOLDER_IT_IS_BUILT_IN = `${resolve(import.meta.dirname, "../..").replaceAll("\\", "/")}/`;


// WXT runs from this folder, its sources are app/ and its build lands beside the site's
// under reports/. The entry points sit at app/'s root, where WXT reads every `*.ts` as an
// entry and every `*/index.ts` too, so nothing else goes there: a spec or a helper beside
// them would build into the extension. Explicit imports only: auto-imports
// would put defineContentScript and browser in scope with no import line, which the
// layering lint could never see. The manifest's name is the product's name, which no
// language translates; its description, the other line of it a player reads — on
// Chrome's extensions page and as the store listing's summary, which the dashboard cannot
// edit — comes from the extension's copy table, and the rest of the listing is
// deploy/store-listing/store-listing.md. It asks for two hosts: trade2's, so the background
// can search with the player's own session, and Grinding Gear Games' CDN, whose currency
// exchange sends no CORS header a page could read it by;
// scripts/gates/e2e/extension-permissions/extension-permissions.ts holds the built manifest to that list.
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
  zip: { artifactTemplate: "almost-{{version}}-{{browser}}{{modeSuffix}}.zip" },
  manifest: {
    name: "Almost",
    description: ENGLISH_EXTENSION_COPY.description,
    host_permissions: ["https://www.pathofexile.com/*", "https://web.poecdn.com/*"],
    action: {},
  },
});
