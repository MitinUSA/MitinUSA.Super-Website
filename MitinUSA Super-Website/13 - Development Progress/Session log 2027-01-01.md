---
type: session-log
status: current
updated: 2027-01-01
---

# Session log 2027-01-01

Continues [[Session log 2026-12-31]]. Exact times and the exact order were not recorded. The owner sent one message during this day's work: "Build remaining pages" (D-022), in answer to the question whether preview 2 looks right and whether the remaining pages may be built as planned.

## The site was rebuilt in the approved look

The real website (Home, Products, the 24 High Up series pages, the shell around them) was rebuilt in "Full Color", Bright. Its facts, its wording, its truth rules and its weight limits stayed as they were; only the look changed. The rebuild followed the plan of four tasks (`docs/superpowers/plans/2026-12-31-mitin-site-full-color.md`). Each task was built by one builder with its tests written first, then checked by a separate reviewer, then fixed and checked again where the reviewer found something.

1. **Walls, buttons and the shell.** Ten wall colors, each with a lettering color, a light and a floor tone. Every series and every KitKat and ramen product got its wall. White instead of the pale paper color; black (Ink) for every main button; square corners; the top bar takes the wall's color; the footer is MITIN Green with the tagline set large. Review: approved at once.
2. **Home's first screen and the scroll scene.** The tagline as wall lettering across the top, one large can, six series to switch between with round color buttons, the facts as plain text on the wall. Review found that on small phones a long series name ran into the link beside it. Fixed and checked again.
3. **The series pages.** Series name as wall lettering, the can large, all designs side by side on the same wall, the carton on a contrasting wall, and two walls at the foot leading to the previous and the next series. Review found layout rules copied from Home and a group photo that could be cropped. The director found a third fault by looking at the screenshots: the can hid the tails of the letters g and y, so "Hangyodon" read as "Hanguodon". All three were fixed and checked again. The rule went into the written design: a product never hides the tail of a letter.
4. **The lists.** Every series and product in a list now stands large on its own wall with a floor band (at least 62% of the tile's height). On Home: the row of High Up series, one wall for KitKat Japan and one for Ramen, the showcase with its cans side by side and a wall color for each design, and the wholesale wall with the carton. Nothing fades or slides in while the page scrolls any more. Review found that phones with medium-sharp screens downloaded more than the limit on Products (about 1.64 MB of pictures against 1.5 MB), because the automatic check had measured only the sharpest screens. Fixed; both kinds are measured now. The director also had the showcase keep off the colors of the sections next to it, after Home showed three yellow areas close together.

## The whole rebuild was reviewed once more

A review of everything together, by the most capable reviewer, looked at the code and at the built pages (Home, Products and series pages at desktop, tablet and phone sizes, also with scripts off and with less motion). It found nothing broken and nothing unreadable, and no rule about true content bent. It asked for three things before the site is shown and built upon, and seven small ones. All ten were fixed in one round and checked again:

- With exactly two series pages, the foot of a series page showed the same series twice. It now shows one wall, "Next".
- The rule that neighbours never share a wall color is now checked in every place where walls stand side by side, in the preview and in the public site.
- A test now fails if gray text or a thin gray line ever stands on a colored wall.
- Smaller: the keyboard outline's color is tested on the footer; a test guards the way series pages cut a group photo into columns; leftovers of the old label box are gone; the phone's "Menu" button is 44 px wide.

Every decision the director took along the way, and every small finding that was set aside, is in [[Rebuild in Full Color - decisions and open items]].

## Tested, and the second private preview made

The full test run passed on the final code: 144 tests of the rules and tools, 10 on a trial build with a few confirmed products, and 1,093 in a browser. All nine weight measurements are under their limits. Details: [[Preview 2 results]].

The second private preview was then made from that build as a new private page, "MITIN site preview 2". Preview 1 and the mock-up stay as they are, for comparison. Like preview 1, it is a slimmer copy of the build (fewer sizes of each picture, 509 files), because the page viewer holds at most 512 files. Before it was made, the copy was opened in a stand-in for the page viewer: Home, Products and the Hangyodon page came up without an error. That stand-in cannot draw 3D, so the can showed as its still picture there. Only the owner can open the page. Nothing is on the web.

## The plan for the remaining pages was written

File: `docs/superpowers/plans/2027-01-01-mitin-site-remaining-pages.md`. It was written before the owner's approval; the sections further down tell how it was built.

Seven steps:

1. Count page weight the way a web host sends it (text files compressed), with the same limits, and use the room this frees for sharper pictures on phones.
2. Tidy the parts the new pages build on, and settle what the site shows when very little is confirmed.
3. Company statements become records with a status, like products, so the public site can never show one the owner has not confirmed. The menu gets its entries. A shared opening wall for Wholesale, About and Contact.
4. The three category pages: High Up sparkling water by character family, KitKat Japan, ramen by brand.
5. Sending an inquiry by email, and the Wholesale and Contact pages.
6. Brands, About, Privacy, and a page for addresses that do not exist.
7. What a web host and a search engine need: redirects from the old addresses, security headers, page titles and descriptions, a sitemap.

Twelve decisions in it are the director's and wait for the owner's word:

1. Page weight is counted as a host sends it. The limits keep their numbers.
2. The tabs on Products (All, High Up, KitKat Japan, Ramen) become links to pages of their own.
3. "Start an inquiry" leads to the Wholesale page. The count beside "Inquiry list" still opens the list.
4. The form asks for name, business name and message, and not for an email address, as long as it sends through the visitor's own email app. That app supplies the address.
5. About and Privacy appear on the public site only when they hold a text the owner has confirmed. Eight draft texts are written, four for each, all waiting.
6. What stands on the opening walls: the carton on Wholesale, a can on About and on Contact.
7. Brands is a white page with one wall for each brand.
8. Every new page gets the same weight limits as the catalog.
9. The old address of the BTS Coffee page leads to the catalog for now.
10. Two security settings are left for later, because they depend on where the domain is managed.
11. The site's own web address is not written into the site until the owner has settled it. Until then there is no sitemap.
12. Search engines get product data for the High Up series only, because only they have pages of their own.

## Other things done

- **KitKat Caramel Pudding picture.** The prepared copy had a black border left over from a screenshot, which showed as a thin frame on Home. It was made again from the original without the border (938 x 936). The original file is untouched, and the earlier prepared copy is kept in `backups/picture-originals/`.
- **[[Design system]]** was rewritten for the approved look.
- **Saved to GitHub** after each reviewed task, on the branch `claude/sweet-bell-yaddwa`, each time after a scan for held material. Pictures and the held folders stay out, as before.

## The owner approved building the remaining pages

The owner was shown preview 2 together with the plan and asked: "Does preview 2 look right, and may I build the remaining pages as planned?" The answer was "Build remaining pages" (D-022). It approves the building. It says nothing about the look of preview 2 and nothing about the twelve decisions in the plan, so those stay open for the owner's word.

## The remaining pages were built

Seven steps, as planned. Each was built by one builder with its tests written first, then checked by a separate reviewer, then fixed and checked again where the reviewer found something. Before the first step, the director compared the seven steps with each other and settled six places where they did not fit together.

1. **Page weight as a host sends it, sharper phone pictures.** Review: approved. Two group photos of the Marvel series cannot reach the sharpness target and are excused by name.
2. **Tidying.** What Home shows when very little is confirmed, and the checks that guard it. One round of fixes.
3. **Texts with a status, the menu, the opening wall.** The builder found that a held text record was word for word the sentence Home shows. The director ruled that Home's sentence is design wording, shared by Home and About, and not a record.
4. **The three category pages.** Review: approved.
5. **Inquiry by email, Wholesale and Contact.** Review found that Contact told a visitor "Your list is too long" although Contact has no list. A second sentence was written, and the step was fixed and checked again.
6. **Brands, About, Privacy and the page for addresses that do not exist.** Review found that two brand walls in a row could share a color. Fixed and checked again.
7. **For a web host and a search engine.** The builder found that the smallest font was packed inside the style file, which the site's own security policy would refuse. Review: approved.

## The whole stage was reviewed once more

A review of everything together, by the most capable reviewer, found nothing broken and no way for unconfirmed content to reach the public site. It asked for three things and nine small ones:

- Home named the brands by another rule than the Brands page, the menu and About.
- The old site's addresses were redirected in one form only, and the test could not notice.
- The email form had not been tried where the owner sees it, nor with a real email app, and the instructions did not say so.

All were fixed in one round (fifteen items) and checked again by a second reviewer, who found every item done and nothing new broken. Since then, building the public site ends with the check for unconfirmed content and for links that lead nowhere. The builder of the fixes found one more small fault, which is parked and listed: [[Stage 2 - decisions and open items]].

## Tested, and the third private preview made

The full test run passed on the final code: 225 tests of the rules and tools, 24 on trial builds, 1,801 in a browser. Every page is under its weight limit. Details: [[Preview 3 results]].

The third private preview was made from that build as a new private page, "MITIN site preview 3" (502 files; the page viewer holds at most 512). Previews 1 and 2 stay as they are, for comparison. Before it was made, the director walked through the copy in a stand-in for the page viewer: 18 clicks over the new pages with no error, and both buttons of the inquiry form pressed with a typed message. "Copy the text" answered as it should. "Open in my email app" raised no error; whether an email app opens from inside the private page could not be seen there.

The first click after opening Home seemed slow in that stand-in. Measured: the site's own page changes take 0.04 to 0.1 second; the delay came from the test browser drawing the 3D can without a graphics card. How it feels on a real device is not known.

The build records of this stage (briefs, reports, test logs, the ledger of rulings) are kept in `backups/build-records/2027-01-01-mitin-site-remaining-pages/`, which is not on GitHub.

## Project skills and standing instructions written

The brief asks for 15 project skills. Twelve are written, under `.claude/skills/`, each a short checklist for one kind of recurring work: checking product facts, brand wording, page design, the design system, the 3D can, looking for unwanted changes, window sizes, accessibility, page weight, search basics, security before every push, and the last check before the owner sees anything. Three wait until their work has been done in the project (motion review, and the two for Blender). Names, reasons and test results: [[Custom MITIN skills plan]].

How they were made: first six fresh agents were given realistic tasks without any skill, to see what a newcomer really gets wrong here. They got most things right from the existing instructions, so the skills were kept short and carry only what was missed. A separate checker then compared every path, command and number with the repository, and nine loose statements were corrected. Last, two fresh agents were given hard cases with the skills in place, and both held the line.

Also new: `CLAUDE.md` at the top of the repository, the owner's fixed rules for every future session. The folders held back from GitHub are now named in the shared `.gitignore`; until today they were protected on this one machine only. The front page of the repository (`README.md`) said "no site has been built"; it now says where the project stands.

The director's calls here are D-023 in the decision log: the `mitin-` prefix on every skill name (Q-A12 is still the owner's to confirm), and three skills waiting.

