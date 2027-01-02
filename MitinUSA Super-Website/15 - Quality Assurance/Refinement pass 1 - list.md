---
type: plan
status: current
updated: 2027-01-02
---

# Refinement pass 1: the list

The brief asks for at least two rounds of refinement: review, list what should be better, repair, test again. This is the list for the first round. It gathers what the reviews of 1 January 2027 found and what earlier stages set aside. Sources: [[Security review 2027-01-01]], [[SEO review 2027-01-01]], [[Rehearsal of the first confirmation]], [[Stage 2 - decisions and open items]].

Nothing on this list changes how the site looks unless it says so. Anything that would is the owner's to decide and stands in the second table.

## Can be repaired without the owner

| # | What | From | Why it matters |
|---|---|---|---|
| 1 | With widened letter spacing, text was lost on nearly every page | Rehearsal | **Done on 2027-01-01,** reviewed twice: [[Text spacing - results]] |
| 2 | An old address whose new page is not public yet is moved "for good" to the catalog. It should be moved "for now" | Search 2 | Browsers and search engines remember a move "for good", also after the real page exists |
| 3 | The trial build used for tests looks ready to upload: it has the host's files and invites search engines, and holds unconfirmed products | Security 2 | If the wrong folder were ever uploaded, nothing in it would warn anyone |
| 4 | Two helper tools empty whatever folder they are pointed at | Security 4 | One wrong word could erase the only copy of the pictures |
| 5 | The draft privacy text leaves out that the browser remembers how far a visitor scrolled, until the tab is closed | Security 1 | A privacy notice must be true. The text stays a draft until the owner confirms it |
| 6 | The last check of the public build says nothing when there is no Privacy page | Security 1 | The site must not open without one |
| 7 | The security policy allows two kinds of picture address the site does not use | Security 8 | Less room for a later mistake |
| 8 | The local test server can be led outside its folder on Windows | Security 11 | Small; it is a tool, not part of the site |
| 9 | Seven links on Home all read "See this series" | Search 8 | A screen reader's list of links, and a search engine, learn nothing from them. The series name can be added for them without changing what is seen |
| 10 | No tags for sharing: a link sent to a buyer shows a bare address. Title, description and site name can be added now; a picture needs the owner | Search 6 | First impression of a link in a message |
| 11 | The picture text of a group photo says "the lineup photo", which is studio talk | Search 14 | Read aloud by screen readers |
| 12 | The small findings set aside during stage 2 that need no decision | Stage 2 | Listed there under "For the refinement passes" |
| 13 | On Home's showcase, once products are confirmed, a block of facts stands 9 px further left than before, in windows 960 to about 980 px wide | Review of the text spacing repair | The repair was not to change any look |
| 14 | With widened spacing and a font that never finishes loading, Home's first buttons cannot be reached until the font arrives or fails | The same review | Rare, but a control out of reach |
| 15 | A series name with two nearly equal long words would break inside a word in the "next series" door | The same review | No name of today; guards the next one |
| 16 | Two repairs have no test of their own, and one test would pass on an empty page | The same review | Tests that cannot fail protect nothing |

**Repaired on 2027-01-02: rows 2 to 11 and 13 to 16,** as one batch, each with a test, with a full test run and an independent review: [[Refinement pass 1 - results]]. Of row 12, "Products" is now marked in the menus on the pages below it, which is the one thing in this pass a visitor sees. The rest of row 12 stays for the second pass.

Already repaired on 2027-01-01, outside the site itself: the shared ignore list now refuses every picture, archive and key file wherever it is saved (Security 6), and the checklist before a save to GitHub now looks at every commit and no longer hides a whole line (Security 5).

## For the second pass

What the first pass and its reviews left over, and what was set aside before. None of it is wrong for a visitor today.

| What | From |
|---|---|
| The rest of the small findings of stage 2, listed in [[Stage 2 - decisions and open items]] under "For the refinement passes" and "Housekeeping" | Stage 2 |
| The helper tool for the three first design concepts can make an incomplete copy without an error when its source is built in an unusual way | Second look at the first pass |
| The tool that packs a preview checks some things only after it has emptied its own target | First pass, the builder's note |
| Not measured for the draft privacy text: what a browser carries along when a tab is duplicated or a closed tab is opened again | First pass |

## Waits for the owner

| # | What | From | What is needed |
|---|---|---|---|
| A | Home's one sentence about the company is not confirmed | Search 1 | Q-B9 |
| B | The public site shows no product | Search 3 | The [[Confirmation sheet]] |
| C | No Privacy page in public until its texts are confirmed; whether they are complete by law needs someone qualified | Security 1 | Q-B10 |
| D | Series pages never say "sparkling water" in words a visitor reads; it is only in the title and in picture texts | Search 4 | A small addition to the page's look and wording |
| E | No site icon | Search 5 | A logo file cleared for use (Q-B2) |
| F | A picture for shared links | Search 6 | One cleared picture, and the site's address |
| G | Thin descriptions for the category pages; Home and About share one | Search 7 | Wording from confirmed facts |
| H | Whether Home's title or description may say "wholesale", "distributor" or "Asian" | Search 10 | The owner's word |
| I | Every record on hold can be read in the public repository on GitHub: names, flavors and draft statements, not pictures | Security 9 | The owner's word that this is acceptable, or the repository is made private |
| J | Saved versions on GitHub carry a link to the working session | Security 10 | The owner opens one link in a private window without signing in; it must not show the session |
| K | Only a rule keeps the preview and the trial build off a public address | Security 3 | When a host is chosen: connect it to the public build only |
| L | No sitemap, no official address on the pages | Search 9 | The site's address (Q-F2) |

## Waits for real devices and other browsers

Nothing here can be tested on the building machine, which has one browser. These are the places to look at first when Safari, Firefox and real phones can be tried (the owner's approval is needed to install other browsers).

| What | Where | What a visitor would see if it is wrong |
|---|---|---|
| The first screen of Home and of every series page is laid out in a new way since the accessibility repair | Safari first | The can or the words of the first screen stand in the wrong place |
| The names in the "next series" doors use a newer way to keep their line breaks | Safari before 16.4, Firefox before 120 | A worse line break. No text is lost |
| A phone without the font Arial, while the lettering font is still loading | Android phones | The tagline on Home may take one line more for a moment. Needs a real phone to see |
| Home changes from scene to stills when spacing is widened while the visitor is further down the page | Safari | The page may move under the finger |

## Not for this pass

- Five known weak packages are all in the chain of one building tool and not in what a visitor receives. The offered repair would put an old version of that tool in place and is not taken (Security 7).
- KitKat and ramen products have no page of their own (Search 11). That is the approved design.
