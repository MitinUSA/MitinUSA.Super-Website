---
type: session-log
status: current
updated: 2026-12-31
---

# Session log 2026-12-31

Continues [[Session log 2026-12-30]]. Exact times and the exact order were not recorded.

1. **Live site read first-hand.** www.mitinusa.com was opened directly in a browser. Nothing was typed, sent or signed up for. Screenshots were saved beside the findings: [[Live site first-hand check]]. Faire could not be opened; it refused both attempts.
2. **Original image files collected from the live site.** 80 images were found, 56 saved and 24 skipped. They are kept in `design/source-originals/`, with a list of every image. Summary:
   - Only three High Up series have sharper source photos: Line Friends, Transformers Autobots and Transformers Ukiyoe.
   - The logo exists 2.1 times larger than before: 607 x 1243 px, a JPEG on white. There is still no vector file.
   - KitKat pictures are only about 1.2 times larger. Ramen pictures are no better. The live site has no carton pictures.
3. **Sharper can pictures swapped in for three series** (D-007). The 12 can pictures of those series were re-cut at double size and now replace the old ones in the concept image set. Delivery copies are compressed WebP (a small web picture format). Lossless masters are kept in `design/source-originals/cans-2x/`. The replaced small files are kept in `design/source-originals/cans-1x-replaced/`.
4. **Six damaged can designs recovered** intact at normal size: Bunni Konbiny designs 1, 3 and 4; Snoopy Tokyo Times designs 2 and 3; Transformers design 3. They sit in `design/source-originals/cans-recovered/`.
5. **Three design concepts built** as one-page prototypes: A "Spotlight" (dark stage, one lit can, very large headline behind the can), B "Daylight Gallery" (calm painted rooms, can on a plinth, the room color changes with the series), C "Pop Supply" (bright color fields, sticker labels, big condensed lettering). Each has its own notes file. Summary: [[Round 1 concepts]].
6. **Concepts reviewed and checked.** Each was checked at desktop and phone sizes, with no sideways scrolling and no page errors. The mock forms send nothing and say so. All headlines are drafts for the owner's approval.
7. **Concepts created as private pages** (D-008). Each opens correctly as a private page that only the owner can open. Nothing is shared with anyone and nothing is deployed to the web. The links are in [[Round 1 concept links]].
8. **Two layout problems fixed after the review** (D-009). Both showed in short laptop windows. In B the can went under the top bar. In C the series name touched the headline.
9. **Vault brought up to date.** The first-hand findings were folded into [[Company Facts]], [[Catalog Overview]], [[Products on hold]], [[Asset Overview]], [[Logo]], [[Permissions and red flags]], [[3D candidates (proposal)]] and [[Reference material request]]. Where a first-hand finding contradicted an older statement, the statement was corrected and the old wording kept visible. [[Decision log]], [[Open questions for the owner]], [[Agent roster]] and [[Dashboard]] were updated.

## Owner's answers, later the same day

| Asked | Answer | Recorded as |
|---|---|---|
| Which concept to take forward | B, Daylight Gallery | D-010 |
| Approve the 3D product list | Yes | D-011 |
| Name on the site | "MITIN" | D-012 |
| Public or private repository | Left to the director: stays public, held material stays out | D-013 |
| Tagline | "MEETING HAPPINESS!" | D-014 |
| How to send inquiries | To customerservice@mitinusa.com; email app at launch, a direct form later; add a section for emailing that address | D-015 |
| Next.js or Astro | Test both, then choose | D-016 |
| How stores order High Up | "Check the Faire website". Faire refused again; the director's call stands until it can be checked | D-017 |
| Approve the written design | "Looks good, can you start working on it?" | D-018 |

After these answers the director wrote the design of the whole site in direction B: `docs/superpowers/specs/2026-12-31-mitin-site-design.md`. A fresh reviewer read it as a builder and raised seven questions. Three went to the owner (rows above); the rest were settled in the document as the director's calls and are listed in its section 7. A backup of the project (four files) was sent to the owner in the chat, because saving to GitHub is still refused.

