---
type: results
status: current
updated: 2027-01-01
---

# Rehearsal of the first confirmation

Today every product, picture, brand and statement is on hold, and the public version of the site is almost empty. The first time the owner confirms something, the site changes more than on any other day. So that day was rehearsed on 1 January 2027: records were set to "confirmed" on the building machine, everything was built and tested, and the records were put back exactly. Nothing was confirmed for real, nothing was shown to anyone, and no changed record was saved.

## What was rehearsed

| Rehearsal | What was set to confirmed | Public pages that came out |
|---|---|---|
| A, partly | One High Up series with its pictures, a second without its pictures, one KitKat product with its picture, one ramen product without, their three brands, one About statement, one Privacy statement | 12: Home, Products, three category pages, one series page, Brands, About, Wholesale, Contact, Privacy, Not found |
| B, everything | All 24 series, 18 products, 5 brands, 7 statements, every picture | 35: the same, with 24 series pages |
| A third, smaller | One series with two of its cans, one with its group photo alone, one ramen product, two brands | Pages with some cans and with none, and a Home without its first-screen can |

## What came out

**The tests had to learn first.** Six kinds of test took for granted that everything is on hold: a "to confirm" tag on every item, a fixed list of five public pages, a fixed sentence on Products. They would have failed on the day of the first confirmation, wrongly. Each now works out what it expects from the records, as an exact number, and no test needs editing when the owner confirms something. A separate reviewer found nothing important in this work.

**With these tests, rehearsal A passed in full.** Rehearsal B passed everything except four browser tests, which are the first fault below.

**Every public page fits its weight limit, also with everything confirmed.** The fullest pages:

| Public page, everything confirmed | Desktop | Phone | Limit desktop / phone |
|---|---|---|---|
| Products | 951,717 | 1,321,784 | 2,500,000 / 1,500,000 |
| High Up sparkling water | 747,695 | 1,084,621 | 2,500,000 / 1,500,000 |
| Brands | 404,925 | 642,920 | 2,500,000 / 1,500,000 |
| Home, first screen | 597,572 | 603,964 | 2,000,000 / 1,200,000 |
| Home, whole page | 821,028 | 1,042,765 | 8,000,000 / 4,000,000 |

In bytes, counted as a host sends them. The closest is Products on a phone, at 88% of its limit. Series pages have no limit in the design; the heaviest is 846,381 bytes on a phone.

## Two faults the rehearsal found

1. **Four series pages jump while they load in a wide window:** Deadpool & Wolverine, Marvel Low Calories, Transformers Autobots and Transformers Bumblebee. The design allows a shift below 0.1; these measured 0.13 to 0.21 at 1440 px wide. Preview 3 has the same jump. It was not seen before because the tests opened three series pages, not all 24.
2. **Six series could not be confirmed alone.** The last check of the public build looks for the names of records on hold. "Transformers" and "Line Friends" are each a series and also the heading of a family, so confirming Transformers Ukiyoe without the series "Transformers" stopped the build with a false alarm. Nothing on hold would have got out; the owner would only have been stopped.

Both were repaired the same day: see "How the two faults ended" below.

## Not covered by a rehearsal

- A rehearsal proves the machinery. It does not prove a single fact: whether a flavor, a size or a name is right is the owner's word alone.
- The rehearsals ran in two window sizes, not six, to save time. The full run in six windows was made on the real records.
- Everything under "Not tested" in [[Preview 3 results]] holds here too.

## How the two faults ended

**The jump.** The cause was measured before anything was changed. Until the site's own lettering font has arrived, the browser draws the series name in a font of the computer, which is wider. In a wide window a name meant for one line then did not fit, broke into two lines, and went back to one when the font came: the second line moved up by 85 to 107 px. A new test opens every series page in all six window sizes and holds the font back on purpose, so that the fault cannot hide. It caught ten cases, not four: the four known ones at 1440 px, and six more at 1024 px (Snoopy Tokyo Times, SpongeBob Moods, Deadpool & Wolverine, Transformers Autobots, Transformers Bumblebee, Transformers Ukiyoe).

The first repair made the name's box so wide that it could not break. The review asked what that costs, and measuring gave the answer: a visitor who widens the spacing of letters, as the accessibility standard allows for, would have lost letters at both edges of the window on 15 pages, and so would a visitor whose browser never gets the lettering font, on two. That repair was taken out.

The repair that stayed: while the lettering font is on its way, the name is drawn in the computer's own Arial at 89% of its size, which is as narrow as the lettering. The name fits its line from the first moment, and keeps its freedom to break when something makes it wider. No file is loaded for it and no script is needed; it adds 105 bytes to each page. The highest shift of a series name is now far under the limit of 0.1 in all 144 combinations of page and window. The loaded pages look exactly as before: 108 screenshots before and after were compared pixel by pixel and are identical. A second new test holds that no letter of a series name leaves the window with wider spacing or without the lettering font.

**The false alarm.** The last check of the public build now leaves out two things before it looks for names on hold: the heading of a family on the High Up page, while a series of that family is confirmed; and it reads a name that stands in two lines as one name. Every one of the 24 series was then confirmed alone in a trial, and every one held back alone while all else was confirmed: 48 builds, all passed. The check proves by tests that it still stops the build for a held product shown as a card, a row, a list entry, a link, a picture description, an address, a script, or a picture.

The review found that the first version of this change passed over more than it said: anything written inside the tags of a two-line name, and words standing directly around a family's heading. Nothing on today's pages could get through, but the last gate must be tight, so both were closed and seven more tests hold them.

**What the check can no longer see,** said exactly:

- On the High Up page, a name or id on hold that is, or is part of, the name or id of a family with a confirmed series, where it stands exactly in that family's own heading or label. With today's records that is two cases, "Transformers" and "Line Friends", and in both the heading is right anyway: the family is a fact of the confirmed series.
- On any page, a name on hold that is one of two lines which together spell the name of a confirmed record, for example a brand on hold whose name is the first line of a confirmed product's name. A reader reads the confirmed name there.
- Both hold wherever those exact tags are written in a page, also inside a remark or a script of the page. No page of the site writes them there.

In return the check now sees a held name set in two lines, which it missed before.

**Two more rehearsals** followed the repairs. With the eight series that used to trip the build confirmed: everything passed, 14 public pages. With everything confirmed: everything passed, 35 public pages; the four failures were gone.

The full test run on the real records, after all of it: 257 tests of the rules and tools, 27 on trial builds, 1,958 in a browser, every page under its weight limit. The whole run now takes about 25 minutes.

## Found on the way, not repaired

- **Four series names lose letters when a visitor widens the letter spacing,** as the accessibility standard (WCAG 2.2, point 1.4.12) says must be possible without loss: Hello Kitty 50th Anniversary in five of the six window sizes, and Marvel Low Calories, Pompompurin and Transformers at 768 px wide. This is older than the rehearsal and was found by measuring for it. The new test names the four, so a fifth would fail. It belongs to the accessibility pass.
- **On a computer with neither Arial nor a font of the same widths** (Android tablets held sideways, some Linux computers), a series name can still jump while loading in a wide window. Only one such font could be tried on the building machine.
