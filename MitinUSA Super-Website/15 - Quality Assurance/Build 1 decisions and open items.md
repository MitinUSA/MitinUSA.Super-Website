# Build 1: decisions taken and open items

Written 2026-12-31, when the first stage of the build (project setup, product records, design system, top bar and footer, inquiry list, 3D can stage, series pages, Products, Home, quality checks) was finished and reviewed. See also [[Preview 1 results]] and [[Design system]].

This note has two lists:

1. **Decisions the director took during the build**, in the order they were taken, each with what it costs to undo. Nobody asked the owner about these while the build ran, so this list is where they become visible. Tell us any you disagree with.
2. **Small findings that were set aside**, with where each stands now.

## 1. Decisions taken during the build

| # | Decision | Why | Cost to undo |
|---|---|---|---|
| 1 | All building happened in the one working folder, not in a separate copy | The product pictures are held back from GitHub and exist only there | None now |
| 2 | Files are added to GitHub one by one by name, never "everything at once" | An "everything" commit once swept in half-finished files | None |
| 3 | No builder pushed to GitHub; only the director did, after a scan for held material | Held material must stay off the public repository | None |
| 4 | Each commit keeps the co-author line of the session that wrote it | That line is set by each session's own rules | Rewording past commits |
| 5 | One small developer package was added (`@types/node`, free, used only for type checks), and it was added one task earlier than first planned | The test tools need it | Remove one line |
| 6 | The preview's address rewriting was corrected although the plan said to copy it unchanged | A link with a question mark in it was cut short | None |
| 7 | The commands were made to run on Windows as well (a small wrapper instead of shell-only syntax) | The owner's computer runs Windows. Not yet tried on Windows | One small file |
| 8 | The first page test also listens for program errors on the page | The plan's own test would have missed them, and later tests copy it | None |
| 9 | The number of designs in a series comes only from its lineup photo. Badtz-Maru has no lineup photo, so its count is left open | A count must not be invented | One field |
| 10 | The can measurements used by the 3D viewer are saved in the project as numbers only (no picture) | The build then needs no extra program on Windows | Regenerate one file |
| 11 | Pictures are named only where pages are built, never inside browser scripts | Otherwise held pictures would be packed into the public site | Rework of one rule |
| 12 | Sizes are shown as recorded ("330 ml", "24 x 330 ml" for the five series with a carton photo; pack wording as printed for ramen and KitKat) | Every record is on hold until the owner confirms it | Edit the values |
| 13 | The inquiry list's picture addresses are made portable when the page is built | The preview must open from any folder | None |
| 14 | The inquiry list's data on a page holds only what that build may show | Otherwise held pictures could reach the public site | None |
| 15 | For its own tests, the "Add to inquiry list" button first lived on the style guide page | The real pages came in later tasks | None |
| 16 | The 3D viewer gets its measurements and picture addresses from data on each page | Picture files get new names at every build | Rework of the stage's data |
| 17 | The preview checker was extended step by step (addresses inside page data, style sheets, video posters) | Gaps found in review | None |
| 18 | A design's number is its place in the lineup photo, left to right. Two records were renumbered to match | Thumbnails, the lineup photo and the single cans must agree | Two records |
| 19 | The description of a can picture cut from a lineup photo is composed from the record ("High Up sparkling water can, series name, design n, from the lineup photo") | Two designs would otherwise share one description | One sentence |
| 20 | A series with only a lineup photo shows that photo mounted like a print on a light panel | One such photo has see-through areas; a print also says honestly that only a photo exists | One style rule |
| 21 | The button reads "Add to inquiry list" and then "On your list", everywhere (pages, cards and rows) | One wording across the site | One label |
| 22 | A series card shows every design: single cans in a row where all exist, else the lineup photo, else the cans there are | A card must not suggest a series is complete when it is not | One branch |
| 23 | The Products filter is a row of on/off buttons, not tabs | All choices filter one list | Markup of one part |
| 24 | The buyer list is a real table with a small picture in each row. A fact a record lacks leaves its place empty (no dash, no guess) | Easier to scan and to read aloud; an unknown fact is left out | One template |
| 25 | No sentence describes a brand or category unless a record holds it. The mock-up's "A Japanese-ramune-style sparkling water in 330 ml cans." was left out | No record carries that claim | One sentence |
| 26 | "Products" is in the menu in both the preview and the public build | The page exists in both | One line |
| 27 | The showcase lower on Home is the first series, outside the hero's six, that has a single-can picture of every design (today Transformers Autobots) | A row presented as a series must be the whole series | One rule |
| 28 | Choosing a can in the showcase tints the showcase's wall with a light version of that can's edge color | The design asks that choosing a can recolors the room; records hold one color per series only. Compared on screen with "the can's most vivid color", which gave four near-identical salmon walls | One function |
| 29 | Home's hero uses one can stage for all six series and one 3D program for the whole page | Phones allow few 3D programs at once | Rework of the stage |
| 30 | Exhibit captions are built only from the record: the flavor; the size with the case size; "Four designs in the Kuromi Goth series." The mock-up's "Product of Taiwan" and "Flavor as printed on the can" were left out | No invented wording; no origin is on record | Caption text |
| 31 | Home has no separate "see the catalog" section (the mock-up had one). With nothing confirmed, the public Home stands on a plain wall with the tagline, the sentence and the buttons | The design document does not list such a section; the collection rows lead to Products | One section |
| 32 | "Skip the exhibit" is visible from the first screen wherever the scroll scene runs | The design document asks for a visible Skip link | One style rule |
| 33 | Windows too small for the scroll scene get the same content as stacked still pictures: phones narrower than 360 px, or with less than about 632 px of height for the room | The captions would otherwise cover the buttons | Two numbers |
| 34 | The small labels of Home's series switcher are 15 px | They are labels of controls, not running text | One value |
| 35 | The check on the public build looks for held names, ids and pictures, not for single facts | A fact is printed only together with its product, and a held "330 ml" cannot be told from a confirmed "330 ml" | One more rule in the check |
| 36 | Page weights are counted without compression, and Home's first screen on a phone counts one can picture once although the page asks for it twice | Uncompressed is stricter than what visitors load; the browser keeps the copy it has. Without that the figure would be about 23,000 bytes over its limit | About 23 KB to save elsewhere |
| 37 | Pictures in rows are served at twice their shown size even on phones with very dense screens | It saved the weight needed for the limit. Rendered and viewed: slightly soft only when magnified. Not judged on a real phone | One setting |
| 38 | The final review of the whole build ran on the most capable model, not on the builders' model | A review by the model that wrote the code is the least independent | One review |
| 39 | Text sizes: running text is 16 px or larger; small print (facts, captions, notes, the footer notice, labels of controls) is 15 px; nothing in the public build is smaller. So the buyer list's column heads and the count in the top bar went from 14 to 15 px | The design document names 16 px for body text and 15 px for the fact card; the approved mock-up sets small print at 15 px | One value |
| 40 | A product's origin is shown on the fact card, the cards and the buyer list wherever a record holds one (none does today) | The design document lists origin among the facts; before this only one caption could show it | One column rule |
| 41 | The preview asks search engines to stay out, and the checks require that (and require the public build not to) | The preview holds everything that still waits for confirmation | One line |
| 42 | The single round of fixes after the final review took the one real fault and the cheap, real items; the rest was left for the later stages (list 2 below) | The process allows one round of fixes after the final review | None |
| 43 | The Home fault was fixed by letting any script that needs the can stage start it, instead of looking it up at each use | The builder showed the other way still failed when a series was chosen very early | One function |
| 44 | The private preview page gets a slimmer copy of the preview: fewer sizes of each picture (never a smaller one in place of a larger), and short picture names | The private page viewer holds at most 512 files; the preview build has 857. Pages in the private preview load somewhat more picture data than the real build would | Rebuild the copy |

