<p align="center">
  <a href="https://almost.trade"><img src="pictures/banner.png" width="820" alt="Almost: the browser extension for Path of Exile 2 trade"></a>
</p>

<h3 align="center">Open an item from a guide and see real listings like it in about a minute,<br>the closest or the strongest for your build first.</h3>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/almost/aihelhijhgmcaddmcnioinemckpdkgpf"><img src="https://img.shields.io/chrome-web-store/v/aihelhijhgmcaddmcnioinemckpdkgpf?label=Chrome%20Web%20Store&color=c9a24a" alt="The version in the Chrome Web Store"></a>
  <a href="https://addons.mozilla.org/firefox/addon/almost/"><img src="https://img.shields.io/amo/v/almost?label=Firefox%20Add-ons&color=c9a24a" alt="The version on Firefox Add-ons"></a>
  <a href="../../actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/oleg-vasilyev/almost-extension/release.yml?label=store%20build" alt="The workflow that builds the stores' zips"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-c9a24a" alt="MIT licence"></a>
</p>

<p align="center">
  <b>Install free:</b> <a href="https://chromewebstore.google.com/detail/almost/aihelhijhgmcaddmcnioinemckpdkgpf">Chrome</a> or <a href="https://addons.mozilla.org/firefox/addon/almost/">Firefox</a>
  &nbsp;·&nbsp;
  <a href="https://almost.trade">almost.trade</a>
  &nbsp;·&nbsp;
  <a href="#is-it-safe">Is it safe?</a>
  &nbsp;·&nbsp;
  <a href="#check-that-the-stores-got-this-code">Check a release</a>
  &nbsp;·&nbsp;
  <a href="https://www.patreon.com/AlmostTrade">Support on Patreon</a>
</p>

<p align="center">
  <a href="https://www.youtube.com/watch?v=-2Vx-8boSeE"><img src="https://img.youtube.com/vi/-2Vx-8boSeE/maxresdefault.jpg" width="820" alt="Watch Almost in 50 seconds: one click on the badge finds an item nearly as strong as the guide's, for far less"></a>
</p>

This repository holds every line of the browser extension the Chrome Web Store and Firefox Add-ons
list as *Almost: PoE2 Trade Tool*, so you can check what it does before you install it.

## Contents