## Still open

| Item | State |
|---|---|
| Owner's choice of concept | Waiting: one concept, a combination, or changes (Q-B1) |
| Draft headlines | Waiting for the owner's approval (Q-B5) |
| First-hand look at Apple's product pages | Done later the same day: [[Apple first-hand teardown]]. [[Motion language (draft)]] now lists the changes it suggests |
| Saving to GitHub | Still blocked. The connection lacks permission to write to the repository. The owner has been given the two links to fix it (Q-A13) |
| Frontend Design and Impeccable plugins | Still not enabled on the account. This concept round was art-directed without them (Q-A2, D-005) |
| Laptop | Not connected. Blender and the Obsidian app themselves have not been used yet. The vault is plain Markdown that Obsidian can open (Q-A1) |
| Six recovered can designs | Not yet added to the concept image set |
| Back, side and flat label artwork | Still missing for every product: [[Reference material request]] |
| Faire | Could not be opened, so its facts are still second-hand (Q-A14) |

## State at the end of this entry

| Item | State |
|---|---|
| Concept round | Ready for the owner's review |
| Deployed or shared | Nothing. The concepts are private pages only the owner can open |
| Reference sites viewed in a browser | mitinusa.com: done. apple.com: done (six pages) |
| Website code | None, apart from the three concept prototypes |
| Installed, accounts created, money spent | No change recorded since [[Session log 2026-12-30]] |

## Next steps

1. The owner looks at the three concepts and answers Q-B1 and Q-B5: [[Open questions for the owner]].
2. The owner fixes the GitHub connection (Q-A13), enables the two plugins (Q-A2) and connects the laptop (Q-A1).
3. Done: the first-hand look at Apple's product pages. Next, try its suggested timing changes in the chosen concept.
4. Run a second design pass with the two plugins, once they are enabled (D-005).

## Later the same day: tool chosen, build plan written, building started

| Item | What happened |
|---|---|
| Tool test | Both tiny test sites were built and checked in the private page viewer. Astro 7.5.5 was chosen (D-019): its preview opens in the viewer as built, its pages are lighter, and it makes modern picture formats itself. The Next.js build only opened after renaming its files by hand, which is not a supported setup. Details: [[Stack decision (proposal)]] |
| Build plan | Written and saved: `docs/superpowers/plans/2026-12-31-mitin-site-foundation-and-first-pages.md`. Ten tasks, from project setup to the first private preview. It is the first of four plans; the others cover the remaining pages, the motion and testing passes, and the project skills and instructions |
| How the build runs | One agent builds each task, a second agent reviews it against the plan before the next task starts, and the whole stage gets one more review at the end. The director checks the result in the private page viewer before the owner sees it |
| Building | Task 1 (project setup, preview build, test harness) started |
| Clickable mock-up | Still being finished by its agent |

### Not done or not verified

| Item | State |
|---|---|
| Saving to GitHub | Still blocked (Q-A13). All work is in local commits and in the backup files sent to the owner earlier today |
| Product list | Nothing confirmed yet. Every product record starts as "to confirm", so the public build shows no products until the owner confirms them (Q-C1) |
| Known package warnings | The Astro packages report 2 high and 3 moderate warnings, all in tools used only while building, not in the finished site. The only offered fix is an older Astro version, so nothing was changed. To be looked at again in the security review |

### Build progress (same day)

| Item | State |
|---|---|
| Task 1, project setup | Done and reviewed. One review finding fixed (preview links with a query were cut short). The build commands were also changed so they run on Windows; this was not run on a Windows machine |
| Task 2, product records | Built: 24 High Up series, 10 KitKat and 8 ramen records, all marked "to confirm". Under review |
| Clickable mock-up | Finished, reviewed by the director and created as a private page: [[Round 1 concept links]] |

### Build progress, continued (same day)