## 2. Small findings that were set aside

Reviews found these during the build. None blocks the preview.

### Since settled (nothing left to do)

1. The preview checker and the preview server had no tests of their own. Tests were added.
2. The very first page test was never seen failing on its own checks. This is history and cannot be changed.
3. A cut-out can picture without a design number passed the record check. It is now refused.
4. A picture entry with no file name gave a raw program error. It now gives a clear message.
5. A badly written color gave an error that did not name the series. It now names it.
6. The style guide's style sheet was copied into the public build. It no longer is, and the public check would flag it.
7. Button styles lived only on the style guide page. They are now shared styles.
8. The phone menu stayed open when the window was widened, and the "current page" mark was not updated after a page change. Both fixed.
9. A color setting on the can stage ignored a value given from outside. Fixed.
10. Nothing automated covered the checker's look into the data a page hands its scripts. A test was added.
11. The test over all 24 series pages checked only for sideways scrolling. It now also checks that the series name stays inside its room.
12. "to confirm" was checked once in the fact card only. It is now checked on the whole page.
13. No automated build had confirmed records in it. A trial build with made-up confirmations now exists and is tested.
14. No test showed that the public build holds no product picture. The public check now covers it.
15. The page weight tool could count an unfinished download as zero. Fixed.
16. The address of a series page was written in three places. There is now one rule.
17. The tests of Home's scroll scene were written after its first version. History.
18. A narrow window made shorter by hand keeps the scroll scene until it is reloaded. This is deliberate, so that a phone's own bars do not swap the page mid-scroll.
19. A test could pass on an empty list. Fixed.
20. The trial build resets every other record to "on hold". This is deliberate: it keeps the trial the same when real records get confirmed.
21. The "Style guide" link in the preview strip has a touch area that reaches a little above the strip. Preview only; accepted.
22. A test of the inquiry list failed now and then because it caught a button's color fade. Rewritten; steady in repeated runs since.

