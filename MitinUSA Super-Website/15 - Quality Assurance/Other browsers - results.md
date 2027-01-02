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

**What could be a real difference for a visitor,** and is being looked into:

- WebKit: three tests of Home at tablet and phone size ran out of time. Home itself opened fine by eye at phone size.
- WebKit: the names of four to seven series take one line more while the lettering font is still loading, so the name may jump when the font arrives.
- WebKit: one brand wall on Brands at one window size (960 x 540), where a product lies over the lettering.
- WebKit: the first frame of a page change has a darker shade of the room's color than expected.
- Firefox: on Brands at phone size two words of one wall touch.
- Firefox: with widened letter spacing at 320 px, the "to confirm" tag (preview only) lies 1.3 px over a link.
- Firefox: one harmless warning in the browser's log that comes from the site's own code.

None of these is confirmed or repaired yet.

## What happens next

1. **Part 1, in work:** the tests learn to ask each browser in a way it understands, without checking less. A command for each browser, and a tool that can repeat the install on a fresh cloud machine. The site itself is not changed. It ends with a list, with pictures, of what really differs.
2. **Part 2:** what really differs is repaired, as long as it changes nothing in the approved look. Anything that would change the look goes to the owner first.

## Still not tested

Safari itself, real phones and tablets, a screen reader, a computer with a strong graphics card, Windows, a real email app, a real web host.