| Item | State |
|---|---|
| Task 2, product records | Reviewed and approved. Three small hardening points noted for later |
| Task 3, colors and type | Done and reviewed. All 24 series have a wall color and a lettering color taken from their cans. Each pair passed the contrast check, and the director looked at every room next to its cans on the style guide page |
| Task 4, top bar, menu, footer | Being built |
| Saving to GitHub | Works. The owner fixed the connection; 17 commits are on the branch `claude/sweet-bell-yaddwa`. Pictures and held folders stay out of the public repository |
| New questions for the owner | Q-C16 (Hangyodon and Yellow Sally flavor name), Q-C17 (four KitKat pictures that are advertisements for several products), Q-C18 (how pack sizes should read) |

### Still not verified

| Item | State |
|---|---|
| Windows | The build commands were written to run on Windows but have not been run on a Windows machine |
| Browsers and devices | Only Chromium on this cloud machine. No Safari, no Firefox, no real phone, no screen reader |
| Marvel 5GS lineup picture | One can in it has see-through areas. It needs a better picture before it is shown large |

### Build progress, tasks 4 to 6 (same day)

| Item | State |
|---|---|
| Task 4, top bar, phone menu, footer | Done and reviewed. The wall color repaints smoothly between pages. Keyboard focus was walked through every control at three window sizes: nothing lands hidden under the top bar |
| Task 5, inquiry list | Done and reviewed. A buyer can collect series and products in a drawer; the list survives a reload and a browser that refuses to save. The public build was checked by hand: it holds no product picture and no "to confirm" text |
| Task 6, 3D can on its stand | Done and reviewed after one fix round. The 3D can loads only where a can is shown and only on browsers that can draw it; otherwise the still picture stays |
| Task 7, series pages | Being built |
| Saving to GitHub | Done after each reviewed task |

### Found while checking the work

| Finding | What was done |
|---|---|
| In two series the numbers on the can pictures did not follow the order in the lineup photo. Sanrio Friends would have shown My Melody twice and never Little Twin Stars. Hangyodon's thumbnails were in a different order from its photo | Every series was compared by eye, cut-outs against lineup photo. A design number now means the position in the lineup photo, left to right. The two records were corrected and the import tool keeps the correction |
| The Marvel 5GS lineup photo has see-through areas inside two cans, so they take on the wall color | Its page will show the photo mounted on an off-white panel, where it looks right. No picture was repainted. A better original photo from the owner would fix it properly |
| The top bar, footer and logo need the logo file, and the pictures are kept off GitHub on purpose | A copy of the project taken from GitHub cannot build until the pictures are restored from the backup. The setup instructions will say so |

### Build progress, task 7 (same day)

| Item | State |
|---|---|
| Task 7, High Up series pages | Done and reviewed after one fix round. 24 rooms in the private preview: 21 with the can on its stand, 3 with the lineup photo mounted as a print. The public build has none, because no product is confirmed yet |
| Task 8, Products page | Being built |

### Checked by measuring, not by eye alone

| Check | Result |
|---|---|
| All 24 rooms at 16 window sizes, from a 360 px phone to a 1920 px desktop | The series name always stays inside the room, the can is never cut off or hidden under the top bar, and no page scrolls sideways |
| The fact label beside the can | A reviewer worked out that it would be squeezed in low windows about 960 to 1100 px wide. Rendering confirmed it: words broke on up to 23 of 24 pages and the label covered the "Turn right" button on up to 14. Fixed; the label is now never narrower than 236 px and covers no button |

### Draft wording added on the series pages, for the owner to approve

- "All four designs" (the number comes from the record)
- "Put <series name> on your shelves."
- "Previous" and "Next"

### Known and left for the refinement passes

- The two Marvel lineup photos are only about 600 px wide, so they look soft on sharp screens. Better originals from the owner would fix this.
- On a tall, narrow window (for example a large tablet held upright) a lineup-only page has a lot of bare wall between the name and the photo.

### Build progress, task 8 (same day)