One thing is not known: whether a new session lists the skills by itself. The session that wrote them does not.

## Three small faults fixed after preview 3

The review of stage 2 had left two faults that no build shows today, and one untrue sentence in the setup instructions. They were fixed while the owner looks at preview 3 (D-024):

1. In the preview, a confirmed product whose picture is still on hold now carries the "to confirm" tag. One rule decides it for every place that shows the tag.
2. The category title on Home that would have been 41.8 px high is now 45.8 px. Nothing about its look changed: screenshots before and after are the same, pixel for pixel.
3. The setup instructions now say correctly how the public build ends.

The full test run passed: 225 tests of the rules and tools, 25 on trial builds, 1,807 in a browser, every page under its weight limit. A separate reviewer compared the work with what was asked and found nothing important. Preview 3 was made before these fixes. With today's records the pages look the same, so no new preview was made.

What the builder and the reviewer pointed out is written down in [[Stage 2 - decisions and open items]], decisions 30 to 33: above all that four places in the preview still show a picture without a tag.

## Other things done after preview 3

- [[Design system]] now describes the parts that stage 2 added: the opening wall, the brand walls, the inquiry form, the catalog's two views, the "to confirm" tag and the Not found page. Six of its values were checked against the style files.
- [[Deliverables status]] is new: where each of the brief's 22 deliverables stands.
- A confirmation sheet for the owner lists every series, product, brand and draft statement that waits, as the site has it on record, with the three questions to answer for each. It is kept with the questions, off GitHub.
- The owner's backup was checked against the site: one picture had changed since the last picture backup. A new backup file holds exactly the pictures the site needs, and restoring from it was tried: all 114 pictures came back identical.

