# MITIN website: design

- **Status:** approved by the owner on 31 December 2026 ("Looks good, can you start working on it?"). Building starts with the tool test and the design system. Open points in section 7 stay open.
- **Date:** 31 December 2026
- **Direction:** B, "Daylight Gallery", chosen by the owner on 31 December 2026
- **Project notes:** the Obsidian vault in `MitinUSA Super-Website/`. Decisions are in its decision log; open questions are in its question list.

## 1. What this is and why

A new public website for MITIN, an importer and wholesale supplier of Asian snacks and drinks. It will replace the company's current site once the owner approves it.

- **Who it is for:** store owners, distributors and wholesale buyers first. Shoppers second.
- **What it must do:** let a buyer discover the range, see that MITIN is a professional company, and send one inquiry or go to MITIN's wholesale page on Faire. Nothing is sold on the site.
- **The standard:** it should look professionally art-directed and feel carefully made, with interactive 3D where that helps show a product. Apple's product pages are the benchmark for craft, not something to copy.
- **The budget:** $0.00. No paid tool, service, trial, domain or hosting.

## 2. Goals, non-goals and anti-goals

**Goals**

1. A first screen that is memorable and plainly MITIN's own.
2. A catalog a buyer can scan quickly, with every fact on it confirmed by the owner.
3. Selected products shown in 3D that is accurate to the real product.
4. An inquiry path that works, says honestly what happens, and collects as little as possible.
5. A phone version designed on purpose, not a shrunken desktop.
6. WCAG 2.2 AA accessibility and fast loading on ordinary phones.

**Non-goals**

- Cart, checkout, payment, prices, stock levels, customer accounts.
- A content management system. Content lives in files in the repository.
- A blog, a store locator, more than one language, analytics or tracking scripts. Any of these can be added later if the owner asks.

**Anti-goals: these would make the site a failure even if it works**

- Showing a product, flavor, claim or badge that MITIN has not confirmed.
- 3D that invents any part of a package, such as the back of a can nobody has photographed.
- Motion that gets in a buyer's way, or that cannot be turned off.
- A form that looks as if it sent a message when it did not.
- Anything that costs money or could start charging later.
- A design that repeats the old MITIN sites or imitates Apple's.

## 3. Approaches considered

### Design direction

Three concept prototypes were built and shown to the owner.

| | Concept | What it trades off |
|---|---|---|
| A | **Spotlight.** A dark stage, one lit can, a very large headline behind it. | Most cinematic and kindest to small photos. Dark pages suit long product lists less well, and the can covers part of the headline. |
| B | **Daylight Gallery.** Light painted rooms. The can stands on a plinth. The room repaints when the series changes. | Calmest and easiest for buyers to read. Least spectacle; small photos are less hidden on a light wall. |
| C | **Pop Supply.** Bright color fields, sticker labels, big condensed lettering. | Most energy and closest to the products' own character. Least elegant, and crowded on small phones. |

**Chosen: B.** The director recommended A; the owner chose B. A and C are kept as records and are not developed further. B's prototype is the visual reference for everything below: `design/concepts/round-1/daylight-gallery/`.

### How it gets built

| | Approach | What it trades off |
|---|---|---|
| 1 | **Next.js, exported as plain files.** | Named in the owner's brief as a possible tool. Moving between pages does not reload the page, so the room color and the can can carry over. Ships more script than option 2. Its pages expect to live at a fixed web address, which may make private previews awkward. |
| 2 | **Astro.** | Lightest pages, and it prepares pictures during the build. Pages are plain files that work at any address. Keeping the room and the can alive between pages uses its page-transition feature. The brief does not name it. |
| 3 | Hand-written files, as the prototype is. | No tools to install. Does not scale to about 40 pages that share parts and product data. Dropped. |

**Decided by the owner on 31 December 2026: test options 1 and 2, then choose.** The same tiny throwaway test is built in each: the hero room with the can viewer, and one series page. The choice is made on these results, in this order:

1. Does the multi-page build open correctly as a private preview page, with working links and a saved inquiry list?
2. Does the room color carry cleanly from one page to the next?
3. How heavy is a catalog-style page (script and total weight)?
4. How much work is the picture preparation?

If the two are close, Next.js is used, because the brief names it. The result and the choice are reported to the owner before any real page is built. The test code is thrown away.

**Result, 31 December 2026: Astro.** The two were not close.