### Fixed in the last round of fixes

23. Clearing the browser's stored data in another tab was not noticed by an open page.
24. After one refused save, a page stopped listening to other tabs for the rest of its life.
25. With scripts switched off, Home's links to "KitKat Japan" and "Ramen" opened Products at the top instead of at that group; the test for it could not fail.
26. The page weight limits were not part of the full test run, and the tool did not confirm that the 3D viewer had loaded.
27. The instructions for adding a picture left out a step for cut-out cans.
28. The design system note said the can turns at most 20 degrees; by dragging it reaches 32.
29. The results note left out that pinch zoom may switch Home's scene to the still pictures on some phones.
30. The results note said the scripts-off test ran in one window size; it runs in six for Home and Products.
31. The check that neighbouring rooms differ in color did not compare the last series with the first.
32. The conditions for running Home's scroll scene are written once in the styles and once in the script, and the two had drifted apart for older browsers. Brought back together, and a test now compares them. (They are still written twice.)

### Still open, for the later stages

Checks and tools

33. The preview checker does not read addresses in every kind of page attribute; none holds an address today.
34. The preview checker strips comments before it reads script text; a rare pattern could hide markup from it. No built file has it.
35. Only the public half of the "which build is this" rule has a unit test; the preview half is exercised by the preview build itself.
36. The test for "no white flash between pages" samples by screenshot and depends on timing; it should be proven once on a computer with a graphics card.
37. Tests of the phone menu do not check where the keyboard focus goes, and "Copy address" is not tested after a page change. Both were checked by hand and work.
38. The test of the fact card stops at windows 600 px high; lower windows have no test.
39. The series card test counts pictures but does not check their order or the color of the field.
40. One browser warning is ignored in a test, and leaving Home during the very first 3D frame is not covered (needs a graphics card).
41. One trial-build test ("names only the categories shown") cannot fail, because the trial confirms all three categories.
42. The type check prints two harmless hints.
43. The public build is tested in two window sizes, and its scripts-off scan in one. Enough while it is empty; to be widened when the first product is confirmed.
44. The Windows wrapper for the commands has never been run on Windows.
45. The check that neighbouring rooms differ looks at all series together. When only some are confirmed, two similar rooms can become neighbours in the public build.
46. No committed test shows an origin on a page, because no record may hold one yet. With a made-up origin in a throwaway build, a two-line origin brought Home's fact card right up to the headline at 360 px wide. To be looked at again when the first origin is confirmed.
47. The page weight tool expects the 3D program on every page with a can, so the style guide's first screen could not be measured with it. No limit covers that page.
48. Home's first screen on a phone has about 14,000 bytes left under its limit, and the full test run now fails above it. The next stage will meet this as soon as it adds anything to Home (see item 75).
49. One phrase in the developer notes (`site/README.md`, line 81) is not exact: it lists "the small scripts of the can stage" among script files that no public page loads, but the public Home does load the can stage's script. The figures beside it are right.