| Item | State |
|---|---|
| Task 8, Products page | Done and reviewed, no fix round needed. One list of 24 series and 18 products in the private preview, with a filter (All, High Up, KitKat Japan, Ramen) and two views: picture cards and a dense buyer table. Every card and row can be added to the inquiry list |
| Task 9, Home page | Being built |

### Checked

| Check | Result |
|---|---|
| Page weight of Products | 0.80 MB on desktop (limit 2.5 MB) and 1.44 MB on a sharp-screen phone (limit 1.5 MB). The phone figure is close to its limit; a later pass should make room |
| Public build of Products | Shows only a heading, one neutral sentence and "Write to us". No held product, no product picture, no draft tag. Viewed on desktop and phone |
| 3D stage tests after this task's shared style changes | 96 of 96 pass |

### Draft wording added on Products, for the owner to approve

- "The catalog"
- "High Up sparkling water, KitKat Japan and ramen. Collect what interests you, then send one inquiry."
- When nothing is confirmed yet: "The catalog is being prepared. Write to us to ask about the current range."
- "Explore" and "Buyer list"

### Noticed, for the owner

- 19 of the 24 High Up series have no size on record, so their cards show only a flavor. The current product list (question Q-C1) would fill this in.
- The OTOKI ramen packs look smaller than the others because their photos have wider empty edges.

### Build progress, task 9 (same day)

| Item | State |
|---|---|
| Task 9, Home page | Built. Being corrected after review (see below) |

What Home has now, top to bottom, in the private preview:

1. **Hero room.** "MEETING HAPPINESS!", one sentence, two actions, the 3D can on its plinth, and a switcher over six series. Choosing a series repaints the room and swaps the can, the small pictures, the fact card and the wall lettering together.
2. **The exhibit.** The one scene on the site that holds the room still while the page scrolls. The series name rises as wall lettering and up to three fact cards arrive in turn (flavor; size and case; number of designs). A "Skip the exhibit" link jumps past it. With reduced motion or scripts off it becomes a stack of stills with the same facts.
3. **The collection.** A row of High Up series, then KitKat Japan and ramen.
4. **Showcase.** One series with its four cans side by side. Choosing a can recolors the wall.
5. **Brands**, then the **wholesale invitation** with the carton picture and the Faire link.

The public build of Home shows only the tagline, the sentence, the two actions and the wholesale invitation, because nothing is confirmed yet.

### Checked

