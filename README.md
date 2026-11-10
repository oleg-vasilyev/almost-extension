# Almost — the browser extension

This is every line of the Chrome extension the Web Store lists as *Almost: PoE2 Trade Tool*,
so you can check what it does before you install it. The [Almost](https://almost.trade) site finds the items for
sale on the Path of Exile 2 trade site that come closest to the one your build guide links
to; the extension runs those searches for it, with your own login.

## What it can reach

The extension holds two host permissions and runs on two more sites.

| Where | Why |
| --- | --- |
| `https://www.pathofexile.com/*` | Runs trade searches for the Almost site, with the login your browser already has. |
| `https://web.poecdn.com/*` | Reads the game's public currency exchange rates. |
| `https://almost.trade/*` | Carries messages between the Almost page and the extension, and receives the extension's error reports. |
| `https://mobalytics.gg/poe-2/*` | Adds the Almost badge to the items with a trade link on build guides, uniques aside. |

It asks for no other permission: no `cookies`, `tabs`, `storage`, `webRequest` or
`history`. Clicking its toolbar button opens almost.trade in a new tab, which Chrome allows
with no permission. You can check this in [`src/extension/wxt.config.ts`](src/extension/wxt.config.ts)
and in the `manifest.json` Chrome installed.

- **It never reads your cookies.** Chrome adds your pathofexile.com login to the requests
  itself, as it does when you search on the trade site. The extension cannot see that login.
- **The trade site's answers stay in your browser.** Every answer from pathofexile.com goes
  to the almost.trade tab in your own browser and nowhere else. What that page does with it
  is on [almost.trade's Privacy page](https://almost.trade/privacy).
- **It sends Almost's server only its error reports.** When its code breaks, or when a guide
  page has a trade link it cannot badge, or none at all, it posts a short report to almost.trade. A report holds the
  error's name, the first 200 characters of its message with any web address cut to the
  site's name, the files and lines of the extension's code it passed through, whether it
  came from a guide page or from the background, and the version; a badge report holds a
  fixed label instead of the error. It never adds the guide's address, the item or your
  login to a report, though an error's message may quote what the page held when it broke ([`error-reports.ts`](src/extension/app/error-reports/error-reports.ts),
  [`error-report.ts`](src/shared/models/error-report.ts)).
- **It stores nothing.** Each answer is forgotten once it is handed over, and there are no
  settings to keep.

## The requests it can send

The Almost page cannot hand the extension an address. It names one of the seven requests below,
the extension builds the address itself
([`trade2-call.ts`](src/extension/app/trade2-call/trade2-call.ts)), and anything else is refused.

| Request | Method and address | Your login |
| --- | --- | --- |
| A search | `POST /api/trade2/search/poe2/<league>` | sent |
| The listings of a search | `GET /api/trade2/fetch/<listings>?query=<search>&realm=poe2` | sent |
| The same, with pseudo totals | the same address, with `pseudos[]=` | sent |
| The trade site's list of currencies | `GET /api/trade2/data/static` | sent |
| The leagues | `GET /api/trade2/data/leagues` | sent |
| The currency exchange | `GET https://web.poecdn.com/api/currency-exchange/poe2/<hour>` | not sent |
| Travel to a seller's hideout | `POST /api/trade2/whisper` | sent |

**Travel to Hideout** is the one request that does something in the game. Only when you
press it on a listing does the extension hand the trade site that listing's hideout token,
as the site's own button does, and it refuses anything not shaped like such a token.

No page asks for **an error report**: the extension sends one itself, as
`POST https://almost.trade/api/errors`, with no login
([`posted-reports.ts`](src/extension/app/error-reports/posted-reports/posted-reports.ts)).

## Check that the store's version is this code

Each release of the extension is a tag here, `v<version>`, and the version is the one the
Chrome Web Store shows. The tag's [release](../../releases) carries the zip the store got,
built by this repository's own workflow from that tag, with its SHA-256 and a
[build attestation](https://docs.github.com/actions/security-for-github-actions/using-artifact-attestations).

To build the zip yourself, with Node.js 24.15.0, the version the workflow uses:

```sh
git checkout v<version>
npm ci
npm run zip
```

The zip lands in `reports/extension/`; compare its SHA-256 with the one in the release.

The build is not minified, so you can also read the code Chrome installed. Chrome keeps it
in your profile's `Extensions` folder, in a folder named after the extension's ID, the last part of its Web Store address. Every file there is
byte for byte the zip's, except `manifest.json`: the store adds a `key` and an
`update_url` to it. Chrome also adds a `_metadata` folder
with the hashes it checks the files against.

`npm test` runs the extension's tests.

## How the code is laid out

- `src/extension/app/` — the extension. `background.ts`, `site.content.ts` and
  `mobalytics.content.ts` are its three entry points.
- `src/shared/` — what the Almost site and the extension agree on: the messages they
  exchange, the address a badge opens, which guide items get one, and what an error report
  holds. The site reads the same files.

The rest of Almost, the site included, is kept in a private repository. This one holds a copy of the extension,
written again by that repository's workflow at every release, so a change merged here would
be gone at the next one.

## Licence

[MIT](LICENSE).