Behavior at the edges

50. Safari may not return the keyboard focus to the button that opened the inquiry list (not testable here).
51. The "your browser is not saving the list" notice may not be read aloud by screen readers (not testable here).
52. "Copied" is announced from the Copy button itself; screen readers differ on that.
53. A list line for a product without a picture has no test.
54. Three small leftovers in the 3D can stage: a late answer can overwrite a newer one in rare timing; some listeners are not removed (guarded, harmless); a picture that fails to load still replaces the still picture.
55. On phones the two "turn" buttons are in a different order on screen than for the keyboard.
56. Choosing a design right after changing series may flash the previous can for a moment (found by reading, not reproduced).
57. If reduced motion is switched off after the page loaded, Home's scroll scene can start in a window that is too low for it.
58. Pinch zoom may switch Home's scene to the still pictures on some phones (not verified on a phone).
59. Windows 361 to 374 px wide give the headline a little less room than they need to.
60. If the scroll scene's own script file fails to load, the first screen is held for a long scroll with nothing happening ("Skip the exhibit" still works).
61. With scripts off, the buyer list keeps an empty column where the buttons would be.
62. With "Buyer list" remembered, the cards may show for a moment before the list.
63. In a low window, crossing 1365/1366 px wide shifts the can and fact card by about 28 px.
64. A future product name with one very long word (about 16 letters or more) would break inside the word on the fact card.
65. With scripts on, Products is kept opening at its top by a styling trick that a few older browsers do not know; there the page jumps to the named group instead.

Wording and looks, for the owner's eye

66. The Add button's spoken name changes when pressed ("On your list: Hangyodon, pressed"). Left as the plan had it.
67. A series with one design would get the heading "All one designs", and one with no count "All designs". No record has either today.
68. A series page with only a lineup photo shows a lot of bare wall in tall, narrow windows.
69. Art direction on Home: Badtz-Maru stands alone in its row, some shelf and wall are bare, and the public (empty) Home has a tall wall on phones.
70. The public Home headline is about 3% smaller than before at most widths (to keep it inside the margin on phones).
71. The fixed sentences (Home's line about supplying stores, the empty Products page, the footer notice) are in the public build without the owner's approval yet. Nothing goes on the web before that.

Housekeeping in the code

72. "High Up" is typed into six places instead of read from the record.
73. The block that prints a product's facts is written six times; one shared piece should replace them before more pages are built.
74. Two layout numbers are written twice in the catalog styles; the style guide shows only the desktop size of the main headline; one line in the can stage removes something that is no longer there; one branch in the address rewriter is no longer used; the public build carries script files that no public page loads (no held name in them).
75. The 3D program is most of Home's script weight on a phone's first screen; loading it a moment later would free most of the weight budget.
76. The preview build has more files (857) than the private page viewer holds (512), and the next stage adds pages and pictures. To decide then: let the build itself make fewer sizes of each picture, or keep slimming the copy for the viewer.

## Not verified by anyone yet

Safari and Firefox; real phones; a computer with a graphics card (the 3D can was drawn by software here); screen readers; the commands on Windows; the email link inside the private page viewer; the Faire link (Faire answers this workplace with a robot check); loading time on a real phone.
