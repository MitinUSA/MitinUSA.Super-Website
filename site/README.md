# The MITIN website

The new website of MITIN, a static site built with [Astro](https://astro.build). It has these pages: Home, the whole catalog (Products), a catalog page for each category (High Up, KitKat Japan, ramen), one page per High Up series, Brands, About, Wholesale, Contact, Privacy, and the page a host shows for an address that does not exist (`404.html`). A style guide is in the preview only.

Two versions are built from the same source:

- **The preview** (`dist/preview/`) shows everything, with "to confirm" beside what the owner has not confirmed. Its addresses are all relative, so the folder works anywhere, also as a private page.
- **The public build** (`dist/site/`) shows only what is confirmed. Today that is no product at all.

Nothing is deployed, and no host and no address is chosen (see [Open points](#open-points)).

## Setting up a computer

A fresh copy from GitHub cannot be built at once: the product pictures and the logo are not cleared for publication, so they are not in the repository. They come from the project's backup.

1. Install [Node.js](https://nodejs.org) 22.24 or later.
2. Copy the `design` folder from the backup into the top folder of the repository, beside `site`.
3. In a terminal, in the `site` folder:

   ```
   npm ci
   node tools/sync-pictures.mjs
   npm run dev
   ```

`sync-pictures.mjs` copies the pictures from `design` into `src/pictures/`, which git ignores. Every page needs `src/pictures/brand/logo-mark.png` for the top bar, so without that step nothing builds.

`npm run dev` starts the site in the background and prints its address. It shows the public version. Stop it with `node tools/run-astro.mjs dev stop`. To work on the preview, build it (below).

These steps are written for Windows and are the same on macOS and Linux. The program behind the commands, `tools/run-astro.mjs`, is written to work on Windows but **has not been run on a Windows computer yet**.

## Commands

Run them in the `site` folder.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for working on it. After a record's status is changed, the menus can stay as they were until it is stopped and started again |
| `npm run build` | Checks the records and room colors, then makes the public build in `dist/site/`, with the files for a web host, and ends with `check:public`. If that finds something, the command fails and takes the files for a web host out again: do not upload the folder then |
| `npm run build:preview` | Checks the records and room colors, then makes the preview in `dist/preview/` |
| `npm run build:fixture` | A trial public build in `dist/fixture/`, from a copy of the records in which a few are confirmed. Shows what the public site will look like once products are confirmed. Never for publication: its `robots.txt` shuts every search engine out, and a file `DO-NOT-UPLOAD.txt` at its top says what the folder is |
| `npm run check` | Looks for mistakes in the code |
| `npm run check:preview` | Checks that the addresses in the preview's pages and style sheets are relative and lead to a file that is there. Email links and the link to Faire are let through. Also that every page asks search engines to stay out (`noindex, nofollow`), because the preview shows what is on hold |
| `npm run check:weight` | Loads the four catalog pages, Brands, About, Wholesale, Contact, Privacy and Home from the preview in a browser, in a desktop and a phone window, and fails if one is over its limit: every page but Home as a whole, Home's first screen and Home as a whole. Weight is counted as a web host sends it: text files compressed with gzip, pictures and fonts as they are. On Home it also fails if the 3D program did not load, because the measurement was then too early |
| `npm run check:public` | Checks the public build for what is on hold. A folder that holds `DO-NOT-UPLOAD.txt`, as the trial build does, is refused at once. In pages, scripts, style sheets, `robots.txt` and the sitemap: no id or name of a series, product or brand on hold (except the id `high-up`, which is also a category), and no company text on hold. Two uses of a held name are right and let through, and the check cannot tell a wrong one in the same place. First, on the High Up page, any held name or id that is, or is part of, the name or id of a family with a confirmed series, where it stands exactly in these tags (a family group's section, heading, table), such as "Transformers" above Transformers Ukiyoe, though the series "Transformers" is still on hold. In any other tag of that page it is still refused, and so are its pictures. The check looks only at the tags, not at what the group holds. It knows them as `src/components/CatalogPage.astro` writes them; if those change, change them in `tools/check-public.mjs` too, or it stops a build that is right. Second, on any page, a held name of a series, product or brand in the first of two neighbouring `<span>` lines without attributes, when the two together are a confirmed name: "Transformers" / "Ukiyoe". If the two together are a held name, it is refused. Both work on the raw page, so they also apply where those tags stand in a comment, an inline script or an attribute value of a page, for example `title="<span>Tide</span><span>Pool</span>"`. Among the picture files: none made from a picture on hold. On pages only: no "to confirm", no status word `"hold"`, no unfilled `[case` note, and no mention of `styleguide`, the style guide's address, and no request to search engines to stay out, which only the preview makes. Among the files: no style sheet of the style guide by the name the build would give it, `assets/previewOnly.*.css` (today the build writes none). It does not search for facts such as a flavor or a size separately, because a fact is printed only together with its product. It also refuses an address in a page (a link, a picture, a script or a style sheet) that stays on the site and leads to no file of the build, and one whose `#` part is not on the page it leads to. An old address that only `_redirects` names counts as no file. When the build has no Privacy page, because no privacy text is confirmed, it says so in a warning after its result and still passes: do not put such a build on a public address. `npm run build` ends with this check |
| `npm run test:unit` | Tests of the rules and tools |
| `npm run test:fixture` | Makes the trial build and tests it |
| `npm run test:e2e` | Builds both versions and the trial build and tests them in a browser: the preview in six window sizes, the public build and the trial build in two, as a web host serves them, and one test of the trial build in all six. Some tests need only one size |
| `npm run test:e2e:firefox` | The same browser tests in Firefox. See [Other browsers](#other-browsers) |
| `npm run test:e2e:webkit` | The same in WebKit, the engine behind Safari |
| `npm run test:browsers` | The two one after the other, the second also when the first failed |
| `npm test` | All tests and checks: the unit tests, `check`, the trial build, the browser tests, `check:weight`, `check:preview` and `check:public`, in this order. Takes about 25 minutes |

`npm test` needs Chromium only. If Playwright does not find it, it says how to install it.

Two more tools, after a build:

- `node tools/page-weight.mjs index.html --phone --first-screen --max 1200000` says how much a page of the preview loads, and fails above the limit you give. The limits of the site itself are in `tools/weight-limits.mjs`, and `npm run check:weight` measures all of them. `--phone` measures a phone twice, with two and with three dots to a pixel, and the limit holds for both. Leave it out for a desktop, and leave out `--first-screen` for the whole page. It counts bytes as a web host sends them, with text files compressed with gzip. Hosts often compress harder, so a page may weigh a little less there.
- `node tools/screens.mjs` takes pictures of every page type in every window size and puts them in `shots/pages/`.

### Other browsers

`npm test` runs in Chromium, and it is what must pass before anything is shown. Firefox and WebKit are run beside it, and not everything passes there yet. The environment variable `MITIN_BROWSER` chooses the browser (`chromium`, `firefox` or `webkit`); the three commands above set it.

- **WebKit here is not Safari.** It stands in for it: the same engine, but built for Linux, with other fonts, and without what Apple adds. What passes here is still to be seen in Safari.
- **On the cloud machine** the two browsers are in a folder of their own, which the command has to name. Firefox has no 3D there without a screen, and the can would stay a still picture and go untested. So it gets a virtual screen; a computer with a real one needs none. WebKit has 3D without a screen.

  ```
  PLAYWRIGHT_BROWSERS_PATH=/root/pw-extra-browsers xvfb-run -a -s "-screen 0 1920x1200x24" npm run test:e2e:firefox
  PLAYWRIGHT_BROWSERS_PATH=/root/pw-extra-browsers npm run test:e2e:webkit
  ```

- **A run takes about 40 minutes in Firefox and 35 in WebKit.** Never start two at a time: they share `dist/` and a port.
- **To install the two again** on a fresh cloud machine, from the folder above this one: `python3 tools/install_test_browsers.py <new folder> --yes-the-owner-allowed-this`. Only with the owner's yes, which so far covers the cloud machine alone. It costs nothing, and the tool says what it downloads and from where.

## The content

Each series, product and brand is one file in `src/content/series/`, `products/` or `brands/`. They are edited by hand. A fact that is not known is left out, and the pages then leave it out too.

What the site says about the company and about privacy is in `src/content/texts/`, one file for each paragraph, with the page it is for (`about` or `privacy`), its place there (`order`), an optional heading, and where it comes from (`source`). The preview shows the ones on hold with "to confirm". The public build shows only those whose `status` is `confirmed`. To confirm a text, read its `body` against its `source`, set `status` in its file from `hold` to `confirmed`, and run `npm run build`. Nothing else is needed: its page is built with the first confirmed text.

Which pages a build has follows from the records (`src/lib/site-pages.ts`), and the menus, the footer and the tabs of the catalog follow from the pages:

| Page | Built |
|---|---|
| Home, Products, Wholesale, Contact, Not found (`404.html`) | always |
| High Up, KitKat Japan, ramen | when one record of the category may be shown |
| a High Up series | when the series may be shown, and its lineup photo or a picture of one of its cans |
| Brands | when two brands may be shown, each with a record that may be shown |
| About, Privacy | when one of the page's texts may be shown |
| the style guide | in the preview only |

In the preview everything may be shown, in the public build only what is confirmed. As long as Brands is not built, About names the brand there is. Nothing links to a page that is not built.

Every series and product also names its wall: `room` and `lettering` are the two colors of one of the ten walls in `src/lib/palette.ts`. Two neighbours may not have the same wall. Neighbours are:

- two series, or two products of one category, that follow each other on Products;
- two series of one character family on the High Up page, and two products of one brand on the ramen page, whatever stands between them on Products;
- two series whose pages lead to each other: a page and the next one, also when a series without a page stands between them on Products, and the last page and the first;
- the two series in the pager at the foot of a series page;
- two series that follow each other in the High Up row on Home, which leaves out the series of the hero;
- two series that follow each other in the series switcher in Home's hero.

The walls of the Brands page need no such care: a brand takes the wall of its first record that differs from the wall above it, and if none does, the partner of that wall in `src/lib/palette.ts`.

`tools/check-rooms.mjs` makes these lists as the pages do, once with everything, as in the preview, and once with only what is confirmed, as in the public build. So two records can become neighbours when they are confirmed and those between them are not. Every build stops if one of these rules is broken, and names the record, or both neighbours and the place. To put it right, give one of the two neighbours another wall (both `room` and `lettering`, from the table in `src/lib/palette.ts`), or confirm a record that stands between them. Another wall always works. Confirming a record does not always help with "two series pages in a row", because the record between them needs a page too.

To make something public:

1. Set `status` in its file from `hold` to `confirmed`.
2. In `pictures`, set the `status` of each picture that may be published to `cleared`.
3. Confirm its brand in `src/content/brands/` as well. A product's page and its picture descriptions name the brand, so the build stops until the brand is confirmed. The `brand` of a series or product must be the `name` of a brand record, letter for letter; every build checks that.
4. Run `npm run build`. It stops if anything on hold would be published.

A picture on `hold` stays out even when its product is confirmed.

To add a picture, put it in the matching folder under `design/`, run `node tools/sync-pictures.mjs`, and name it in the record with its kind, size and description. A can cut out of its background needs two things more: the number of its design in the record, and its measurements in `src/data/cans.json`, from which the 3D can gets its shape. A script measures the pictures and writes that file. It needs Python 3.9 or later with Pillow and NumPy. After `sync-pictures`, run it in the top folder of the repository (on Windows the command may be `python` or `py`):

```
python3 design/concepts/round-1/tools/build-cans.py site/src/pictures/cans site/src/data/cans.json
```

It measures every can again and writes the whole file new, so give it the folder with all of them. A picture that does not look like a whole can is left out, and the script says why.

A photo of all the cans of a series side by side, a lineup, is cut into its cans for the tiles. Where each can stands in it is in `src/data/lineups.json`, in pixels: the top and the bottom of the cans, and the left and right edge of each. It is written by hand. A photo without an entry is cut into equal columns.

The build names the file and says what is wrong if something is missing.

The public build also holds script files that none of its pages loads as long as nothing is confirmed. Today they are 9 of its 20 script files, 684,874 bytes together: the 3D can (`three-parts` alone is 541,558, and `can`), GSAP with `ScrollTrigger`, the small scripts of the exhibit, the collection, the showcase and the catalog's views, and a file of 32 bytes that only calls the script of the can stage. That script itself is not among them: Home's hero brings it, also in the public build. They are program code. `check:public` searches them, like every other script, for the names and ids of what is on hold.

## How an inquiry is sent

Nothing is sent from the site. The form on Wholesale and Contact writes an email and hands it to the visitor's own email app, or copies its text. What a visitor types is not kept anywhere. Wholesale takes the inquiry list along; the list itself is kept in the visitor's browser only.

The text of the email is made in `src/lib/inquiry-mail.ts`. Some email apps cut off a long address, so one longer than 1,900 characters is not used: the page then copies the whole text and opens a short email that asks for it to be pasted. The address the emails go to is `EMAIL` in `src/lib/nav.ts`.

## The preview

`npm run build:preview`, then `npm run check:preview`. The start page is `dist/preview/index.html`. A browser needs a web server for it; run `node tools/serve-preview.mjs dist/preview 8870 /preview/` and open `http://localhost:8870/preview/index.html`.

`python3 tools/pack_preview_for_viewer.py site/dist/preview <target folder> <manifest folder>`, run in the top folder of the repository, makes a smaller copy for the private page viewer, which takes at most 512 files. It leaves out picture sizes that are close to another one until the copy fits, and counts the files itself. It empties the target folder first, so it refuses one that is not empty, unless an earlier run made it: those hold a file `.made-by-a-mitin-tool`, which the viewer does not get.

## For the web host

`npm run build` makes the pages, then runs `tools/write-host-files.mjs`, and ends with `check:public`, which takes the files for a web host out again if it finds something. `tools/write-host-files.mjs` reads the finished pages and writes these files beside them in `dist/site/` (`build:fixture` does the same in `dist/fixture/`, with the `robots.txt` and the file named above):

- `_redirects` sends the addresses of the old site to their new pages, for good (301), or to the catalog while a page is not built, for now (302). It names each old address without and with a closing slash.
- `_headers` holds the security headers, and lets browsers keep the files in `assets/`. Its Content-Security-Policy names each script that stands in a page by its hash, so a changed script needs a new build, never an edit by hand.
- `robots.txt` lets every search engine in.
- `sitemap.xml` lists the pages of the build, if the site's address is known.

`_redirects` and `_headers` are in the form that Cloudflare Pages and Netlify document. No host has read these files yet. A host that does not read such files needs the same redirects and headers set its own way.

The site's address is not written anywhere. Set `SITE_URL` before the build, and the build adds the sitemap, a canonical link on every page, the page's address in what a shared link shows (`og:url`) and the address in the company's data for search engines. Only the `https://` and the host's name are used. Without it these four are left out. In PowerShell:

```
$env:SITE_URL = 'https://www.example.com'
npm run build
```

On macOS and Linux: `SITE_URL=https://www.example.com npm run build`. The preview ignores it.

To look at a build as such a host serves it: `node tools/serve-preview.mjs dist/site 8871 / --host-files`, then open `http://localhost:8871/`.

What search engines are told about the company (on Home) and about each series (on its page) is made in `src/lib/search.ts`.

## Open points

- **The site's address.** The owner has not settled it. Nothing in the code assumes one. Once it is settled, build with `SITE_URL`.
- **`Strict-Transport-Security` (HSTS).** The header is left out on purpose: it can affect other services on the same domain, and where the domain is managed is not settled. Decide on it then, in `tools/host-files.mjs`.
- **The legal name in the privacy notice.** The notice does not have it yet, because the owner has not settled it.
- **Where `/bts-coffee` finally leads.** For now it goes to the catalog, as a temporary redirect (`tools/host-files.mjs`).
- **Host settings that change pages.** Some hosts can rewrite pages or add scripts or cookies. They must be off: the hashes in the Content-Security-Policy, the email address in plain text and the privacy texts all depend on the host sending the pages unchanged.

## Not checked yet

- Safari itself, and Firefox on Windows, a Mac or a phone. The browser tests have run in WebKit and in Firefox on Linux only, and neither passes every test yet.
- A real phone, and how long pages take to load on one.
- A screen reader.
- How smoothly the 3D can moves on a computer with a graphics card. The test machine has none.
- The commands on Windows.
- A real email app, on a desktop and on a phone, and webmail with no email app set up. No test hands the `mailto:` link to an app.
- Safari and Firefox opening the email app after the text was copied first, as happens with a long list.
- A real host reading `_redirects` and `_headers`. They were tried only with the local stand-in, `tools/serve-preview.mjs`.
