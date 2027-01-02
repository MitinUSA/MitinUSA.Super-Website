---
type: result
status: tested
updated: 2027-01-02
---

# Preview 3 results

What was checked on the third preview of the website, what was found, and what is still open. Preview 3 is [[Preview 2 results|preview 2]] with the remaining pages added: the three category pages, Wholesale, Contact, Brands, About, Privacy and a page for addresses that do not exist. The owner approved building them on 2027-01-01 (D-022). Nothing is on the web.

## Result

All tests pass on the final code: 225 tests of the rules and tools, 24 on trial builds with a few confirmed products, and 1,801 in a browser. Another 1,007 browser tests are written for some window sizes only and are left out in the others, as intended. Every page is under its weight limit. No link inside the public build or the trial builds leads nowhere.

The whole run takes about 21 minutes. It ran at the end of the build steps and again after the last fixes.

## What was tested

Everything that was tested on previews 1 and 2 was tested again, in the same six window sizes (1440 x 900, 1366 x 620, 1024 x 768, 768 x 1024, 390 x 844, 360 x 740), now on every kind of page: no error, nothing loaded from another website, nothing wider than the window, every link and button at least 44 px, going from page to page, the automatic accessibility scan, the keyboard, less motion, scripts switched off. See [[Preview 1 results]] and [[Preview 2 results]] for what each of these covers.

New with this stage:

- **The category pages.** Sparkling water is grouped by character family, ramen by brand. The tabs on Products are links to these pages, and the choice between "Explore" and "Buyer list" is kept while the site is open.
- **Sending an inquiry.** The text that the email link carries is checked word for word: the subject, the name, the business, the message and the list. With all 42 products on the list the link would be 2,291 characters long, more than some email apps take. The site then copies the text and says so, instead of opening a half-filled email. The same is tested for a very long message without a list. With scripts switched off, a sentence with the address stands in place of the form: "To send your inquiry, write to customerservice@mitinusa.com and name the series and products that interest you."
- **Nothing unconfirmed on the public site.** Company statements are now records with a status, like products. The public build is checked for the text of every statement, product, brand and picture that is on hold, and building it now stops with an error if it finds one or finds a link that leads nowhere. The reviewer of the whole stage looked for a way around this and found none.
- **Very little confirmed.** Two trial builds with only a few confirmed records are built and tested, so the site is known to hold together on the day the first products are confirmed: the menu shows only pages that exist, Home has no empty section, and the Brands page appears only with two brands or more.
- **Brands.** Two brand walls in a row never have the same color, and a pack never covers the brand's name. The second was measured in 18 window sizes.
- **For a web host.** Each of the old site's six addresses is tried with and without a closing slash on a stand-in host that follows the redirect file to the letter. The security policy names the one small script that stands inside each page by its fingerprint; the reviewer worked the fingerprints out independently for all three builds, and they match.
- **Page weight as a host sends it.** Text files are now counted compressed, as every web host sends them. The limits kept their numbers.
- **Sharper pictures on phones.** In lists, a phone now gets at least 1.5 picture dots for each dot it draws, measured in a 390 px window. The two group photos of the Marvel series are excused, because the files are only about 600 px wide.
- **By eye.** The director looked at pictures of Wholesale and its form, Contact, Brands, About, Privacy and the three category pages, at desktop size only. Phone size was checked by the tests, not by eye.

## How much a page loads

Counted in bytes as a web host sends them, with text files compressed.

| Page | Desktop | Limit | Phone, 2 dots | Phone, 3 dots | Limit |
|---|---|---|---|---|---|
| Products | 1,004,882 | 2,500,000 | 1,412,510 | 1,414,969 | 1,500,000 |
| High Up sparkling water | 805,814 | 2,500,000 | 1,181,270 | 1,183,729 | 1,500,000 |
| KitKat Japan | 252,463 | 2,500,000 | 272,973 | 275,432 | 1,500,000 |
| Ramen | 245,442 | 2,500,000 | 261,592 | 264,051 | 1,500,000 |
| Brands | 366,553 | 2,500,000 | 538,969 | 541,428 | 1,500,000 |
| About | 169,696 | 2,500,000 | 186,970 | 189,429 | 1,500,000 |
| Wholesale | 225,762 | 2,500,000 | 193,641 | 230,465 | 1,500,000 |
| Contact | 165,310 | 2,500,000 | 177,218 | 179,677 | 1,500,000 |
| Privacy | 149,683 | 2,500,000 | 151,927 | 154,386 | 1,500,000 |
| Home, first screen | 689,365 | 2,000,000 | 694,054 | 694,948 | 1,200,000 |
| Home, whole page | 897,078 | 8,000,000 | 924,796 | 1,069,745 | 4,000,000 |

