<p align="center">
  <a href="https://almost.trade"><img src="pictures/banner.png" width="820" alt="Almost: the Chrome extension for Path of Exile 2 trade"></a>
</p>

<h3 align="center">Open an item from a guide and see real listings like it in about 30 seconds,<br>the closest or the strongest for your build first.</h3>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/almost/aihelhijhgmcaddmcnioinemckpdkgpf"><img src="https://img.shields.io/chrome-web-store/v/aihelhijhgmcaddmcnioinemckpdkgpf?label=Chrome%20Web%20Store&color=c9a24a" alt="The version in the Chrome Web Store"></a>
  <a href="../../actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/oleg-vasilyev/almost-extension/release.yml?label=store%20build" alt="The workflow that builds the store's zip"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-c9a24a" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/almost/aihelhijhgmcaddmcnioinemckpdkgpf"><b>Install free</b></a>
  &nbsp;·&nbsp;
  <a href="https://almost.trade">almost.trade</a>
  &nbsp;·&nbsp;
  <a href="#is-it-safe">Is it safe?</a>
  &nbsp;·&nbsp;
  <a href="#check-that-the-stores-version-is-this-code">Check a release</a>
</p>

<br>

<p align="center">
  <img src="pictures/the-item-finder.png" width="900" alt="Almost's item finder: the guide's item on the left, every listing found on a chart, and the closest one for sale below it">
</p>

This repository holds every line of the Chrome extension the Web Store lists as
*Almost: PoE2 Trade Tool*, so you can check what it does before you install it.

## Contents

