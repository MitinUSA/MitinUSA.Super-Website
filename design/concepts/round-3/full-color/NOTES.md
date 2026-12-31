# Full Color: notes on the mock-up

Serve this folder over http and open `index.html`. Add `?strength=bold` to the address to start in Bold.

## What changed from the round 2 mock-up

- Every wall takes its color from `palette.css`, through `data-room` (a product) or a `.c-*` class (a wall that belongs to no product). The pale colors in `style.css` and `main.js` are gone. All five color roles are registered, so a change of series animates wall, text, lettering, light and shadow together.
- White replaces Paper. Fonts are local. Nothing is requested from another host.
- First screen: one wall, the can in the middle, the tagline above and behind it, facts at the lower left, the sentence and actions at the lower right. The box under the can, the white placard, its pointer lines and the window-light pattern are gone.
- Exhibit scene: the series name replaces the tagline in the same place; captions are plain text on the wall.
- Tiles: cans are cut one by one from the lineup photos (`LINEUPS` in `main.js`) so they can overlap and fill the tile.
- Showcase, catalog invitation, wholesale invitation, footer, series page, Products, Wholesale, About, Contact, drawer and phone menu follow the brief.
- The fade-up on scroll is removed everywhere. Only the exhibit scene moves with the scroll.
- The strength switch is at the bottom left. It stores nothing. (The inquiry list still uses the browser's storage, as in round 2.)

## Choices where the brief left room

- Wall families for walls without a product: showcase Tokyo aqua, London tangerine, Hawaii yellow, New York periwinkle; catalog invitation green; wholesale (Home and page) yellow, because the carton is purple; About pink; KitKat tile yellow; ramen tile violet. Contact uses the Hangyodon wall and cans instead of Snoopy Pastel, so that it differs from Wholesale.
- "The catalog" on Home, which the brief does not mention, became a wall so that Home has no long white stretch.
- The carton on a series page stands on its own small wall in a contrasting family. In lists, Kuromi Goth is shown by its black can, not the lilac one, which got lost on violet.
- No quieter text tone on walls. In Bold, white on periwinkle and violet has almost no contrast to spare, so weight and size make the difference instead.
- The light behind the can is smaller and weaker in Bold, for the same reason: the white text beside it must stay readable.
- Phone: the row under the dots shows the flavor and "See this series". The company sentence is the first caption of the scroll scene, and the other facts follow there. On phones shorter than 740 px the small designs are hidden on Home to give their height to the can (round 2 did the same below 720 px).
- The dots scroll away with the first screen. In round 2 the series buttons stayed under the can during the scroll scene; the design buttons still do.
- Facts that were joined with middle dots are now rows or are joined with a comma. "Case of 24" is shown as "Case: 24 cans" in the fact tables. No fact was added.
- Wholesale and Contact keep the form in the first screen, on a white panel. The three ways to order moved to a White section below.
- On phones the line "Wording and product facts are drafts" is in the footer only; on wide screens it is in the strip and the footer.
- The page description and the script that keeps typed form fields across a reload were removed during the rework and then put back by the director: the private page viewer needs both.

## Measured

- Can height on the first screen: about 65% of the screen at 1440x900, 59% at 1280x720, 45% at 390x844. It misses the brief's minimum in two cases: windows between 960 and 1130 px wide (47 to 56%, because the small designs must clear the preview strip) and a 320x568 phone (37%).
- The can covers about 16% of the height of the tagline's letters at 1440x900 and 13% at 1280x720, and nothing on a phone.
- No sideways scrolling at 320, 390, 768, 844, 960, 1024, 1280 and 1920 px wide, on Home, a series, Products, Wholesale, About and Contact.
- No page errors and no requests to other hosts in the screenshot runs.
- Keyboard: every stop on the first screen shows a 3 px ring in the wall's text color.

Contrast of the palette (text needs 4.5; lettering is large type and needs 3):

```
family       strength  text/wall  text/floor  lettering/wall
coral        bright       9.48        7.26         4.62
tangerine    bright      10.95        8.46         4.71
yellow       bright      14.41       11.32         5.54
lime         bright      14.13       11.10         5.30
green        bright      12.59        9.80         4.56
aqua         bright      12.28        9.53         4.57
sky          bright      11.18        8.66         4.62
periwinkle   bright       9.82        7.51         4.62
violet       bright       9.81        7.49         4.81
pink         bright       9.60        7.36         4.76
coral        bold         6.04        4.48         3.08
tangerine    bold         7.88        5.97         4.74
yellow       bold        13.17       10.30         5.02
lime         bold        12.06        9.32         4.51
green        bold         8.99        6.83         4.65
aqua         bold         8.73        6.59         4.57
sky          bold         6.47        4.80         4.73
periwinkle   bold         4.81        6.70         4.81
violet       bold         4.68        6.47         4.68
pink         bold         6.03        4.47         3.08
```

The same was measured on rendered pages, including the light behind the can (all ten walls on Home, plus series pages, Wholesale, About and Contact, at three sizes). Lowest results: text 9.4 in Bright and 4.5 in Bold (white on violet, next to the light); lettering 4.5 in Bright and 3.07 in Bold.

On `--floor`, text in Bold coral and pink reaches only 4.47 to 4.48, so no text is set there.

## Known rough edges

- Bold violet and periwinkle: the light (`--soft`) is grayish next to such a strong wall.
- Kuromi Goth has two lilac cans, which stand out less on violet than the two black ones.
- The KitKat pictures are advertising squares with their own backgrounds, so those tiles are busier than the can tiles. Clean cut-outs of the packs would fix this.
- The can photos are about 690 px high and look a little soft at this size on sharp screens.
- The preview strip covers the lower left corner of whatever is behind it while scrolling. It disappears with the preview.
- Pochacco designs 3 and 4 are still pictures, not 3D, as before.
- Full-page screenshots show the scroll scene as a tall empty wall, because the can is pinned to the screen. `exhibit-*` shows it as a visitor sees it.

## Changed by the director after the review

- The page title, the page description and the form-keeping script in `index.html` (see above).
- Small marks under the tagline at some window sizes: they were the tops of the hidden series name showing under the edge of its clip box. The hidden name now sits 200% of its height below its place instead of 125% (`style.css`, and the two places in `main.js` that move it). Checked at 1200x610, 1440x900, 1024x700 and 390x844.