## The first confirmation was rehearsed

The reviewer of the three fixes pointed out that other tests would fail, wrongly, on the day the owner confirms the first product: they took for granted that everything is on hold. So the tests were changed to work out what they expect from the records, and the day was rehearsed three times with records set to "confirmed" on the building machine. The records were put back exactly each time, and nothing was saved in that state. Full account: [[Rehearsal of the first confirmation]].

What it showed:

- With everything confirmed the public site has 35 pages, and every page that has a weight limit fits it. The closest is Products on a phone, at 88% of its limit.
- Four series pages jump while they load in a wide window. Preview 3 has this jump too.
- Six series could not be confirmed alone, because the last check of the public build mistook a family heading for the name of a series on hold.

The full test run on the real records passed after the change: 227 tests of the rules and tools, 26 on trial builds, 1,808 in a browser. A separate reviewer found nothing important.

## The two faults from the rehearsal were repaired

Both are described, with their causes and numbers, at the foot of [[Rehearsal of the first confirmation]].

- The jump: a series name broke into two lines until its font had arrived. A new test opens all 24 series pages in all six window sizes; it caught ten cases where four were known. The first repair was refused after review, because it would have cost letters for visitors who widen letter spacing. The repair that stayed draws the name in the computer's own Arial at 89% until the lettering font is there. The loaded pages are identical, pixel for pixel.
- The false alarm: the last check of the public build now knows a family's heading from a product, and reads a name in two lines as one. Each of the 24 series was confirmed alone in a trial, and each held back alone: 48 builds, all passed. The review found two holes in the first version of this change; both were closed, with tests.
- Found on the way and not repaired: four series names lose letters when a visitor widens letter spacing. It is older than this work and goes to the accessibility pass.