- [From guide to listing](#from-guide-to-listing)
- [Is it safe?](#is-it-safe)
- [For developers](#for-developers)
  - [What it can reach](#what-it-can-reach)
  - [The requests it can send](#the-requests-it-can-send)
  - [Check that the store's version is this code](#check-that-the-stores-version-is-this-code)
  - [How the code is laid out](#how-the-code-is-laid-out)
- [Bugs, ideas and security](#bugs-ideas-and-security)
- [Acknowledgements](#acknowledgements)
- [Licence](#licence)

## From guide to listing

A build's item is often not for sale, or costs a fortune. The [Almost](https://almost.trade)
site finds the items for sale on the Path of Exile 2 trade site that come closest to the one your
guide links to, or, from the guide's Path of Building code, the ones that make the build strongest; the extension runs those searches for it, with your own login.

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="pictures/step-1-start.png" alt="The Almost badge on a guide's item, and a Path of Building code">
      <h4>1. Pick the item</h4>
      Click the Almost badge on a mobalytics guide, or paste the item's trade link at
      almost.trade. A build's Path of Building code, pasted there, opens its whole gear first.
    </td>
    <td width="33%" valign="top">
      <img src="pictures/step-2-search.png" alt="Almost's item finder at work, the first listings already on its chart">
      <h4>2. Wait about 30 seconds</h4>
      The extension runs the searches on pathofexile.com for you, at the pace the trade site allows.
    </td>
    <td width="33%" valign="top">
      <img src="pictures/step-3-listings.png" alt="A listing for sale with each of its lines marked against the guide's">
      <h4>3. Choose one to buy</h4>
      You see real listings, closest or strongest for the build first and cheapest last, with each mod marked
      against the guide's: met, above, below or missing.
    </td>
  </tr>
</table>

Every purchase stays yours, made in the game with the seller. The extension never buys,
trades or lists anything for you.

## Is it safe?

<p align="center">
  <img src="pictures/how-data-moves.png" width="860" alt="Inside your Chrome, the almost.trade tab and the extension pass searches and answers to each other, and the extension adds the badge to mobalytics guides. Outside Chrome, the extension talks to pathofexile.com with your login, to web.poecdn.com without one, and sends almost.trade's server only short error reports.">
</p>

- **It never reads your cookies.** Chrome adds your pathofexile.com login to the requests
  itself, as it does when you search on the trade site. The extension cannot see that login.
- **The trade site's answers stay in your browser.** Every answer from pathofexile.com goes
  to the almost.trade tab and nowhere else, and reaches us only if you attach it to a problem
  report. [The Privacy page](https://almost.trade/privacy) says what the site does with them.
- **It stores nothing.** Each answer is forgotten once it is handed over, and there are no
  settings to keep.
- **It sends Almost's server only error reports.** When the extension's code breaks, or a guide has
  a trade link it cannot badge or none at all, it sends a short report. It never adds your login, the guide's
  address or the item.
- **The page can ask it for only seven requests.** The almost.trade tab picks one, the
  extension writes its address itself, and anything else is refused.
- **The store gets exactly this code.** Each release's zip comes from this repository's own
  workflow, with its SHA-256, so you can build it yourself and compare.

The sections below show the code behind each one.

## For developers

### What it can reach

The extension holds two host permissions and runs on two more sites.

| Where | Why |
| --- | --- |
| `https://www.pathofexile.com/*` | Runs trade searches for the Almost site, with the login your browser already has. |
| `https://web.poecdn.com/*` | Reads the game's public currency exchange rates. |
| `https://almost.trade/*` | Carries messages between the Almost page and the extension, and receives the extension's error reports. |
| `https://mobalytics.gg/poe-2/*` | Adds the Almost badge to the items with a trade link on build guides, and puts the guide's Path of Building code, when it shows one, in the badge's link. |

It asks for no other permission: no `cookies`, `tabs`, `storage`, `webRequest` or
`history`. Clicking its toolbar button opens almost.trade in a new tab, which Chrome allows
with no permission. You can check this in [`src/extension/wxt.config.ts`](src/extension/wxt.config.ts)
and in the `manifest.json` Chrome installed.

**It sends Almost's server only its error reports.** When its code breaks, or when a guide
page has a trade link it cannot badge, or none at all, it posts a short report to almost.trade. A report holds the
error's name, the first 200 characters of its message with any web address cut to the
site's name, the files and lines of the extension's code it passed through, whether it
came from a guide page or from the background, and the version; a badge report holds a
fixed label instead of the error. It never adds the guide's address, the item or your
login to a report, though an error's message may quote what the page held when it broke ([`error-reports.ts`](src/extension/app/error-reports/error-reports.ts),
[`error-report.ts`](src/shared/models/error-report.ts)).

### The requests it can send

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

**Travel to Hideout** is the one request that does something in the game. The almost.trade
page asks for it only when you press it on a listing; the extension then hands the trade site
that listing's hideout token, as the site's own button does, and refuses anything not shaped
like such a token.

No page asks for **an error report**: the extension sends one itself, as
`POST https://almost.trade/api/errors`, with no login
([`posted-reports.ts`](src/extension/app/error-reports/posted-reports/posted-reports.ts)).

### Check that the store's version is this code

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

### How the code is laid out

- `src/extension/app/` — the extension. `background.ts`, `site.content.ts` and
  `mobalytics.content.ts` are its three entry points.
- `src/shared/` — what the Almost site and the extension agree on: the messages they
  exchange, the address a badge opens and what an error report holds. The site reads the same
  files.

The rest of Almost, the site included, is kept in a private repository. This one holds a copy of the extension,
written again by that repository's workflow at every release, so a change merged here would
be gone at the next one.

## Bugs, ideas and security

- **A bug or an idea:** write to [contact@almost.trade](mailto:contact@almost.trade), or open an
  [issue](../../issues) here.
- **A security problem:** please don't open a public issue; [SECURITY.md](SECURITY.md) says
  where to write.

## Acknowledgements

RePoE-fork and Path of Building Community lead the list of people and projects behind Almost;
[almost.trade/credits](https://almost.trade/credits) names them all.

## Licence

The code is under [MIT](LICENSE).

Path of Exile 2's logo and its item pictures, seen in the screenshots above, belong to
Grinding Gear Games and are not under MIT.

Free and unofficial: not affiliated with or endorsed by Grinding Gear Games.
