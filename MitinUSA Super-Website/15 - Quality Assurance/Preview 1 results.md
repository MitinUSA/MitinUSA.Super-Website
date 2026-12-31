---
type: result
status: tested
updated: 2026-12-31
---

# Preview 1 results

What was checked on the first preview of the website, what was found, and what is still open. The preview has Home, Products, 24 series pages and a style guide. Nothing is on the web.

## Result

All tests pass: 118 tests of the rules and tools, 7 on a trial build with a few confirmed products, and 830 in a browser.

## What was tested

- **Six window sizes:** 1440 x 900, 1366 x 620, 1024 x 768, 768 x 1024, 390 x 844 and 360 x 740. The public build was tested in two of them, 1440 x 900 and 390 x 844. Some tests ran in one size only.
- **Every kind of page in the preview, in each size:** no error, nothing loaded from another website, nothing wider than the window, every visible link and button at least 44 px high, and no jump that a visitor would notice while the page loads or scrolls. Of the 24 series pages, three stand for the rest here. All 24 were opened in one size, to see that they load without an error and that the name fits.
- **Going from page to page:** from each of Home, Products, a series page and the style guide to each of the others by link, on a desktop and on a phone. After each change the new page still does its main job: a series, a category or a design can be chosen, and the inquiry list can be changed. The style guide has no link to a series page, so that way goes through Products.
- **Accessibility, with an automatic scanner** (axe, against the WCAG 2.2 rules, levels A and AA): the same pages, the middle of the scene on Home, the open inquiry list and the open phone menu. It finds nothing wrong. A scanner finds only part of what can be wrong.
- **Keyboard:** the top bar and footer, the phone menu, the can's buttons, "Skip the exhibit", the row of series on Home, the catalog and the inquiry list.
- **Less motion** (a setting on the visitor's device): the can, the scene and the wall color on Home, the inquiry list, and the change from page to page.
- **Scripts switched off:** on Home, Products and one series page, in one size, the headings, facts and pictures are there, every link within the site leads to a page and a place on it that exist, and no button is shown that would do nothing. In all six sizes, Home shows its words, captions and sections, Products shows both of its views, a link to a product group goes to that group, and neither page shows such a button.
- **The public build:** a check looked for the things named here and found none of them. It looks in pages, scripts and style sheets for the ids and names of series, products and brands on hold (except the id "high-up", which is also a category). It looks among the picture files for any made from a picture on hold. On pages only, it looks for the words "to confirm", the status word "hold", a leftover placeholder for a case size, written "[case ...", and the address of the style guide. A case size that is just missing is not reported: the product then simply shows none. It also looks for a separate style sheet of the style guide, by its file name. Today the build writes none. And it looks for a request to search engines to stay out, which only the preview may make. It does not search for facts such as a flavor or a size separately, because a fact is printed only together with its product. The trial build shows that a product appears once it is confirmed, and only then.
- **Search engines:** every page of the preview asks them to leave it out. That is a request, not a lock.
- **Every room:** the contrast of its colors was calculated and is high enough, and no two rooms that follow each other in the catalog look alike, nor do the last and the first. See [[Design system]].
- **By eye:** pictures of every kind of page in the preview in all six sizes, and of the public Home and Products in two. They were looked at made small, not at full size.

## How much a page loads

Counted in bytes, without the compression that a real host adds. Real figures will be lower. The full test run measures all six figures and fails if one is over its limit. On Home it also fails if the 3D program did not load, so that a measurement taken too early cannot pass.

One figure needs a note: Home's first screen on a phone. The page asks for one picture of the can twice, about 38,000 bytes each time. It is counted once, because the second time our test server answers "not changed" and the browser uses the copy it has. Web hosts normally answer the same way. If the picture were sent twice, the figure would be about 24,000 bytes over the limit, before compression.

| Page | Desktop | Limit | Phone | Limit |
|---|---|---|---|---|
| Products, whole page | 803,350 | 2,500,000 | 1,445,050 | 1,500,000 |
| Home, first screen | 1,096,712 | 2,000,000 | 1,185,785 | 1,200,000 |
| Home, whole page | 1,249,076 | 8,000,000 | 1,454,380 | 4,000,000 |

Products and Home's first screen on a phone are close to their limits. The 3D program is almost half of Home's first screen.

## Found and fixed

- On Home, choosing another series changed the wall, the name and the facts, but the can stayed that of the first series. This happened when a visit began on a series page or the style guide and then went on to Home. The can also did not turn with the scroll there. Now everything changes together.
- After the browser had once refused to save the inquiry list, the notice about it stayed even when saving worked again, and changes made in another tab were ignored.
- When the site's stored data was cleared in another tab, the inquiry list did not notice.
- With scripts off, a link to a product group opened Products at the top and not at the group.
- In an older browser, the scene on Home could have started without its layout. It now shows the still pictures. Found by reading the code, not tried in such a browser.
- The buyer list's column heads and the count beside "Inquiry list" were 14 px. They are now 15 px, the smallest size the public site uses.
- The origin of a product had no place on the placards, the cards and the buyer list. It now shows there once a record has one. None has today.
- Home's first screen was about 90,000 bytes over its limit on a phone. The earlier measurement had stopped before the 3D can loaded. The page now uses one version of the can's picture instead of two (see the note above), and smaller pictures in the rows below.
- On phones, the tagline on the public Home ran 6 px past the margin.
- On phones set to show less motion, the name Hangyodon ran up to 11 px past the margin on Home.
- In the buyer list on phones, the last bit of a size could stand alone on a line.

## Not tested

- Safari and Firefox. The browser tests ran in Chromium only, the engine behind Chrome.
- Real phones, and how long pages take to load on one. That is measured in the third plan.
- Screen readers.
- How smoothly the 3D can moves on a computer with a graphics card. The test computer has none.
- The setup steps on a Windows computer.

## Known limits

Small things that a visitor could notice. None stops the preview.

- On some phones, zooming in with two fingers may switch the scene on Home to its still pictures. Found by reading the code, not tried on a phone.
- With scripts off, the buyer list has an empty column where the buttons would be.
- Someone who chose the buyer list before may see the picture cards for a moment first.
- On phones, the keyboard reaches the can's turn buttons in another order than they are seen.
- If a can's picture fails to load, the spot stays empty instead of keeping the picture before it.
- Choosing a design right after a change of series may show the previous can for an instant. Found by reading the code, never seen.
- If the setting for less motion is switched off while Home is open in a very low window, the scene may start with too little room. Loading the page again helps.
- A phone-sized window made shorter by hand keeps the scene until its width changes or the page is loaded again. This is on purpose.
- At about 1366 px wide in a low window, the can and the placard shift by 28 px from one pixel of width to the next.
- On phones 361 to 374 px wide, the headline and the can may be a little smaller than they need to be.
- A new series with one very long word in its name (about 16 letters) could break inside the word on a phone.
