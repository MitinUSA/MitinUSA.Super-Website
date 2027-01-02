---
type: results
status: current
updated: 2027-01-01
---

# Security review, 1 January 2027

The source of the site, the finished public build, the finished preview, every saved version in git (99) and the tools were read. No password, key, private email address, phone number or held file was found in any of them. In the code, nothing was found that sends what a visitor types anywhere before the visitor sends it. One thing must be put right before launch: the privacy notice. Nothing was run in a browser or on a real host; this is a reading of files.

"Public build" and "preview" below mean the two copies made for this review. Paths are in the repository.

## What has been repaired since

Added on 2 January 2027. The findings below are left as they were written. These are repaired, each with a test, in [[Refinement pass 1 - results]]:

| Finding | What was done |
|---|---|
| 1, in part | The draft privacy text now says that the browser remembers how far a visitor scrolled, and what ends it. The last check of a public build warns when there is no Privacy page. The text itself still waits for the owner, and whether it is complete by law still needs someone qualified |
| 2 | The trial build tells search engines to stay out and holds a file named DO-NOT-UPLOAD; the last check of a public build refuses a folder with that file |
| 4 | The two helper tools refuse every folder they did not make themselves, and a source that is not there |
| 5 and 6 | Repaired on 1 January: the checklist before a save to GitHub, and the shared ignore list |
| 8 | The security policy allows only the site's own picture files, and keeps windows of other sites apart |
| 11 | The local test server refuses addresses that lead outside its folder, by Windows' rules too. Not tried on a Windows computer |