| Measure | Next.js 16.5.3 | Astro 7.5.5 |
|---|---|---|
| Opens as a private preview page | Refused as built. Works only after three layers of unsupported changes to the built files | Yes, as built |
| Room color carries between pages | Yes | Yes |
| Products page, script (compressed) | 141 KB | 5.8 KB |
| Products page, total | 700 KB | 233 KB |
| Home page, total | 1.45 MB | 942 KB |
| Picture preparation | None in this kind of build; needs its own script | Built in |

Both were checked by the director in the private page viewer. Known costs of Astro: interactive parts are plain scripts that must be started and stopped on each page change, and the package audit reports findings in one build-time tool under Astro, to be followed up in the security review. Details: `spikes/tool-test/` on the working machine and the vault's stack note.

## 4. The design

### 4.1 The idea

The site is a gallery in daylight. Each product series is an exhibit in a painted room.

- **The room.** A flat wall color taken from the series, with a soft patch of window light on it.
- **The plinth.** The product stands on a plain block. The block carries the controls for that product: the design thumbnails and the series switcher.
- **The placard.** A small card beside the product, joined to it by a thin line, states the facts: brand, series, flavor, size, origin, case size.
- **The wall lettering.** The series name appears very large on the wall behind the product.
- **The repaint.** Changing the series changes the wall color, the lettering, the can, the placard and the thumbnails together. This is the signature moment. The top bar and the page's other colored areas follow the same room color.

Everything else is quiet: off-white paper, near-black text, one green for actions.

### 4.2 Visual system

**Colors**

| Name | Value | Use |
|---|---|---|
| Paper | `#F4F1EA` | Page background |
| Chalk | `#FBFAF6` | Placards, forms, panels |
| Ink | `#14130F` | Text |
| Graphite | `#5B584F` | Secondary text |
| Line | `#D8D3C6` | Hairlines |
| MITIN Green | `#075543` | Buttons, links, focus ring |

Room colors so far, each with its lettering color:

| Series | Room | Lettering |
|---|---|---|
| Snoopy Pastel | `#C3D2E3` | `#19367B` |
| Line Friends | `#F4E291` | `#7A3F26` |
| Hangyodon | `#B7DADD` | `#0D5566` |
| Kuromi Goth | `#D3C5DF` | `#43264A` |

Every other series gets a room color and a lettering color in the design-system step. Each is chosen by eye from the can's own colors and must pass these checks: Ink on the room at least 7:1, MITIN Green on the room at least 4.5:1, lettering on the room at least 4.5:1, and no two rooms that sit next to each other in a list look alike.

**Type**

- Headlines and series names: Bricolage Grotesque, weight 600, tight spacing.
- Text: Hanken Grotesk, weights 400 to 600. Body text is never smaller than 16 px; placard text never smaller than 15 px.
- Both fonts are free (SIL Open Font License). They are stored with the site, not loaded from Google.

**Shape and space**

- Square corners on rooms, plinths and placards. Slightly rounded buttons.
- Buttons and links are at least 44 px tall on every screen size.
- One spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 144 px.

**The name and logo**

- The site says "MITIN". The top bar shows the logo symbol with "MITIN" set in the headline font.
- The tagline is **MEETING HAPPINESS!**, written exactly so: capitals and exclamation mark. It is the home page's hero headline, and it appears again beside the logo in the footer and on About. (Its place as the hero headline is the director's proposal.)
- The existing full logo artwork reads "MITIN TRADING" and exists only as a small picture. It is not used unless the owner asks (open point 2).

**Pictures**

- Cans: cut-out front photos. Bags and packs: cut-out photos standing on the floor line. KitKat pictures: hung in thin frames, because the available pictures are busy advertising squares.
- No stock photography and no generated product pictures.

### 4.3 Motion

One gesture, used everywhere, played once.

| What | How |
|---|---|
| Text and cards arriving | Rise 24 px and fade in. About 600 ms on the home page, 400 ms or less in the catalog. Not replayed when scrolling back up. |
| Room repaint | All colored layers change together over about 800 ms. |
| Hover and press | 120 to 180 ms. |
| Drawer and menu | In 400 ms, out 280 ms. |
| Can | Turns only when the visitor drags it or picks a design. It never drifts by itself. |
| Scrolling | The browser's own scrolling everywhere. No smoothing layer, no snapping, no hijacking. |