| Check | Result |
|---|---|
| Automated tests after this task | 637 pass on six window sizes |
| Page weight of Home | 0.69 MB on desktop (limit 8 MB), 0.95 MB on a phone (limit 4 MB). Before scrolling: 0.52 MB and 0.68 MB (limits 2.0 and 1.2 MB) |
| The scroll scene, frame by frame, at the six test sizes | Fine. No fact card covers the lettering or the can |
| The same at 21 more window sizes (director's own measurement) | **Not fine on short phone windows and on low windows about 960 to 1024 px wide.** A phone's browser bars leave a window of about 390 by 664, shorter than the test sizes. There the fact cards land on the series switcher and, on the smallest phones, the two actions are cut off. Sent back to be fixed |
| Independent code review | Two faults: a rule written in seven places instead of one, and the showcase wall color looked up under the wrong can for some series. Sent back to be fixed |

### Draft wording added on Home, for the owner to approve

- Page title: "MITIN: imported snacks and drinks for stores"
- "MITIN imports snacks and drinks and supplies stores across the United States and Canada."
- "Start an inquiry", "Browse the range", "See this series", "Skip the exhibit"
- "The collection", "All High Up series", "Brands"
- "Bring the collection to your shelves.", "MITIN on Faire"
- In the exhibit: "Flavor", "Four designs", "in the Kuromi Goth series."

### Noticed, for the owner

- No record holds a country of origin, so the exhibit does not say one. The mock-up's "Product of Taiwan" is left out until confirmed.
- The showcase wall takes a light tint of each can's own edge color. The first Transformers Autobots can gives a gray wall.
- Badtz-Maru has only one cut-out picture, so its tile shows a single can.

### Build progress, task 9 closed (same day)

| Item | State |
|---|---|
| Task 9, Home page | Done and reviewed, after two rounds of corrections |
| Task 10, quality gates, screenshots, README and results notes | Being built |

What the two rounds corrected on Home:

- **Short phone screens.** The scroll scene now fits a phone window of about 390 by 664 (a phone with its browser bars showing). Windows too small for it (for example 360 by 640, or 320 wide) get the stacked stills instead, and there the page simply scrolls.
- **"Skip the exhibit"** is visible from the first screen on phones.
- **Narrow desktop windows** (about 960 to 1024 wide and 600 high): the plinth no longer covers "Browse the range".
- **One rule in one place.** "This series has a page" and its address were written in seven places; now one.
- **Showcase wall color** is looked up under the right can for every series.
- **Text size.** The hero sentence stays at 16 px on the narrowest phones (a first correction had shrunk it to 15 px).

### Checked

| Check | Result |
|---|---|
| Director's measurement after the corrections, 34 window sizes, six series, 9 scroll positions each | Nothing covers anything. Text sizes: sentence 16 px on phones and 18 px on wide windows, fact card 15 px, exhibit facts 16 px |
| Automated tests | 661 pass. One older test of the inquiry drawer fails now and then (it mistakes a button's color fade for movement); task 10 corrects that test |

### Still to verify (cannot be done on this machine)

Safari, Firefox, real phones, a computer with a graphics card, screen readers.

### Build progress, task 10 closed (same day)

| Item | State |
|---|---|
| Task 10, quality gates, screenshots, README and results notes | Done and reviewed, after three rounds of wording corrections |
| Review of the whole build | Started |
| First private preview for the owner | Next |

What task 10 added:

- **A check on the public build.** It fails if anything on hold (a series, product, brand or picture) is found in the build that would go on the web. See [[Preview 1 results]] for exactly what it looks for.
- **A trial build with a few products marked confirmed**, to prove that a product appears once it is confirmed and only then. It uses a copy of the records; the real records all stay on hold.
- **Tests across every kind of page in six window sizes**, an automatic accessibility scan, and tests with scripts switched off.
- **A README** for whoever works on the site next, and two plain-language notes: [[Design system]] and [[Preview 1 results]].

Faults that the new checks found, all fixed:

- Home's first screen on a phone loaded about 90,000 bytes more than its limit. The earlier measurement had stopped before the 3D can loaded.
- On phones the tagline on the public Home ran 6 px past the margin, and with "less motion" set the name Hangyodon ran up to 11 px past it.

The three review rounds changed no code. They made the README and the results note say exactly what was checked and no more.

### Checked by the director

| Check | Result |
|---|---|
| Page weights, measured again | Same figures as reported, all within their limits. Home's first screen on a phone has about 15,000 bytes left |
| Pictures on a phone with a very dense screen (3 dots to a pixel), rendered and viewed | Pictures in the rows are twice the shown size, the can in the hero 2.3 times. Slightly soft only when magnified |
| Final screenshots viewed | Home (nine sizes of the top, the whole page in three), the three kinds of series page, Products in both views, the inquiry list, the phone menu, the public Home |

### Build progress, the whole build reviewed (same day)

| Item | State |
|---|---|
| Review of the whole build as one piece | Done. Verdict: sound, with one fault to fix before the owner sees it |
| One round of fixes | Done, four commits, then checked once by a second reviewer |
| First private preview for the owner | Ready |

What the review found, and what was done:

- **Home could show the wrong can.** If a visit began on a series page (or the style guide) and the visitor then went to Home by the logo, pressing another series on Home changed the wall, the name and the facts, but the can stayed on the first series. Fixed, with a new test that walks from every kind of page to every other kind.
- **A product's origin could not be shown** on the fact card, the cards or the buyer list. It can now, wherever a record holds one (none does today).
- **The preview now asks search engines to stay out**, and the checks require that.
- **The page weight limits are now part of the full test run.** Home's first screen on a phone has about 14,000 bytes left under its limit.
- **Text sizes got a written rule:** running text 16 px or larger, small print 15 px, nothing smaller in the public build. The buyer list's column heads and the count in the top bar went from 14 to 15 px.
- Smaller repairs: the inquiry list notices again when another tab changes or clears it; links from Home to "KitKat Japan" and "Ramen" also work with scripts switched off; four sentences in the notes were corrected.

The review also looked at every small finding that earlier reviews had set aside. Where each stands is in [[Build 1 decisions and open items]], together with every decision the director took during the build.

### Checked by the director

| Check | Result |
|---|---|
| The full test run, run again by the director after the fixes | Passed: 118 unit tests, 7 on the trial build, 830 in the browser, none failed; the six weight limits, the preview check (857 files) and the public check (39 files) all passed |
| The repaired path, with the real 3D can | Entered on a series page (wide and phone) and on the style guide, went to Home by the logo, chose Hangyodon: can, small pictures, wall and fact card all changed to Hangyodon. Screenshots viewed |
| The preview inside the real page viewer's test tool | Home, a series page, back to Home, another series; Products in both views; a series page from the buyer list. All opened without an error. That tool has no 3D, so the still pictures showed there |

### How the preview is packaged for the private page

The private page viewer holds at most 512 files a page. The preview build has 857, because it keeps each of its 113 pictures in several sizes (799 picture files). A first upload stopped at that limit, so the copy that goes to the viewer is slimmer:

- Where two sizes of one picture are close, the smaller file is left out and the pages name the next larger one instead. Nothing is shown less sharp. 451 picture files remain, 509 files in all.
- Each remaining picture gets a short name (`p001.webp` and so on).
- Nothing else differs from the preview build.

Checked: the copy passes the preview check (509 files). On seven pages in three window sizes, compared with the full preview: no picture missing, none with fewer pixels than its place needs, every picture within 1 px of its place, page heights the same. Pages load somewhat more picture data than the real build would (Home on a wide screen about 470 KB of pictures in place of 325 KB; Products on a phone 1.30 MB in place of 1.13 MB). The whole copy was then opened in the viewer's test tool and walked through: Home, Products, the buyer list, a series page, back to Home, another series.

The helper that makes the copy is in the repository: `tools/pack_preview_for_viewer.py`. It is not part of the site.

### Still to verify (cannot be done on this machine)

Safari and Firefox, real phones, a computer with a graphics card, screen readers, the commands on Windows, the email link inside the page viewer, the Faire link.

### The owner's feedback on preview 1, and round 3 of the design (same day)

The owner opened the first private preview and answered: "It looks a bit bland and less colorful. I liked how the Daylight style had a bright and colorful style to it. I also liked how the Spotlight style focused on the product. Are you able to use the colorful style of the Daylight and use the focus of the products like the Spotlight? Use the plugins, skills, and reference sites I mentioned earlier." Recorded as D-020.

What was done about it:

- The plan for the second build stage was paused. The remaining pages should be built on the look the owner likes.
- Fresh screenshots of preview 1 were compared with the round 1 Daylight and Spotlight first screens. Findings: the walls are dusty pastels (made pale so dark text would pass on them); most of each page sits on beige; in a tile the cans fill about a third of the height; the showcase wall is grey; in several series the wall has the same hue as the cans, so the cans do not stand out.
- The two design plugins the owner named were checked again. Frontend Design is in the account's plugin list but not switched on; Impeccable is not in the list. Both publish their guidance openly, so their texts were read and followed by hand. What was taken from them is listed in `design/concepts/round-3/BRIEF.md`, together with the entries of the reference library that apply (drink sites where each flavor recolors the page).
- Colors. The main hues of every series' cans were measured from the can pictures. Each series was then given one of ten vivid color families so that its cans stand out against the wall, and so that neighbours in a list never share a family. Each family has two strengths, Bright and Bold, and five roles (wall, text on the wall, big lettering, the light behind a product, the floor tone). Every pair was checked: text on a Bright wall is at least 7 to 1, on a Bold wall at least 4.5 to 1; big lettering at least 4.5 to 1 in Bright and 3 to 1 in Bold. The values are in `design/concepts/round-3/full-color/palette.css` and `palette.json`.
- First screen. Four arrangements of the tagline and the can were tried with the real fonts and can pictures. Giant letters behind the can hide two or three letters of "HAPPINESS!", so the chosen arrangement sets the tagline in one line across the top with the can large and central under it (two lines on a phone).
- The brief for round 3 was written, and the round 2 clickable mock-up was copied to `design/concepts/round-3/full-color/` as the starting point. The real site in `site/` is not touched in this round.

### Round 3 mock-up built and checked (same day)

- The implementer reworked the copy of the round 2 mock-up in `design/concepts/round-3/full-color/` to the brief: white ground, every wall from the checked color sheet, the new first screen, larger products in every tile, vivid showcase and wholesale walls, the footer on MITIN Green, and a preview-only switch between Bright and Bold. Its own notes, with the measurements and the choices it made, are in `NOTES.md` in that folder.
- The director looked at its screenshots in both strengths at 1440x900 and 390x844 (first screen for four series, the scroll scene, a series page, Products, Wholesale, About, Contact, the inquiry list, the phone menu) and found the look finished and consistent.
- Two things the director changed afterwards: the page description and the script that keeps typed form fields, both needed by the private page viewer, were put back; and small marks under the tagline, the tops of the hidden series name showing through at some window sizes, were removed by moving the hidden name further down. Checked again at 1200x610, 1440x900, 1024x700 and 390x844: no marks, no errors, the scroll scene still shows the name.
- The mock-up was packed (124 files, 10.1 MB) and checked in the private page viewer in both strengths, then created as a private page for the owner. Link: [[Round 1 concept links]].

Known weak spots, told to the owner or kept for the real build:

- In windows between 960 and 1130 px wide the can is 47 to 56% of the screen's height, under the brief's 56%; on a 320x568 phone it is 37%.
- The KitKat pictures are advertising squares with their own backgrounds, so those tiles look busier than the can tiles. Clean cut-outs of the packs would fix this.
- The can pictures are about 690 px high and look a little soft at the new size on sharp screens. Larger originals would fix this.
- The mock-up still shows wording that the real site leaves out until it is confirmed (the countries MITIN imports from, "Product of Taiwan"). It carries the same "drafts" line as round 2.

### The owner approved the revised look (same day)

Asked whether the first screen is right, with the product this large and the tagline above it, and which color strength to use, the owner answered: "1. Yes  2. Bright". Recorded as D-021.

What follows from it:

- The written design was brought in line with the mock-up: the idea (one vivid wall, one large product, no plinth, no placard box), the colors (White, Ink for every action, ten walls with four roles each and their contrast rules), type (weight 800 for the tagline and the wall lettering, square corners), motion (nothing fades in on scroll; the room change is the one motion moment), Home, the series page, the top bar and the phone layout.
- The contrasts were measured again for the rules as written: Ink on every wall at least 9.48:1, Ink on every floor tone at least 7.26:1, lettering on its wall at least 4.56:1, white on the footer's green 8.79:1.
- Every KitKat and ramen record of the real site was given a wall, so that neighbours in a list never share one. The five carton pictures there are were looked at on the wall each would get; all five stand out.
- The build plan was written: four tasks, each with its tests first. The real site keeps its facts, its wording, its truth rules and its weight limits; only the look changes.

### Still to verify (cannot be done on this machine)

For the round 3 mock-up: Safari and Firefox, real phones, a computer with a graphics card, a screen reader, the turning 3D can inside the page viewer.