The full test run passed: 257 tests of the rules and tools, 27 on trial builds, 1,958 in a browser. It now takes about 25 minutes.

## Preview 3 updated, two reviews written, the list for the first refinement pass

- The private page "MITIN site preview 3" was updated under its same link with the repaired loading: 38 of its 502 files changed. Before the update the page was compared with the local copy, file by file: nobody else had changed it.
- The security review and the search engine review that the brief asks for were written by two reviewers who only read, each following the project's own checklist: [[Security review 2027-01-01]] and [[SEO review 2027-01-01]]. Nine of their statements were checked again by the director against the files; all held.
- The security review found no secret, no private address and no held file in the 319 files or the 99 saved versions. Two of its findings were repaired the same day: the shared ignore list now refuses every picture, archive and key file wherever it is saved, and the checklist before a save to GitHub was corrected.
- Everything else the reviews found is in [[Refinement pass 1 - list]], split into what can be repaired without the owner and what waits for the owner.
- In work: the repair of text lost with widened letter spacing (accessibility).

## Widened letter spacing: measured, repaired, reviewed, repaired again

- Measuring every page with the wider letter, word and line spacing some visitors set showed text lost on nearly every page, not only in four series names. Two rules repair it: what stands below large letters makes way, and a word too wide for its place breaks. Without the spacing no page looks different; this was proved by comparing pictures and the place of every word with the version before. See [[Text spacing - results]].
- The independent review found one fault the repair had caused: on a small phone Home changed from stills to scene while its fonts loaded. It also found text still lost at window sizes between the six tested ones. Both went back to the builder in one round, with the review's seven small points.
- The full test run of that round failed once: the public Home page jumped when its fonts came late, also caused by the repair. Repaired, with a test over every public page. The last full run passed: 259 unit tests, 27 trial-build tests, 2,266 browser tests, none failed.
- The session's worker was restarted during the second review. Nothing was lost: the commits were on disk and were saved to GitHub straight after, once the checks before a save had printed nothing.
- The second review approved the fixes: no serious finding, four small ones and one thing outside the round. These five are in the first refinement pass.
- Fresh backups went to the owner: the notes kept off GitHub with all build records, the pictures the site needs, and the confirmation sheet.
- The first refinement pass began: sixteen repairs from the security review, the search engine review and the review above, as one batch with a test for each.