- [From guide to listing](#from-guide-to-listing)
- [Is it safe?](#is-it-safe)
- [For developers](#for-developers)
  - [What it can reach](#what-it-can-reach)
  - [The requests it can send](#the-requests-it-can-send)
  - [Check that the stores got this code](#check-that-the-stores-got-this-code)
  - [How the code is laid out](#how-the-code-is-laid-out)
- [Bugs, ideas and security](#bugs-ideas-and-security)
- [Support Almost](#support-almost)
- [Credits](#credits)
- [Licence](#licence)

## From guide to listing

A build's item is often not for sale, or costs a fortune. The [Almost](https://almost.trade)
site finds the items for sale on the Path of Exile 2 trade site that come closest to the one in
your guide, or, from the guide's Path of Building code, the ones that make the build strongest; the extension runs those searches for it, with your own login.

<p align="center">
  <img src="pictures/nearly-as-strong-for-far-less.png" width="900" alt="Your guide's item costs a fortune? With Almost, buy one nearly as strong for far less.">
</p>

<p align="center">
  <img src="pictures/the-badge-on-a-guide.png" width="900" alt="The Almost badge on an item of a Mobalytics guide and on the items a poe.ninja character wears. It opens the item on almost.trade, where the searches start at once; a trade link or a Path of Building code can also be pasted there.">
</p>

<p align="center">
  <img src="pictures/scored-in-your-build.png" width="900" alt="Path of Building's own calculator scores each item it reads, and the best buys run from the strongest down to the cheapest.">
</p>

<p align="center">
  <img src="pictures/what-each-item-gains-and-lacks.png" width="900" alt="Each line of a listing marked against the guide's: met, above, below or missing.">
</p>

<p align="center">
  <img src="pictures/a-whole-build-from-a-code.png" width="900" alt="A pasted Path of Building code opens the whole build's gear, and each rare and unique opens its own search, ranked by power.">
</p>

Every purchase stays yours: you make it yourself, in the game. The extension never buys,
trades or lists anything for you.

## Is it safe?

<p align="center">
  <img src="pictures/how-data-moves.png" width="860" alt="Inside your browser, the almost.trade tab and the extension pass searches and answers to each other, and the extension adds the badge to Mobalytics and Maxroll guides and to poe.ninja characters. Outside the browser, the extension asks the trade site with your login, at pathofexile2.com and, for the list of leagues, at www.pathofexile.com. It reads web.poecdn.com with no login, asks poe.ninja for a build's code when you press a badge there, or planners.maxroll.gg for a guide's build when you press one on a Maxroll guide, and sends almost.trade's server only short error reports.">
</p>

- **It never reads your cookies.** Your browser adds your trade site login to the requests
  itself, as it does when you search on the trade site. The extension cannot see that login.
- **The trade site's answers stay in your browser.** The extension hands them to the
  almost.trade tab alone, and they reach us only in a problem report you choose to send.
  [The Privacy page](https://almost.trade/privacy) says what the site does with them.
- **It stores nothing.** It forgets each of the trade site's answers once it is handed over, and
  an item's anoint, a poe.ninja build's code or a Maxroll guide's build once you close or reload the page. Which sites show the badge is kept by your browser, as a permission, never by the extension.
- **It sends Almost's server only error reports.** It sends a short report when its code breaks,
  when setting up the badge takes a second try, when a Mobalytics guide has a trade link it cannot badge or none
  at all, when a Maxroll guide or a poe.ninja character's page is left with no item badged, or when you press a
  badge and poe.ninja or Maxroll gives nothing for the build. It never adds your login,
  the page's address or the item. In Firefox it
  sends them only once you allow it to collect technical and interaction data.
- **A page asks why you left.** When you remove the extension, your browser opens that page at
  almost.trade. The extension gives your browser the address in advance, with its own version after the
  `#`, a part browsers never send to a server. Answering is up to you, and an answer carries that version.
- **The page can ask it for only seven kinds of request.** The almost.trade tab picks one, the
  extension writes its address itself, and anything else is refused.
- **The stores get exactly this code.** Each release's zips come from this repository's own
  workflow, with their SHA-256, so you can build them yourself and compare.

The sections below show the code behind each of these promises.

## For developers

### What it can reach

In Chrome the extension holds three host permissions and runs on a fourth site, and asks for three
more, mobalytics.gg, poe.ninja and maxroll.gg, each only when you turn the Almost badge on for it, giving
each back when you turn it off; Firefox asks for all of them when you add the extension. If you had it
in Firefox before it worked on maxroll.gg, allow that site yourself under Almost's Permissions and data.

| Where | Why |
| --- | --- |
| `https://pathofexile2.com/*` | Runs trade searches for the Almost site, with the login your browser already has. |
| `https://www.pathofexile.com/*` | Reads the list of leagues at the trade site's older address, the only one that gives it to an extension. |
| `https://web.poecdn.com/*` | Reads the game's public currency exchange rates. |
| `https://almost.trade/*` | Carries messages between the Almost page and the extension, receives the extension's error reports, and, in Chrome, shows the extension's own toggles that turn the badge on and off for mobalytics.gg, poe.ninja and maxroll.gg. |
| `https://mobalytics.gg/*` | Adds the Almost badge to the items with a trade link on build guides. The badge's link carries the guide's Path of Building code, when the guide shows one, and the item's anoint: as you point at the badge, the extension opens Mobalytics' own card of the item, unseen, to read it. In Chrome it is optional, asked in Chrome's own dialog when you turn the badge on at almost.trade. |
| `https://poe.ninja/*` | Adds the Almost badge to the items on a character's page or a shared build's page, and, when you press one, asks poe.ninja for that build's Path of Building code and puts it in the badge's link. In Chrome it is optional, asked in the same way. |
| `https://maxroll.gg/*` | Adds the Almost badge to the items of a guide's build, and, when you press one, asks Maxroll's planner for that build and puts the item in the badge's link. In Chrome it is optional, asked in the same way. |

Its one other permission in Chrome is `scripting`, which Chrome shows no warning for: with it the
extension registers the badge's script for mobalytics.gg, poe.ninja and maxroll.gg, and the browser starts it on a
page of that site only while the site is allowed; a page already open keeps the badge until it is reloaded. The
Firefox build also asks, as an option, to collect technical and interaction data, which its error reports
wait for. It asks for no `cookies`, `tabs`, `storage`, `webRequest` or `history`. Clicking its toolbar
button opens almost.trade in a new tab, which needs no permission. Giving your browser the address to
open once you remove the extension needs none either ([`uninstall-address.ts`](src/extension/app/uninstall-address/uninstall-address.ts)). You can check this in [`src/extension/wxt.config.ts`](src/extension/wxt.config.ts)
and in the `manifest.json` your browser installed.

**It sends Almost's server only its error reports.** It posts a short report to almost.trade
when its code breaks, when setting up the badge takes a second try, when it
cannot badge a guide's trade link or finds none in a Mobalytics guide, when it badges no item on a Maxroll guide or a poe.ninja character's page,
or when you press a badge and poe.ninja or Maxroll gives nothing for the build. A report holds the
error's name, the first 200 characters of its message with any web address cut to the
site's name, the files and lines of the extension's code it passed through, whether it
came from a Mobalytics guide, a Maxroll guide, poe.ninja or the background, and the version; a badge report holds a
fixed label instead of the error. It never adds the page's address, the item or your
login to a report, though an error's message may quote what the page held when it broke ([`error-reports.ts`](src/extension/app/error-reports/error-reports.ts),
[`error-report.ts`](src/shared/models/error-report.ts)). In Firefox the
extension sends no report until you allow it to collect technical and interaction data, a permission you may refuse.

### The requests it can send

The Almost page cannot hand the extension an address. It names one of the seven kinds of request below,
the extension builds the address itself, at `https://pathofexile2.com` unless the row names another
([`trade2-call.ts`](src/extension/app/trade2-call/trade2-call.ts)), and anything else is refused.
Every request that sends your login carries `Accept-Language: en-US`, because the trade site answers
in the language each request asks for, and almost.trade reads items and modifiers in English. Your own trade
page stays as you set it.

| Request | Method and address | Your login |
| --- | --- | --- |
| A search | `POST /api/trade/search/poe2/<league>` | sent |
| The listings of a search | `GET /api/trade/fetch/<listings>?query=<search>&realm=poe2` | sent |
| The same, with pseudo totals | the same address, with `pseudos[]=` | sent |
| The trade site's list of currencies | `GET /api/trade/data/static` | sent |
| The leagues | `GET https://www.pathofexile.com/api/trade2/data/leagues` | sent |
| The currency exchange | `GET https://web.poecdn.com/api/currency-exchange/poe2/<hour>` | not sent |
| Travel to a seller's hideout | `POST /api/trade/whisper` | sent |

**Travel to Hideout** is the one request that does something in the game. The almost.trade
page asks for it only when you press it on a listing; the extension then hands the trade site
that listing's hideout token, as the site's own button does, and refuses anything not shaped
like such a token.

**A poe.ninja build's code** is asked for by the badge you press there, never by the almost.trade page. The badge's script
sends one request from the poe.ninja page you have open: `GET https://poe.ninja/poe2/pob/raw/<build>` on a shared build's page,
or `GET https://poe.ninja/api/protected/characters/poe2/builds/<snapshot>/pob-export?<query>` on a character's, where the query is
the one that page loaded the character with, its account and name included. Your browser adds any poe.ninja cookies you have, as it does to that page's own requests; the extension never reads them
([`path-of-building-code-asking.ts`](src/extension/app/poe-ninja-item-reading/path-of-building-code-asking/path-of-building-code-asking.ts)).
Before a press it asks nothing.

**A Maxroll guide's build** is asked for in the same way, by the badge you press on the guide:
`GET https://planners.maxroll.gg/profiles/load/poe2/<the build>`, with no cookies
([`build-asking.ts`](src/extension/app/maxroll-item-reading/build-asking/build-asking.ts)). The badge's link then
carries that one item, without the notes the guide's author wrote on it.

No page asks for **an error report**: the extension sends one itself, as
`POST https://almost.trade/api/errors`, with no login
([`posted-reports.ts`](src/extension/app/error-reports/posted-reports/posted-reports.ts)).

### Check that the stores got this code

Each release of the extension is a tag here, `v<version>`, and the version is the one the
Chrome Web Store shows; Firefox Add-ons takes a version only when it changes something in Firefox, so it
may show an earlier one. The tag's [release](../../releases) carries each store's zip, built by this
repository's own workflow from that tag, with its SHA-256 and a
[build attestation](https://docs.github.com/actions/security-for-github-actions/using-artifact-attestations).
It also carries the tag's source as a zip, which Mozilla's reviewers build the Firefox zip from.
Releases before `v0.6.0` carry the Chrome Web Store's zip alone.

To build the zips yourself, with Node.js 24.15.0, the version the workflow uses:

```sh
git checkout v<version>
npm ci
npm run zip
npm run zip:firefox
```

The zips land in `reports/extension/`; compare their SHA-256 with the ones in the release.

The build is not minified, so you can also read the code Chrome installed. Chrome keeps it
in your profile's `Extensions` folder, in a folder named after the extension's ID, the last part of its Web Store address. Every file there is
byte for byte the zip's, except `manifest.json`: the store adds a `key` and an
`update_url` to it. Chrome also adds a `_metadata` folder
with the hashes it checks the files against.

`npm test` runs the extension's tests.

### How the code is laid out

- `src/extension/app/` — the extension. `background.ts`, `site.content.ts`,
  `mobalytics.content.ts`, `poe-ninja.content.ts`, `maxroll.content.ts` and the page `badge-offer.html` are its six
  entry points; the Firefox build leaves the page out.
- `src/shared/` — what the Almost site and the extension agree on: the messages they
  exchange, the address a badge opens, the address your browser opens once the extension is removed, and what an error report holds. The site reads the same
  files.

The rest of Almost, the site included, is kept in a private repository. This one holds a copy of the extension,
written again by that repository's workflow at every release, so a change merged here would
be gone at the next one.

## Bugs, ideas and security

- **A bug or an idea:** write to [contact@almost.trade](mailto:contact@almost.trade), or open an
  [issue](../../issues) here.
- **A security problem:** please don't open a public issue; [SECURITY.md](SECURITY.md) says
  where to write.

## Support Almost

Every player uses Almost for free; patrons on
[Patreon](https://www.patreon.com/AlmostTrade) keep it going, from $3 a month.

## Credits

Thank you to everyone we build on: the game, the data, the fonts and the people we could not
have made Almost without. [almost.trade/credits](https://almost.trade/credits) says the same.

**The game.** [Path of Exile 2](https://pathofexile2.com) by
[Grinding Gear Games](https://www.grindinggear.com) is the game we keep coming back to, and the
reason we made Almost. The names, modifiers and pictures of every item are theirs.

**Game data**

- [RePoE-fork](https://github.com/repoe-fork/poe2) — the backbone. It exports the game's items,
  modifiers and their tiers, and every search starts from its tables. It carries on
  [RePoE](https://github.com/brather1ng/RePoE) by brather1ng.
- [pathofexile-dat](https://github.com/SnosMe/poe-dat-viewer) — by SnosMe. It fetches the game's
  files straight from Grinding Gear Games' patch server, and that is how we know what an essence or
  an alloy adds to each kind of item.
- [dat-schema](https://github.com/poe-tool-dev/dat-schema) — by the poe-tool-dev community: the
  map that makes those files readable.

**Running Path of Building on almost.trade**

- [Path of Building Community](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2) —
  the planner where players work out their characters. A code from it opens the whole build, and
  Path of Building's own calculator weighs each item we find for sale against it.
- [Lua](https://github.com/atty303/lua) — by Lua.org, PUC-Rio, in atty303's fork, free under the
  [MIT License](https://almost.trade/path-of-building/lua-engine.lua-licence.txt). Path of
  Building runs on it in your browser, compiled to WebAssembly.
- [luautf8](https://github.com/starwing/luautf8) — by Xavier Wang, free under the
  [MIT License](https://almost.trade/path-of-building/lua-engine.luautf8-licence.txt). It gives
  that Lua the Unicode strings Path of Building expects.

**Fonts**

- [Fontin](https://www.exljbris.com) — by Jos Buivenga (exljbris), free under his
  [font licence](https://www.exljbris.com/eula.html). It draws the item cards, names and modifier
  lines alike, just as the game's own trade site does.
- [Cinzel](https://github.com/NDISCOVER/Cinzel) — by Natanael Gama, under the
  [SIL Open Font License](https://openfontlicense.org). The headings are cut in it, and its sister face, Cinzel Decorative, spells our name.
- [Inter](https://github.com/rsms/inter) — by Rasmus Andersson, under the
  [SIL Open Font License](https://openfontlicense.org). It sets everything else you read on
  almost.trade.

**Build and guide sites.** We send you to these sites, and read the builds you bring from them.
None of them is affiliated with Almost or endorses it.

- [Mobalytics](https://mobalytics.gg/poe-2) — build guides. With our badge on, each item whose trade
  link we can read opens its search on almost.trade in one click.
- [pobarchives](https://pobarchives.com/builds/poe2) — a vault of Path of Building codes of every
  kind.
- [poe.ninja](https://poe.ninja/poe2) — what the league is playing right now, and what it all
  costs. Our badge, once on for poe.ninja too, takes any item a character wears to almost.trade.
- [Maxroll](https://maxroll.gg/poe2) — build guides, and clear explanations of how the game's
  systems work. With our badge on for Maxroll, an item from a guide's build opens on almost.trade in
  one click.

**Community.** To everyone on [r/PathOfExile2](https://www.reddit.com/r/PathOfExile2/) who shares
builds, answers questions and talks trade: thank you for making the game more fun to play and
easier to learn.

**YouTube creators.** They helped us along the way: [YbuBaKa](https://www.youtube.com/@ybubaka)
and [Qordes](https://www.youtube.com/@Qordes).

## Licence

The code is under [MIT](LICENSE).

Path of Exile 2's logo and its item pictures, seen above, belong to
Grinding Gear Games and are not under MIT.

Free and unofficial: not affiliated with or endorsed by Grinding Gear Games.