Home's first screen, which was about 7,000 bytes under its phone limit in preview 2, now has about 500,000 bytes to spare. The closest figure is Products on a phone, about 85,000 bytes under its limit. That room was spent on purpose, on sharper pictures.

## Found and fixed during the build

- Home named the brands by another rule than the Brands page, the menu and About. With few products confirmed, Home could have named a brand that the Brands page did not show.
- The old site's addresses were redirected only in the form without a closing slash, and the test could not notice, because the stand-in host forgave the difference. Both forms are now written and really tested.
- On Contact, a very long message got the sentence "Your list is too long", although Contact has no list. It has its own sentence now.
- On the Brands page, two walls in a row could have had the same color.
- The smallest font file was packed inside the style file, which the site's own security policy would have refused on a real host. Fonts are always separate files now.
- Two sentences at the foot of the inquiry list were from before the Wholesale page existed, and one was no longer true.
- A product with a misspelt brand name would have passed every check and formed a group of its own. Every build now refuses it at the start.
- Building the public site could end with a folder that looked ready to upload although the check for unconfirmed content had not run. The check is now the build's last step.

## Not tested

- **A real email app.** The tests check the text that the email link carries. No test opens an email app, and none can.
- **The email buttons inside the private page.** In a stand-in for the page viewer, "Copy the text" answered "Copied. Paste it into an email to customerservice@mitinusa.com." and "Open in my email app" raised no error. Whether an email app opens from inside the private page could not be seen there, and the viewer's documentation says that such links fail for many people. On a real website they are ordinary email links. The owner is asked to press both buttons.
- **A real web host.** The redirect and header files follow the form that Cloudflare Pages and Netlify document. No host has read them yet.
- **Safari and Firefox.** The browser tests ran in Chromium only, the engine behind Chrome.
- **Real phones,** and how long pages take to load on one.
- **Screen readers.**
- **A computer with a graphics card.** The test computer has none. There, the first click after opening Home reached the page about a second late, because the browser was busy drawing the 3D can without a graphics card. The site's own page changes were measured at 0.04 to 0.1 second. How it feels on a real computer or phone is not known.
- **The setup steps on a Windows computer.**
- **Inside the private page itself:** the copy was walked through in the stand-in at one desktop size, 18 clicks over Wholesale, Contact, Brands, About, Privacy and the three category pages, with no error. The page for addresses that do not exist was not opened there. That stand-in cannot draw 3D, so the turning can was not seen there. Phone size was not tried there.

## Known limits

The limits listed for previews 1 and 2 still hold. Every decision the director took during this stage, and every small finding that was set aside, is in [[Stage 2 - decisions and open items]]. What a visitor is most likely to notice:

- **The public site would be almost empty today.** Every product, picture and company statement is still "to confirm". The preview shows them all with that tag. A public build made today has five pages: Home with its opening and its wholesale wall, Wholesale, Contact, the page for addresses that do not exist, and a Products page that says "The catalog is being prepared. Write to us to ask about the current range." Wholesale says "Collect what interests you in the catalog", so at least one category has to be confirmed before launch.
- **About and Privacy exist in the preview only,** until the owner confirms at least one text of each.
- **A visitor without an email app** gets nothing from "Open in my email app". "Copy the text" and the written address are there for that case.
- "Products" is not marked in the top bar while a category or series page is open.
- The two group photos of the Marvel series look soft, and the KitKat pictures are advertising squares, not clean pack pictures.

## Since preview 3 was handed over

The pages of preview 3 are unchanged for the owner, with one exception: on ten combinations of series page and window size the series name used to jump while the page loaded, and no longer does. The loaded pages are identical, pixel for pixel. The private page "MITIN site preview 3" was updated with this on 2027-01-01, under the same link: 38 of its 502 files changed.

The tests have grown since: 257 tests of the rules and tools, 27 on trial builds, 1,958 in a browser, and the whole run takes about 25 minutes. What was done and why: [[Rehearsal of the first confirmation]].

**Updated again on 2027-01-02,** under the same link, with two pieces of work: the repair for visitors who widen letter spacing ([[Text spacing - results]]) and the first refinement pass ([[Refinement pass 1 - results]]). What the owner can see of it:

- On a category page or a series page, "Products" is underlined in the top bar and in the phone menu.
- The draft privacy text has a changed paragraph about what the browser keeps.
- Nothing else looks different, unless a visitor widens letter, word and line spacing: then no text is lost any more.

44 of the 502 files were replaced and 8 old files taken away. Before the update the page was compared with the local copy, file by file: nobody else had changed it. After it, the page was compared with the packed copy, file by file: identical. The packed copy was opened at desktop and phone size and ten pages were looked at: no error, no sideways scrolling.

The tests at this point: 271 tests of the rules and tools, 29 on trial builds, 2,305 in a browser, none failed; the whole run takes about 27 minutes.

