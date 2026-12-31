# Round 2, Daylight Gallery: notes

Clickable mock-up of the main pages. One HTML file, views switched by `#name`. No build step.
Serve `design/concepts/round-2/` over http and open `daylight-gallery/index.html`.

## What each view contains

| View | Content |
|---|---|
| `#home` | Hero room with 3D can, designs, four series; the one scroll-locked exhibit with a "Skip this scene" link; collection; Line City showcase; catalog invitation; brands; wholesale invitation. `#brands` opens home at the brands |
| `#products` | 24 High Up series, 10 KitKat Japan and 8 ramen entries. Tabs, "Explore" cards and "Buyer list" rows. No 3D |
| `#series-hangyodon`, `-kuromi-goth`, `-snoopy-pastel`, `-line-friends`, `-pochacco` | Painted room, 3D can, design thumbnails, turn buttons, placard, lineup, carton (Kuromi Goth and Pochacco only), add button, previous and next |
| `#wholesale` | Faire, inquiry, address with copy button, inquiry list and form |
| `#about` | Tagline on the wall, imports sentence, two placards, a shelf of products |
| `#contact` | "Write to us": address, email link, copy button, Faire, form without the list |

Shared: top bar, inquiry drawer, phone menu, footer, preview strip. Pochacco designs 3 and 4 are stills cropped from the lineup photo, because their cut-outs are damaged.

## Facts for the owner to check

- The catalog shows **every** entry in the picture manifest. None is confirmed as a product MITIN sells today.
- Round 1 and the manifest differ on one flavor: round 1 says "Lemon Warabi Mochi" for Hangyodon and Yellow Sally; the manifest reads "Lemon Warabi", because the can edge cuts the words off. Round 1's wording is used.
- "Product of Taiwan" is on all five series pages. Round 1's brief says the MITIN US labels read this; it was not checked per series.
- KitKat Fall Edition shows three products in one advertisement, and KitKat x BR Ice Cream shows two. Each is one entry here.
- The KitKat x MILO picture has Japanese text saying it is sold only at AEON, and "NEW". The Holiday picture is a joint promotion with a bakery brand. Decide whether these belong.
- Sanrio Cups, KitKat Love, KitKat x BR, KitKat x MILO and KitKat Holiday have no flavor in the source, so none is shown.
- Pack sizes come from the text printed on the packs. "mini 10" is quoted as printed. Japanese piece counts on two KitKat packs are left out.
- Badtz-Maru shows one can, because only one usable picture exists.
- The brand list is round 1's. It does not name Paldo, OTOKI or Nongshim, although their ramen is in the catalog.

## Draft sentences that are not in round 1

Wording that changed from round 1:
- "High Up sparkling water, KitKat Japan and ramen. Collect what interests you, then send one inquiry." (two round 1 lines joined)
- "Collect what interests you, then send one inquiry." (shortened)
- "MITIN imports snacks and drinks from Taiwan, Japan, South Korea, Thailand and other countries." (shortened)
- "Character and franchise names belong to their owners and appear here only as product names." (shortened)

New:
- "All four designs"
- "Put [series] on your shelves."
- "The series joins your inquiry list as one line. Send the list when you are ready."
- "Order on Faire" / "MITIN’s wholesale page is mitin.faire.com"
- "Send an inquiry" / "Collect series and products in your inquiry list, add your details, and send it all in one email."
- "Based in: Portland, Oregon" / "Distributes across: The United States and Canada"
- "Wholesale ordering on Faire"
- "“Send by email” opens your own email app with this inquiry (message) filled in. You press send there."
- "Your email app should open now. If it does not, copy the inquiry (message) and write to customerservice@mitinusa.com."
- "Copied. Paste it into an email to customerservice@mitinusa.com."
- "This browser did not allow copying. Select the text here instead:"
- "Facts that are not known yet are left out or shown as a dash."
- "The other pages of this preview need JavaScript."
- Given in the brief: "MEETING HAPPINESS!", "Write to us", "Preview. Wording and product facts are drafts.", "Privacy notice: not part of this preview"

Labels: See this series; Skip this scene; Add this series to the inquiry list; Add; All High Up series; Previous series; Next series; Series; Product; Flavor; Size; Case size; Business name; Your inquiry list; Send by email; Copy the inquiry; Copy the message; Write an email; Copy address; Address copied; Could not copy; Contact; "24 series, 18 products" (a count of what is listed).
Screen-reader text: Turn the can to the left / right; Design N, still picture; picture descriptions for lineups and cartons; "Flavor / Size / Case size not listed yet".
Email text: subject "Wholesale inquiry from [business]" or "Message from [business]"; body labels Name, Business name, Email, Inquiry list, (empty), Message.

## Departures from the written design

- **KitKat pictures are shown.** The design (open point 8) says placards without pictures until permission is confirmed. The brief asks for picture cards and round 1 shows them, so this private preview does too.
- **Catalog categories are tabs in one view**, not separate pages for sparkling water, KitKat and ramen. High Up is not grouped by character family, because the source does not state every family.
- **Only five series have a page.** In the catalog only those five names are links.
- **Brands is a part of home**, as the brief says, not a page.
- **No "[case size to confirm]" tags.** Unknown facts are left out, as design rule 4.9 asks; the buyer list shows a dash on desktop.
- **The can no longer leans towards the mouse.** Round 1 did this; design 4.3 says the can turns only by the visitor's action. It still turns with scrolling in the exhibit.
- **The preview tag is a thin strip** across the bottom, with the layouts sized above it. A floating tag covered text on phones.
- **Fonts load from Google**, as the brief allows. The real site stores its own.
- Pochacco's room is new: `#EFC2BB`, lettering `#86182C`. Contrast: Ink 11.6, Green 5.5, lettering 6.0. Its home tile was blue in round 1. The other new catalog card colors were chosen by eye and not checked for lettering.
- In short laptop windows a series page places the can to the right, so the name stays readable.

## Checked

Playwright with software WebGL, final run: no console errors and no sideways scrolling in all ten views at 1440x900, 1366x620 and 390x844. Six views were also checked by script for sideways scrolling at 360, 768, 1024 and 1920 px wide; most of those, not all, were looked at.
Passed: series and design switching, turn buttons, tabs, both catalog views, adding from the catalog, buyer list and series page, drawer, count after reload, navigation links, previous and next, browser Back, form checks, email link content, both copy actions and the fallback when copying is blocked, storage blocked, reduced motion, no WebGL, and home without JavaScript.

## Not checked

- A real phone, Safari or Firefox, a real graphics chip, or a screen reader.
- An email app actually opening. Only the link's content was checked. Some preview viewers may block it; the copy button is the way round.
- Whether mitin.faire.com opens.

## Known issues

- In the exhibit at 1366x620 the can covers part of the series name, as in round 1.
- In the exhibit on desktop, placards pass over the wall lettering while scrolling, as in round 1.
- The Marvel lineup pictures are small and slightly rough. KitKat Melon and Cookies & Cream are small and soft.
- The all-products view on a phone is long (about 14,600 px in Explore).
- A very long inquiry list may be cut by some email apps. The copy button has no such limit.
- With JavaScript off, only home can be read.
- `round-1/tools/bundle.py` reads folders inside `round-1/`. It needs a small change before it can bundle this folder.

`screenshots/` has every view at the three sizes (`desktop-`, `laptop-`, `phone-`). `-full` files show the whole page.
