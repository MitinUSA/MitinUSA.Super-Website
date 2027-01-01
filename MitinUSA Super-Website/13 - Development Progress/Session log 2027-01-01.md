---
type: session-log
status: current
updated: 2027-01-01
---

# Session log 2027-01-01

Continues [[Session log 2026-12-31]]. Exact times and the exact order were not recorded. The owner sent no message during this part of the work; the last word from the owner is the approval of the revised look ("1. Yes  2. Bright", D-021).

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

File: `docs/superpowers/plans/2027-01-01-mitin-site-remaining-pages.md`. Nothing of it is built yet. Building starts when the owner has seen preview 2.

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
