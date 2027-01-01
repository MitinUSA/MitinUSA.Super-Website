---
type: result
status: tested
updated: 2027-01-01
---

# Preview 2 results

What was checked on the second preview of the website, what was found, and what is still open. The preview is the same site as [[Preview 1 results|preview 1]] (Home, Products, 24 series pages, a style guide), rebuilt in the look the owner approved on 2026-12-31: "Full Color", Bright (D-020, D-021). Nothing is on the web.

## Result

All tests pass on the final code: 144 tests of the rules and tools, 10 on a trial build with a few confirmed products, and 1,093 in a browser. Every page is under its weight limit.

## What was tested

Everything that was tested on preview 1 was tested again, in the same six window sizes (1440 x 900, 1366 x 620, 1024 x 768, 768 x 1024, 390 x 844, 360 x 740): no error on any kind of page, nothing loaded from another website, nothing wider than the window, every link and button at least 44 px, going from page to page, the automatic accessibility scan, the keyboard, less motion, scripts switched off, and the public build showing nothing that is on hold. See [[Preview 1 results]] for what each of these covers.

New with the rebuild:

- **The walls.** Each of the ten wall colors was measured: black text on the wall, black text on its floor band, and the wall's own lettering color on the wall are all readable by the usual standard (at least 4.5 to 1; the lowest measured is 4.56). See [[Design system]].
- **Neighbours.** No two things that stand side by side share a wall color. This is checked in every list: the series and the products on Products, the two walls at the foot of each series page, and the row of series on Home. It is checked for the preview and for the public site.
- **Gray only on white.** A test fails if gray text or a thin gray line stands on a colored wall.
- **The product is large.** On Home's first screen and on each series page the can's height is measured against the window, and in the lists each tile against its own height (at least 62%).
- **Letter tails.** A can never hides the tail of a letter in the name above it. Tested on series pages and in Home's scene with the names that have tails, such as Hangyodon and Snoopy.
- **Short and narrow windows.** Home is checked in twenty more window sizes, from 320 x 568 up, for things touching each other.
- **Two kinds of phone screen.** Page weight on a phone is now measured for screens with two and with three dots to a pixel.
- **Launch states.** With exactly two series confirmed, the foot of a series page shows one wall, not the same series twice.
- **By eye.** The director looked at pictures of Home, Products and series pages at desktop and phone size after each task, and the reviewer of the whole rebuild looked at the built pages at four widths, with scripts off and with less motion.

## How much a page loads

Counted in bytes, without the compression that a real host adds. Real figures will be lower.

| Page | Desktop | Limit | Phone, 2 dots | Phone, 3 dots | Limit |
|---|---|---|---|---|---|
| Products, whole page | 1,154,771 | 2,500,000 | 1,469,757 | 1,472,216 | 1,500,000 |
| Home, first screen | 1,356,679 | 2,000,000 | 1,191,958 | 1,192,852 | 1,200,000 |
| Home, whole page | 1,564,392 | 8,000,000 | 1,422,700 | 1,567,649 | 4,000,000 |

Two figures are close to their limits: Products on a phone (about 28,000 bytes to spare) and Home's first screen on a phone (about 7,000). To stay under them, pictures in lists on phones are smaller than a very sharp screen could show. The reviewer measured that a host's compression would leave about 600,000 bytes of room on Home's first screen. Counting weight that way, and making the phone pictures sharper with the room it gives, is the first job of the next stage.

## Found and fixed during the rebuild

- On small phones, a long series name on Home ran into the link beside it.
- On series pages and in Home's scene, the can hid the tails of g and y, so "Hangyodon" read as "Hanguodon".
- A group photo of a series could be cropped when the number of designs was not known. It is now shown whole.
- Phones with medium-sharp screens downloaded about 1.64 MB of pictures on Products, over the limit. The check had measured only the sharpest screens.
- Home had three yellow areas close together. The showcase now keeps off the colors of the sections beside it.
- With exactly two series pages, the foot of a series page showed the same series twice.
- The KitKat Caramel Pudding picture had a black border left from a screenshot.
- The phone's "Menu" button was 42 px wide. It is now 44.

## Not tested

- Safari and Firefox. The browser tests ran in Chromium only, the engine behind Chrome.
- Real phones, and how long pages take to load on one.
- Screen readers.
- How smoothly the 3D can moves on a computer with a graphics card. The test computer has none.
- The setup steps on a Windows computer.
- Inside the private page itself: the copy was opened in a stand-in for the page viewer before it was made (Home, Products, the Hangyodon page, no errors). That stand-in cannot draw 3D, so the turning can was not seen there, and it was opened at one desktop size only. The email and Faire links were not pressed there.

## Known limits

The limits listed for preview 1 still hold, except the one about the label box, which no longer exists. New ones, and every small finding that was set aside, are in [[Rebuild in Full Color - decisions and open items]]. The ones a visitor is most likely to notice:

- On phones with very sharp screens, the cans in lists look slightly soft at a close look.
- The two group photos of the Marvel series look soft at any size. They are about 600 px wide.
- The KitKat pictures are advertising squares, not clean pack pictures.