- **One scroll-locked scene on the whole site,** on the home page (section 4.4). None on catalog, series, form or text pages. It has a visible "Skip" link.
- **Moving between pages:** the room color carries over and the content cross-fades in 300 ms or less.
- **Reduced motion** is its own designed version: the scroll-locked scene becomes stacked still pictures with the same words, reveals appear at once, and the repaint becomes an instant change.
- The exact curves and timings are tuned in the design-system step, starting from the motion note in the vault.

### 4.4 Pages

| Page | Address | What is on it |
|---|---|---|
| Home | `/` | See below |
| Products | `/products` | The whole catalog |
| Sparkling water | `/products/sparkling-water` | High Up series, grouped by character family |
| One High Up series | `/products/sparkling-water/[series]` | One exhibit room |
| KitKat Japan | `/products/kitkat` | Every confirmed edition |
| Ramen | `/products/ramen` | Grouped by brand |
| Brands | `/brands` | Brands the owner confirms MITIN carries |
| About | `/about` | Confirmed company facts only |
| Wholesale | `/wholesale` | How to order, Faire link, inquiry list and form |
| Contact | `/contact` | Email address and a general message form |
| Privacy | `/privacy` | Plain-language notice naming every service that handles form data |
| Not found | | A helpful way back |

- KitKat and ramen items have no page of their own at launch. Too little is known about each one; the category page shows everything known.
- There is no BTS Coffee page until the owner confirms the product (open point 4).
- Old addresses on the current site are redirected at launch. The list is in the vault's site map note.

**Home, top to bottom**

1. **Hero room.** The tagline as the headline, one sentence about what MITIN does, two actions ("Start an inquiry", "Browse the range"). The can on its plinth with design thumbnails and a switcher for four to six hero series. The placard.
2. **The exhibit.** The one scroll-locked scene. The can moves to the center, the series name rises as wall lettering, and three short captions follow: flavor; size and origin; number of designs.
3. **The collection.** Three exhibits leading to the three categories: cans on a floor line, KitKat in frames, ramen packs standing.
4. **Showcase.** One series with four cans side by side. Choosing a can recolors the room.
5. **Brands.** Confirmed brand names only.
6. **Wholesale invitation.** A carton picture, the inquiry action and the Faire link.
7. **Footer.** Navigation, email, Faire, the trademark notice for character names, privacy link.

**Products and the category pages**

- A short introduction, then category tabs: All, High Up, KitKat Japan, Ramen.
- Two views of the same list: "Explore" (picture cards) and "Buyer list" (dense rows: name, flavor, size, case size, add button).
- High Up is listed by series, not as about 80 single cans. A series card shows all its designs.
- Every card and row has "Add to inquiry list".
- These pages are deliberately quiet: no video, no 3D, no scroll-locked scenes.

**A High Up series page**

- The room in that series' color, the can in 3D on its plinth with its three or four designs, and the placard.
- Below: the lineup photo of all designs, the carton if a picture exists, "Add this series to the inquiry list", and links to the previous and next series.

