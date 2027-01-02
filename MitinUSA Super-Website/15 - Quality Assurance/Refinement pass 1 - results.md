---
type: results
status: reviewed
updated: 2027-01-02
---

# Refinement pass 1: results

The brief asks for at least two rounds of refinement: review, list what should be better, repair, test again. This is what the first round repaired. The list it worked from is [[Refinement pass 1 - list]]. The findings came from [[Security review 2027-01-01]], [[SEO review 2027-01-01]] and the review of [[Text spacing - results]].

Sixteen repairs, each saved as a version of its own, each with a test that failed before the repair and passes after it. **One of them changes what a visitor sees.** None needed a decision from the owner. Nothing was confirmed: every record is still on hold.

## The one thing a visitor sees

On a category page or a series page, "Products" is now underlined in the top bar and in the phone menu, so a visitor knows which part of the site they are in. Before, nothing was marked on those pages.

## What was repaired

| # | Before | Now |
|---|---|---|
| 1 | An old address whose new page is not public yet was moved "for good" to the catalog | It is moved "for now", so browsers and search engines ask again once the real page exists |
| 2 | The trial build used for tests looked ready to upload | It tells search engines to stay out, holds a file named DO-NOT-UPLOAD, and the last check of a public build refuses any folder that holds this file |
| 3 | Two helper tools emptied whatever folder they were pointed at | They refuse every folder they did not make themselves, the project folder, and the folders they read from. Tried with made-up folders: nothing was deleted |
| 4 | The draft privacy text left out that the browser remembers how far a visitor scrolled | The draft says so, and says what ends it. Measured in the browser, sentence by sentence. The text stays on hold until the owner confirms it |
| 5 | The last check of the public build said nothing when there is no Privacy page | It prints a warning not to put such a build on a public address |
| 6 | The security policy allowed two kinds of picture address the site does not use | Only the site's own picture files are allowed. Windows opened by other sites are kept apart from the site's |
| 7 | The local test server could be led outside its folder on Windows | It refuses such addresses. Tested with Windows' path rules, not on a Windows computer |
| 8 | Seven links on Home all read "See this series" | A screen reader and a search engine now get the series name with it ("See this series: Kuromi Goth"). What is seen is unchanged |
| 9 | A link to the site sent in a message showed a bare address | Every page carries its title, description and the site's name for such previews. No picture yet: that needs one cleared picture and the site's address |
| 10 | "Products" was not marked in the menus on pages below it | It is. See above |
| 11 | The picture text of a group photo said "the lineup photo" | It says "shown together" |
| 12 | Once products are confirmed, a block of facts on Home's showcase stood 9 px further left than before, in windows 960 to about 988 px wide | It stands where it did. Compared word by word in 183 window sizes |
| 13 | With widened letter spacing and a font that never finishes loading, Home's first buttons could not be reached | They can, in all six window sizes |
| 14 | A series name with two nearly equal long words would have broken inside a word in the "next series" door | It no longer does. No name of today was affected; the one name the change could touch, Line City, is the same letter by letter at every width from 320 to 1100 px |
| 15 | Two repairs of the last batch had no test of their own | One has a test now. For the other a sentence in the code says why no test can hold it |
| 16 | Three tests would have passed on an empty page or a wrong address | They fail now |

## The privacy text, before and after

Before:

> Your inquiry list and your choice of catalog view are kept in your own browser, on your device. They are not sent to MITIN or to anyone else. Removing the items empties the list, and clearing this site's data in your browser removes both.

Now (still a draft, still on hold):

> Your inquiry list and your choice of catalog view are kept in your own browser, on your device. While a tab is open, your browser also remembers how far you had scrolled on each page. None of this is sent to MITIN or to anyone else. Removing the items empties the list. The catalog view and the scroll positions are kept for the open tab only. Clearing this site's data in your browser and closing the site's tabs removes everything.

The first wording written for this repair said that clearing the site's data removes everything. The builder measured that this is not so while the tab stays open, stopped, and reported it. The wording above is what was measured. Not measured: what a browser carries along when a tab is duplicated or a closed tab is opened again.

## Tests

Two full runs, both with exit code 0: one after the sixteen repairs (270, 29 and 2,301 tests passed), and one after the four fixes that the review asked for. The last one, in 26.6 minutes:

| Part | Result |
|---|---|
| Small tests of the building blocks | 271 passed, none failed |
| Tests of a trial build with everything confirmed | 29 passed, none failed |
| Tests in a browser, six window sizes | 2,305 passed, 1,121 skipped, none failed |
| Page weight | 22 limits kept, 33 measurements |
| Preview check | 974 files, nothing wrong |
| Public check | 49 files, nothing wrong, with the new warning that there is no Privacy page |

A skipped browser test is one that does not apply to a window size or to what is confirmed today.

**Did anything else change its look?** Every page of the preview, the public build and the trial build was photographed at 1440 x 900 and 390 x 844 and compared value by value with the version before. The only differences: the line under "Products" on pages below it; the new paragraph on the preview's Privacy page and on the preview's private style guide, which prints every text. One more difference shows only when a page of the public build is opened by its file name instead of its address, which a web host does not do: the mark under the current page used to be lost there and is now kept. One picture of a turning 3D can differs in 280 values, and does so as well when the version before is compared with itself.

## Not tested

Safari, Firefox, real phones and tablets, a screen reader, a computer with a strong graphics card, Windows, a real email program, a real web host. The security policy was obeyed by the one browser on the building machine and by the local test server; no real host has sent it yet.

## The review

An independent reviewer read the sixteen repairs and measured for itself. It built the version before and compared every page of the three builds at six window sizes (1440, 1024, 970, 768, 390 and 320 px): the only differences are the three intended ones (the line under "Products", the longer draft privacy text in the preview, and the showcase of the trial build at 970 px, which is repair 12). It pointed both helper tools at 18 wrong folders: all were refused, and no file was touched. It found all sixteen repairs done as ordered.

It left four points, and all four went back to the builder:

| Point | What was done |
|---|---|
| The safety check of the two helper tools was written twice, word for word | It stands in one place now, and both tools use it |
| On the "Not found" page the top bar showed the mark under "Products" when the wrong address began with /products/ | "Not found" marks nothing, at any address. Eight pictures of it are identical to the version before this pass |
| A mistyped source folder could still empty an earlier copy | A source that is not there, or lacks what the tool needs, is refused before anything is deleted. Tried with ten wrong sources |
| A mistyped option of the tool that writes the files for a web host was ignored without a word | An unknown option stops the tool before it writes anything |

A second reviewer then looked at these four fixes only and approved them. It left two small points about the helper tool for the three first design concepts, which belongs to a closed round; they are on the list for the second pass in [[Refinement pass 1 - list]].

Not checked by either reviewer: the moving scene on Home by pixels, other browsers, Windows, a screen reader, a real host.
