---
type: results
status: in progress
updated: 2027-01-02
---

# Other browsers: results

Until 2 January 2027 the site had only ever been tested in one browser, Chromium (the engine of Chrome and Edge). On that day the owner allowed two more on the cloud machine: "Install test browsers". What was installed, from where and under which license: [[Install inventory]].

- **Firefox 155.**
- **WebKit 26.6**, the engine Safari is built on. On this machine it runs on Linux. It is a stand-in: **Safari itself, on a Mac or an iPhone, is still untested.**

## First try by eye

Home was opened in all three browsers at desktop and phone size. Each answered, showed the page without an error and without sideways scrolling, and the three pictures look alike. WebKit showed the 3D can. Firefox showed the still picture of the can until it was given a virtual screen; with one it shows the 3D can too.

## First runs of the tests, unchanged

The project's browser tests were written against the first browser. They were run as they are, to see how much holds.

| Browser | Passed | Failed | Skipped by window size | Minutes |
|---|---|---|---|---|
| Chromium (the gate, for comparison) | 2,305 | 0 | 1,121 | 26.6 |
| Firefox, with a virtual screen | 2,160 | 145 | 1,121 | 38.6 |
| WebKit | 1,935 | 370 | 1,121 | 41.0 |

**A failure here is not yet a fault of the site.** Most are the tests asking a question in a way only the first browser understands:

| What failed | Firefox | WebKit | What it is |
|---|---|---|---|
| Reading back what "Copy the text" and "Copy address" copied | 60 | 60 | The test asks the browser for a permission by a name only the first browser knows |
| "Wider spacing takes nothing" (the whole family) | 1 | 285 | The test reads the page's status in a way WebKit does not have. So in WebKit this family has **not been checked yet** |
| The 3D can tests | 72 | 0 | Firefox writes notes of its own into its log while 3D starts, and the test allows no note at all |
| A page that is not there | 4 | 4 | Each browser words its own log line differently |
| Small things: a pointer resting on a card, a 44 px dot measured as 43.99998 | about 6 | 0 | The machine, or rounding |

**What could be a real difference for a visitor** was looked into in part 1. The outcome follows.

## Part 1: the tests made fit for three browsers

The site itself was not changed. The tests now ask each browser in a way it understands, and check no less than before in the first browser. One command runs them in each browser. A tool can repeat the install on a fresh cloud machine; it needs the owner's yes each time and installs no system package by itself.

| Browser | Passed | Failed | Skipped by window size | Minutes |
|---|---|---|---|---|
| Chromium, inside the whole gate run, which ended with exit code 0 | 2,317 | 0 | 1,151 | 27.7 |
| Firefox, with a virtual screen (before: 145 failed) | 2,280 | 34 | 1,136 | 40.0 |
| WebKit (before: 370 failed) | 2,287 | 21 | 1,142 | 33.2 |

The whole gate run: 277 tests of the rules and tools, 29 on trial builds, 2,317 in the browser, none failed; page weight within its 22 limits; the preview opens (974 files); the public build holds nothing unconfirmed (49 files). Twelve browser tests are new: a second test of the page change in six window sizes, and the tests of the new measure of "what jumps while a page loads", which Firefox and WebKit needed because only the first browser can report that by itself.

"Wider spacing takes nothing", which had never run in WebKit, ran there and found nothing.

### What really differs, with its cause

Every failure that is left is one of these. **None is repaired yet.** That is part 2.

1. **Safari's engine: on Brands, products stand in the wrong place after the window changes size.** A product can stand on the brand's name (seen with Nongshim), and turning a phone on its side moves four products by 8 to 38 px. It stays wrong until the page is loaded again. Of 13 pages tried, only Brands. A real fault for a visitor. 1 failing test.
2. **Firefox: the big lettering jumps when its font arrives.** On Home the headline, and on up to six series pages the series name, first stands on two lines and then on one, and everything below moves up by about 100 px. How long it shows depends on how fast the font arrives. A real fault for a visitor. 15 failing tests.
3. **Safari's engine on this Linux machine: the same jump, and some series names on one line more without the lettering font.** Here the cause is the machine: on Linux, WebKit does not find the stand-in font under the names the site gives. A Mac and an iPhone have a font the site names, so Safari should be right. **Nobody has seen that.** 20 failing tests.
4. **Firefox: a warning in the browser's log,** from the site's own code, when the catalog is opened without a part named in the address. A visitor sees nothing. 18 failing tests.
5. **All three browsers, the first one included: "to confirm" runs into "See this series" on Home,** at the narrowest window (320 px) and only when a visitor has widened the letter spacing. The tag's frame then runs through the word "series". The tag exists in the preview only, so no visitor of the public site meets it. 1 failing test, in Firefox, which measures it 0.3 px over the test's limit; the other two stay just under it.
6. **Safari's engine: now and then a first visit is drawn only when the fonts have arrived.** Seen on 3 of 168 first visits with the fonts held back for seconds, and on none of 88 in the first browser. The page is then late by as long as the fonts take, and complete. No repair in the site is known, and no test fails for it. Left as it is.

Seen once and not again: in Firefox at phone size a click on "Products" in the footer did not open the page, once in a whole run and not in 10 tries alone. The cause is not known.

What turned out **not** to be a fault of the site: Home at narrow sizes in WebKit (the test waited for the pictures of a sideways row without scrolling it); the darker first frame of a page change (WebKit draws the one pixel in the window's corner darker, and the test looked at that pixel); the two words touching on Brands in Firefox (two lines share an edge that differs by 0.00006 px).

### The review of part 1

An independent reviewer read all fifteen saved versions and ran tests of its own. It found the switch between browsers, the install tool, the manual and the repaired tests sound, nothing in the site touched, and every failure that is left on the list above. It asked for one repair: the test "the room carries over to the next page with no white frame" had been switched off for Safari's engine, with a reason beside it that is not true. The engine does paint the page change. The test's way of taking pictures does not show it there; another way of filming, which the test tool already has, does. That went back to the builder. Eight small points are noted for part 2 (decision 70 in [[Stage 2 - decisions and open items]]).

## What happens next

1. **In work: the one repair the review asked for,** so that the page change is checked in Safari's engine too.
2. **Part 2:** the site is repaired for numbers 1 to 5 above. The rule for it: the look in the first browser, which is the look the owner has seen, does not change by one pixel on any page at rest; a repair brings another browser to that look. If a fault can only be repaired by changing the look, the work stops and the question goes to the owner. It ends with the whole tests in all three browsers.

## Still not tested

Safari itself, on a Mac or an iPhone. Firefox on Windows, on a Mac or on a phone. Real phones and tablets, a screen reader, a computer with a strong graphics card, Windows, a real email app, a real web host.