*One page layout, three states (the director's call).* Today 10 of the 21 series have a clean cut-out of every design. Adding six cut-outs that were recovered from the live site makes 13.

| The series has | The room shows |
|---|---|
| A clean cut-out of every design | The 3D can, with a thumbnail for every design |
| Clean cut-outs of some designs | The 3D can for those designs. Each other design gets a thumbnail too, and choosing it shows a still picture cut from the lineup photo in place of the 3D can |
| No clean cut-out, but a good lineup photo | The lineup photo on the plinth. No 3D and no design thumbnails |
| No usable picture | No series page. The series appears in lists as a placard without a picture (rule 6 in section 4.9) |

- No picture is repaired by repainting. Re-cutting from a larger original, removing a background and cleaning an edge are allowed. Anything that would redraw artwork is not.
- A series moves up this table when the owner sends better photos. No layout change is needed.

### 4.5 Navigation and the inquiry list

- **Top bar:** logo, Products, Brands, About, Wholesale, "Inquiry list" with a count, and a "Start an inquiry" button. It takes the current room color.
- **Phone:** logo, "List" with a count, and "Menu". The menu is a full-screen sheet with large links.
- **Inquiry list:** a drawer that opens from any page. It holds series and products the visitor has added. It is kept in the visitor's own browser, so it survives moving between pages and coming back later. No account, no cookies, nothing sent anywhere until the visitor sends the form.
- **One line on the list is one catalog entry:** a High Up series, or one KitKat or ramen entry as the owner confirms it. An entry that covers several products stays one line until the owner splits it. No quantities. *(This is the director's call. Asked how stores order, the owner said to check MITIN's Faire page. Faire's robot check refused it again on 31 December 2026. The only evidence so far is one Faire listing found through a search engine: a High Up series sold as one box of 24. See open point 7.)*

### 4.6 Products in 3D

**At launch: the front-photo can.** The can is a 3D shape built from the outline of a real front photo, with that photo as its label. It turns about 30° each way when dragged and no further, because the back has never been photographed. This viewer exists and works in the prototype (`design/concepts/round-1/shared/can.js`).

- Used in the home hero, the home exhibit, and every High Up series page whose designs have clean cut-out photos.
- A still picture shows first. The 3D loads afterwards, and only when the viewer is on or near the screen. One viewer per page.
- If the browser cannot do 3D, or the visitor prefers reduced motion, the still picture stays and the design thumbnails still work.
- Buttons do everything that dragging does.

**Later: full models made in Blender.** The owner has approved this list: the High Up 330 ml can (one model reused for every series), Paldo multipacks, the High Up 24-can carton, the OTOKI trio and Shin Ramyun Toomba, and one KitKat bag. A full-turn model replaces the front-photo can product by product, without a redesign. This step waits for three things from the owner: Blender on a connected computer, reference material (flat label files and measured sizes, or photos from every side), and written permission to show licensed characters in 3D. Packs and cartons will be rendered pictures or short clips, not live 3D.

### 4.7 Inquiry and contact

- **Recipient:** customerservice@mitinusa.com, as the owner confirmed.
- **"Write to us" section.** Contact, Wholesale and the footer each show the address as a link that opens the visitor's email app, with a button to copy the address. The owner asked for this.
- **One form, two uses.** On Wholesale it carries the inquiry list. On Contact it is a general message.
- **Fields, unless the owner says otherwise:** name, business name, email, message. Nothing else is required.
- **Honesty rules:** "sent" appears only after the message really was delivered. If sending fails, or before a form service is connected, the page says so and shows the email address instead. The email address and the Faire link are always visible.
- **Spam protection:** a hidden trap field and a time check first. A third-party check only if those prove too weak.
- **Two ways to send. The owner chose: way 1 at launch, way 2 later.**
  1. *Send by email.* A button opens the visitor's own email app with the address, a subject and the inquiry list already filled in. A second button copies the same text. The page says plainly that this opens the visitor's email app; it never says "sent". This way needs no service and no account.
  2. *Send from this page.* The message goes through a form service and the page confirms delivery. If sending fails, the page offers way 1.
- **The site launches with way 1.** Way 2 is added later, when the owner has said where the domain and company email are managed and has approved a free form service (open point 5).

### 4.8 The phone version

- Same sections in the same order, with their own layout.
- In the hero, the can stands left with the placard beside it, and the plinth becomes a full-width shelf holding the thumbnails and switcher.
- In the exhibit, captions change in one fixed place instead of passing over the can.
- Lists of exhibits become sideways rows that the visitor swipes, with visible previous and next buttons.

### 4.9 Content and truth rules

1. Only products the owner has confirmed appear on the public site. Everything else stays in the project files, marked "hold".
2. Names, flavors and spellings are shown exactly as the owner confirms them. Where the owner has not decided, the wording printed on the package is used.
3. A fact that is not known is left out. The public site never shows a placeholder such as "to confirm".
4. No prices, stock levels, reviews, awards, badges, statistics or exclusivity claims unless the owner supplies them in writing.
5. Character and franchise names appear only as product names, with a trademark notice in the footer.
6. Every picture on the public site is one the owner has confirmed MITIN may publish. Pictures are cleared separately from products. A confirmed product whose picture is not cleared still appears, as a placard without a picture: brand, name and the known facts, set in type. A category never disappears because of its pictures.
7. Every headline and sentence is a draft until the owner approves it.

### 4.10 Quality targets

**Accessibility**

- WCAG 2.2 AA.
- Everything works by keyboard, with a visible focus ring.
- Every page works with scripts off for reading and navigation.
- Screen-reader text for every product picture and for the 3D viewer.

**Speed**

| Measure | Target |
|---|---|
| Catalog page, total weight | 2.5 MB on desktop, 1.5 MB on a phone |
| Home page, before scrolling | 2.0 MB on desktop, 1.2 MB on a phone |
| Home page, total weight | 8 MB on desktop, 4 MB on a phone |
| Largest picture shown | Within 2.5 seconds on an ordinary phone |
| Layout shift | Below 0.1 |
| Response to a tap | Within 200 ms |

**Search**

- A proper title and description on every page, a sitemap, structured data for the company and for products (without prices), and redirects from the old addresses.

**Privacy and security**

- No analytics, no advertising or social scripts, no outside fonts.
- The form collects only the fields in 4.7.
- No secrets in the repository.

### 4.11 When content is missing

Nothing is confirmed today, so every section must cope with less content than the prototype shows. These are the director's calls.

- A category with no confirmed product is left out of the menu, the tabs and the home page.
- The hero switcher works with one to six series. With one series there is no switcher.
- The home showcase is left out unless a series has at least three cleared cut-outs.
- The Brands page is left out if fewer than two brands are confirmed. The brands are then named on About.
- **Before launch is proposed to the owner, the site needs at least:** one category with confirmed products, About text and headlines the owner has approved, a privacy notice the owner has read (including the legal name), and a working way to send an inquiry.
- Launch can happen in stages. Categories appear as the owner confirms them.

## 5. Order of work and review points

The owner sees a private preview at each review point. Previews are private pages that only the owner can open, as the concepts were. Nothing goes on the public web, and no preview address on a hosting service is created, without the owner's explicit approval.

1. **Tool test. Done 31 December 2026; Astro chosen (section 3).** The smallest possible build, made once in Next.js and once in Astro: the hero room with the can viewer, and one series page. It must show three things: the tools work together, the room color carries from one page to the next, and the multi-page build opens correctly as a private page with working links and a saved inquiry list. Redirects and server headers cannot be shown in a private page; they are tested on the working machine.
2. **Design system.** Colors (including a room for every series), type, spacing, components, motion values. Saved in the project and in the vault. *Owner review.*
3. **First pages.** Home, one High Up series page, Products. *Owner review.*
4. **Remaining pages** and the inquiry path.
5. **Motion pass** for the whole site, with the front-photo can.
6. **Testing** of every page, interaction and screen size.
7. **Two refinement passes,** each with real improvements. *Owner review after each.*
8. **Final review** with screenshots, test results, known limits and a deployment plan.

**The Blender models are a second track.** It starts when its three inputs arrive (section 4.6) and does not hold up steps 1 to 8. Each finished model replaces a front-photo can. The owner may approve launch before the models exist. The project as the brief defines it is complete only when the approved models are delivered, or the owner says to stop.

## 6. Technical approach

This section is for the builder.

**Tools and versions**

| Part | Version |
|---|---|
| Node.js | 22.24 or later (Astro 7.5.5 needs at least 22.23.4) |
| Astro, static output, with its client router for page changes | 7.5.5 |
| React | Not used at launch. Added only inside an interactive part that needs it |
| TypeScript | The version Astro 7.5.5 supports, with `astro check` for type checking |
| three | 0.187.0 |
| GSAP with ScrollTrigger | 3.15.1, used only for the one scroll-locked scene |
| Styling | Plain CSS scoped to each component, and CSS custom properties |
| Tests | The Playwright already on the machine, axe-core, Lighthouse |

- The framework was chosen by the tool test in section 3.
- The preview build is a mode of the same project (`PORTABLE=1`): every address relative, every link naming a real file, and no file or folder name starting with `_`, because the private page viewer refuses those.

- React Three Fiber and drei are **not** added at launch. The front-photo viewer is plain three.js and is wrapped in one client component. They are added when the first Blender model needs a full-turn viewer.
- No smooth-scrolling library.
- These versions were chosen from published compatibility notes and have not yet been run together; step 1 exists to check that. If a version has to change, record why in the vault's stack note.
- All packages are free and are installed inside the project folder only. The owner approved this for the tool test on 31 December 2026.

**Structure**

- `content/`: product, series and brand data as typed files, one record per series or product. Each record has: id, category, brand, family, name, flavor, size, case size, origin, pictures, designs, room color, lettering color, status (`confirmed` or `hold`) and the source of each fact. Each picture has its own status (`cleared` or `hold`) and a kind (cut-out, lineup, carton, framed).
- The public build includes only `confirmed` records. A preview build may also show unconfirmed ones, each with a visible "to confirm" tag, for the owner's review only.
- `public/`: pictures prepared by a build script from the cut-out files, in AVIF and WebP at one and two times size.
- Pictures enter the repository only when the owner has confirmed they may be published. Until then, previews are built from the held picture set on the working machine.
- The room color is a pair of CSS custom properties set on the page's root element and animated with `@property`. It is the only global visual state.
- The inquiry list is kept in `localStorage` behind one small module, with a version number in the saved data so its shape can change later. The form talks to the delivery service through one function, so the service can be swapped.
- The 3D viewer keeps the prototype's contract: a still picture first, the script loaded on demand, one WebGL context per page, a fallback when WebGL is missing, and scripted turns within 20°.
- Output is a folder of plain files that any static host can serve, with a headers file and a redirects file. The front-runner host is Cloudflare's free plan; no account exists and none is created without the owner's approval.

**Checks that must pass before any review**

- No `hold` record and no placeholder text in a public build.
- Every picture referenced exists; every series has a room color that passes the contrast rules in 4.2.
- Playwright runs at 1440, 1024, 768, 390 and 360 px wide, in a short laptop window (about 600 px tall), with reduced motion, with scripts off, and with WebGL off.
- No sideways scrolling, no console errors, no axe violations at AA.
- Weight and speed targets in 4.10 are measured, not assumed.

## 7. Decisions and open points

**Decided by the owner**

- Direction B, Daylight Gallery.
- The site name is "MITIN". The tagline is "MEETING HAPPINESS!".
- The 3D product list in 4.6.
- Inquiries go to customerservice@mitinusa.com. The site launches with "send by email"; a direct form comes later. Every contact place has a "Write to us" section.
- Next.js and Astro are both tested, then one is chosen. (Done: Astro. Section 3.)
- No cart, checkout, prices or stock. $0.00 budget. No deployment without approval.

**The director's calls, for the owner to confirm with this document**

- No smooth-scrolling library; React Three Fiber added only when the first Blender model arrives.
- The tagline is the hero headline.
- One line on the inquiry list is one series or product, with no quantity.
- One scroll-locked scene on the whole site.
- KitKat and ramen items have no page of their own at launch.
- A series page has one layout with three states, depending on which pictures exist (section 4.4).
- A confirmed product without a cleared picture appears as a placard without a picture (section 4.9).
- Sections with too little confirmed content are left out (section 4.11).
- Two ways to send an inquiry; the email-app way must work before launch (section 4.7).
- The Blender models are a second track that does not hold up the site (section 5).
- Fonts stored with the site; no analytics.
- The repository stays public. Research notes, question logs, the original brief, original image downloads and screenshots stay out of it. Product pictures go in only when confirmed for publication.

**Open, each with what happens if it stays open**

1. **The current product list.** Until the owner sends it, previews use the products named on the current site and nothing is treated as confirmed.
2. **The logo.** No sharp or vector logo file exists. Until the owner sends one, the logo is the symbol from the existing small picture with "MITIN" in type.
3. **Permission for licensed characters.** Until confirmed in writing, character cans appear only as faithful product pictures and front-photo 3D, as on the current site, and no Blender model of them is made.
4. **BTS Coffee.** No page until the owner confirms the product and supplies pictures.
5. **Where the domain and company email are managed.** Needed only for the direct form (way 2). Until answered, the site uses "send by email".
6. **The company's legal name, and whether to show an address, phone or hours.** Until answered, the footer shows "MITIN", the email address and the Faire link only.
7. **How stores order.** By series or by single design, and with or without quantities. Faire could not be opened to check. Until the owner sends screenshots of the Faire page or says otherwise, one line on the inquiry list is one series or product, with no quantity.
8. **Whether MITIN may publish the KitKat pictures.** They look like the maker's advertising pictures. Until confirmed, KitKat items appear as placards without pictures.

## 8. Left to the builder

- File and component names, and how the content files are validated.
- The exact reveal curves and the scroll-locked scene's length, within section 4.3.
- Whether the can stays alive while moving from a list to its series page, or is recreated.
- Picture sizes and compression settings, within the weight targets.
- The test layout and the choice of small helper libraries, keeping dependencies few.