Still open: 3 (only a rule keeps the preview off a public address, until a host is chosen), 7 (weak packages in a building tool, not in what a visitor receives), 9 and 10 (the owner's word is needed).

## Findings

### Fix before launch

**1. The public site has no Privacy page yet, and its draft text leaves something out.**

- *What it is.* All four privacy texts wait for the owner, so the public build has forms but no Privacy page, and the build does not complain. The draft names two things kept in the browser. There is a third: how far down each page the visitor had scrolled.
- *Why it matters.* A privacy notice has to be there, and has to be true, on the day the site opens.
- *Evidence.* `"status": "hold"` in `site/src/content/texts/privacy-01.json` to `privacy-04.json`. No `privacy` folder in the public build. `privacy-02.json` names "your inquiry list and your choice of catalog view". The script `assets/ClientRouter…js` in the public build also saves `astro:scroll-positions:…` in `sessionStorage` (the browser's storage for one tab).

| What is kept | Where | How long |
|---|---|---|
| Inquiry list, as ids of products (`site/src/lib/inquiry.ts` line 4) | `localStorage` | Until removed or cleared; no end date |
| Cards or buyer list (`site/src/scripts/catalog-ui.ts` lines 10 and 18) | `sessionStorage` | Until the tab is closed |
| Scroll position (the page-change script of the building tool) | `sessionStorage` | Until the tab is closed |

- *Repair.* Add to `privacy-02`: "While a tab is open, your browser also remembers how far you had scrolled. That and the catalog view are forgotten when you close the tab." Once a host is chosen, add a sentence on what the host records about visits. The owner then reads and confirms the texts. Let `check:public` warn when there is no Privacy page.

### Should fix

**2. The trial build looks ready to upload, and it is not.**

- *What it is.* `npm run build:fixture` makes a practice site in which some products are marked confirmed only for testing. It gets the same files for a web host as the real one, and it invites search engines in.
- *Why it matters.* If the wrong folder were uploaded, unconfirmed products and uncleared pictures would be public, and nothing in the folder would warn anyone.
- *Evidence.* `site/dist/fixture` holds `_headers`, `_redirects` and a `robots.txt` with `Allow: /`. None of its pages asks search engines to stay out. It holds pictures of Hangyodon, Bunny Konbini and KitKat, all on hold in the real records. `site/tools/make-fixture.mjs` lines 11 to 18 mark them confirmed.
- *Repair.* Have the trial build write `Disallow: /` in `robots.txt` and add a file named `DO-NOT-UPLOAD.txt`. Delete the folder before any upload.

**3. Nothing technical keeps the preview off a public address.**

- *What it is.* Each preview page carries a request to search engines to stay out (`noindex, nofollow`). That is a request, not a lock. There is no password. Only the rule "public build only" keeps it private.
- *Why it matters.* Anyone with the address could read everything on hold if the preview were ever uploaded.
- *Evidence.* All 36 preview pages have the line (`site/src/layouts/Base.astro` line 39), and `site/tools/check-preview.mjs` line 89 fails without it. The preview has no `_headers` and no `robots.txt`, so it would also go out without the security headers.
- *Repair.* When a host is chosen, connect it to `site/dist/site` only, by a command that first runs `npm run check:public`. Never drag a folder in by hand.

**4. Two helper tools erase whatever folder they are given.**

- *What it is.* They empty their target folder first, without looking at what it is.
- *Why it matters.* One wrong word in a command could erase the only working copy of the pictures, which are not in git.
- *Evidence.* `tools/pack_preview_for_viewer.py` lines 26 and 27, and `design/concepts/round-1/tools/bundle.py` line 39: `shutil.rmtree` on a folder from the command line.
- *Repair.* Refuse a target that is not empty, unless it holds a marker file the tool wrote itself. Refuse a target that is, or contains, the source or the repository.

**5. The checks before a push can miss something.**

- *What it is.* The checklist's search has three gaps, described under "About the checklist".
- *Why it matters.* The repository is public, so what slips through once cannot be taken back.
- *Evidence.* `.claude/skills/mitin-security-review/SKILL.md` steps 2 and 3.
- *Repair.* The commands given under "About the checklist".

**6. The ignore rules do not stop a picture saved in an unusual place.**

- *What it is.* All folders that must stay out are ignored. Single pictures, zip files and key files elsewhere are not.
- *Why it matters.* A screenshot saved beside a note could be made public by one careless command.
- *Evidence.* `git check-ignore` says "not ignored" for `screenshot.jpg`, `x.zip`, `key.pem`, `design/foo.png` and a `shot.png` in this folder. The project instructions admit this for pictures.
- *Repair.* Add to `.gitignore`: `*.png`, `*.jpg`, `*.jpeg`, `*.webp`, `*.avif`, `*.gif`, `*.zip`, `*.pem`, `*.key`. No file in git today has one of these endings, so nothing is lost.

### Worth knowing

**7. Five known weaknesses in building tools, none in what a visitor receives.**

- *What it is.* `npm audit` (a check against a public list of weak packages) names `domutils` and `astro` as high, and `css-what`, `css-select` and `svgo` as moderate. They are one chain: Astro, which builds the site, brings `svgo`, which brings the others.
- *Why it matters.* The reports about `domutils` are about slow or crashing work on specially made files, on the builder's computer, not on the website.
- *Evidence.* `npm audit`: "5 vulnerabilities (3 moderate, 2 high)". `npm ls` shows the chain. `svgo` tidies SVG drawings; `site/src` has no SVG file. Visitors get the site's own scripts, Astro's page-change script, `three`, `gsap` and two fonts. The audit names none of these, except Astro as the package that brings `svgo`.
- *Repair.* Do not run the offered fix: it would go back to an old Astro (5.15.9) and "is a breaking change". Look again at each Astro update. Do not add SVG files from strangers.

**8. The security policy is a little wider than needed.**

- *What it is.* The Content-Security-Policy tells the browser what a page may load. It allows pictures from `data:` and `blob:` addresses (pictures written inside a page or made by a script). No use of either was found.
- *Why it matters.* The risk is very small; a tighter rule leaves less room for a later mistake.
- *Evidence.* `site/tools/host-files.mjs`, `"img-src 'self' data: blob:"`. No picture with such an address in the pages or style sheets of the public, preview or trial build. The site's own scripts create none.
- *Repair.* Try `img-src 'self'`, then run the host tests, which include the 3D can. Keep `data:` if they fail. Inline styles (`'unsafe-inline'`) must stay: the wall colors and page changes use them. Optional: add `Cross-Origin-Opener-Policy: same-origin`, which separates the site's window from others.

**9. All unconfirmed product records can be read in the public repository.**

- *What it is.* The pictures are held back. The names, flavors and draft company texts are not.
- *Why it matters.* "On hold" keeps a product off the website, not out of public view on GitHub.
- *Evidence.* All 54 files in `site/src/content` have status `hold`, and git holds all of them.
- *Repair.* None if the owner is content with this. If not, the repository has to be made private; that is the owner's decision. Copies made earlier cannot be called back.

**10. 90 of the 99 commit messages hold a link to the working session.**

- *What it is.* The session's settings add the link. The project instructions allow it.
- *Why it matters.* The address is public. Whether a stranger can open it was not tested.
- *Evidence.* `git log --format=%B`, lines that contain `session_`.
- *Repair.* The owner opens one link in a private browser window without signing in. It should not show the session.

**11. The local test server has a gap on Windows.**

- *What it is.* A specially written address with a backslash can reach files outside the served folder.
- *Why it matters.* Only programs on the same computer can reach this server, so the risk is small, and it is not part of the website.
- *Evidence.* `site/tools/serve-preview.mjs`, function `find`, splits the address at `/` only. With Windows path rules, `x%5C..%5C..%5C..%5Csecret.txt` became `C:\repo\site\secret.txt`. This was worked out with Node's path functions, not tried on Windows.
- *Repair.* Refuse any part with a backslash, and check that the final path is still inside the folder.

## Checked and found in order

- **Secrets and personal data.** All 319 tracked files and all 99 commits were searched. The only addresses: customerservice@mitinusa.com, made-up examples (`name@shop.com`, `name@store.com`, `a@example.com`) and the automatic signature address in commits. No phone number, no street address.
- **What the search covered:** the usual forms of cloud, GitHub, payment, chat, mail and package-registry keys; private key blocks; addresses with a password inside; words such as "password" or "token" followed by a value; long mixed strings; US and international phone numbers; US street addresses.
- **Held files.** The file lists of all 99 commits name 323 different files. None is in a held folder; none is a picture, archive or `.env` file.
- **The policy fits the pages.** All 5 public pages have the same one inline script, and its hash (its fingerprint) is the one in `_headers`. No inline event handlers (`onclick` and the like), no frames, no file from another website.
- **Other headers.** Present: no guessing of file types, a limited referrer, camera, microphone, location and payment off, no framing by other sites, no form target. HSTS (always use the secure address) is left out on purpose until a host and address exist.
- **Text written into pages.** The site's own scripts use no `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function`. Names go in as plain text (`site/src/scripts/inquiry-ui.ts` lines 88 to 90). Saved list entries count only if the site knows the id (`site/src/lib/inquiry.ts` line 15). The address bar is only used to find a part of the page (`catalog-ui.ts` line 57). Data written into pages has `<` made harmless. Astro's page-change script does use `innerHTML`, on pages of this site only.
- **The email line.** The recipient and subject are fixed. Typed text goes only into the body and is fully encoded (`site/src/lib/inquiry-mail.ts` lines 23 to 25), so it cannot add a recipient.
- **The form.** Name, business and message go into the email link, and into the clipboard when the visitor presses "Copy the text" or the text is too long for a link. The fields have no names and the form has no target. A project test looks for network requests and stored text (`site/tests/e2e/send.spec.ts`, near line 378); it was read, not run.
- **"Sent".** In the pages and scripts of the public build and the preview the word appears only in "Nothing is sent from this page."
- **Cookies and trackers.** No `document.cookie`, beacon or analytics in the scripts of the public build or the preview.
- **Links out.** Only Faire, over `https`, in the same tab, with `rel="noopener"`. Faire learns the visitor came from this site, not from which page.
- **Packages.** All 372 come from the official registry and have a checksum in the lock file. One optional package, for macOS only, has an install script (`fsevents`).
- **Tools.** In `site/tools` and `tools` none downloads anything. None passes text from a file to a shell. The test server listens only on the computer itself. `make-fixture.mjs` deletes only its own folder.

## Not checked, and why

- **A real web host.** None is chosen. Whether a host sends these headers unchanged is unknown.
- **A browser, a build and the tests.** Not allowed in this review, because another worker was building.
- **A real email app.** What it does with the email link was not seen.
- **A scanner for secrets.** None is installed. The searches find known forms; a password written as an ordinary word could be missed.
- **The inside of every package.** Only the audit list and the finished scripts were looked at.
- **The digital signatures of the packages.** `npm audit signatures` was tried. It needed a second address, `tuf-repo-cdn.sigstore.dev`, which the network refused. That call, and one version lookup at the package registry (`npm view astro version`), went beyond the plain `npm audit` this review was limited to. Neither changed a project file.
- **GitHub itself.** Who has access, two-step sign-in and other settings were not looked at.
- **Legal completeness** of the privacy notice. That needs someone qualified.

## About the checklist

The checklist is clear and was followed where it applies to a review without a commit. Four points are wrong or missing:

1. **Step 3 compares only the start and the end.** A secret added in one commit and removed in the next does not show, but is still pushed. Use `git log -p origin/claude/sweet-bell-yaddwa..HEAD`, which also shows the commit messages. Step 2 has the same gap: also run `git log --name-only --format= origin/claude/sweet-bell-yaddwa..HEAD`.
2. **Step 3 hides whole lines.** `grep -v "customerservice@mitinusa.com"` drops the full line, also when a second address or a `/tmp/` path stands on it. Print only the matches with `grep -o`, then leave out that one address.
3. **Step 4 gives no search words.** It says "read for keys, tokens and passwords". Add a command with the common forms of keys.
4. **"Weak packages: not set up" can be closed.** `npm audit` is free, needs no account and only reads. Add it, with the note never to run `npm audit fix --force`.
