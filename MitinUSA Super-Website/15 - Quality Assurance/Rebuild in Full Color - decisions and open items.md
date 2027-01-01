---
type: result
status: current
updated: 2027-01-01
---

# Rebuild in Full Color: decisions taken and open items

Written 2027-01-01, when the site had been rebuilt in the look the owner approved on 2026-12-31 ("Full Color", Bright: D-020, D-021) and reviewed as a whole. See also [[Preview 2 results]], [[Design system]] and, for the first build, [[Build 1 decisions and open items]].

This note has three lists:

1. **Decisions the director took during the rebuild**, in the order they were taken, each with what it costs to undo. Nobody asked the owner about these while the rebuild ran, so this list is where they become visible. Tell us any you disagree with.
2. **Small findings that were set aside**, with where each stands now.
3. **Things only the owner can supply or decide.**

## 1. Decisions taken during the rebuild

| # | Decision | Why | Cost to undo |
|---|---|---|---|
| 1 | Every place in the code that checks a wall color was updated, not only the ones the plan listed | The plan's list had missed two | None |
| 2 | The build refuses a series or product that has no wall color | The design says every one has a wall | A new record needs a wall before it builds, which is intended |
| 3 | The style guide no longer shows the stand and the label box | Both left the design | None |
| 4 | The outline around the control the keyboard is on is white on the green footer and on the black preview strip, and black everywhere else | A black outline cannot be seen on dark green | One value |
| 5 | The preview strip at the bottom of a phone keeps its small letters (12 px) | Only the owner's preview has this strip, never the public site. Larger letters made the strip so tall that it covered part of Home | One rule and a taller strip |
| 6 | The soft light behind the can came to the series pages one task later than to Home | That screen was rebuilt in the next task anyway | None |
| 7 | In Home's scroll scene, the very large series name is decoration for the eye. For screen readers, the heading is the series name on the first screen | Before the scene starts, the large letters would otherwise show as stray marks | A small change back |
| 8 | **A product never hides the tail of a letter.** A name with g, j, p, q or y in the line above the product stands clear of it. Other names may still be covered up to a fifth | "Hangyodon" read as "Hanguodon". The sentence was added to the written design (section 4.1) | Such names get a slightly smaller or lower can |
| 9 | In low windows (under 780 px high), the group photo of a photo-only series may be narrower than 70% of the wall | There the window's height is the limit, and the name and the words must stay on the screen | A side-by-side layout for low windows would be a new design |
| 10 | In Home's scroll scene, a name with a letter tail is set about a third smaller than the others (Hangyodon 188 px instead of 273 px at 1440 x 900) | All six series share one can position there, and a readable name matters more than larger letters | A can position for each series in the scene |
| 11 | The phone weight limits must hold on both common kinds of phone screen (two and three dots to a pixel), and the automatic check measures both | The check had measured only the sharper kind, and the other went over the limit on Products | A slower check |
| 12 | On Home, the showcase never takes the wall color of a section next to it (the KitKat Japan wall, the Ramen wall, the wholesale wall) | The first build of this part had three yellow areas close together. The approved mock-up never puts a color next to itself | One setting |
| 13 | The wholesale wall is yellow when no carton picture may be shown | As in the approved mock-up | One value |
| 14 | One small building block was added that the plan had not listed: the one shared way to show a single can out of a group photo | Four places need it | None |
| 15 | The black border around the KitKat Caramel Pudding picture was trimmed from the prepared copy of the picture | It was left over from a screenshot and showed as a thin frame on Home. The original file is untouched | Use the untrimmed copy again (kept in `backups/picture-originals/`) |
| 16 | The phone's "Menu" button is at least 44 px wide (it was 42) | Everything that can be pressed is at least 44 px | Two pixels |
| 17 | How page weight is counted was not changed during the rebuild. Today every file is counted at its full size. A web host sends text files compressed, so a real visitor downloads less | Counting as a host sends would leave room for sharper list pictures on phones, but every phone picture size would have to be set again. It is the first job of the next stage | Phone list pictures stay slightly soft until then |
| 18 | Several small oddities in states the site has not reached were left as they are: an empty band on a public Home with nothing confirmed; the heading "High Up" with nothing under it when every confirmed series is already on the first screen; tiles above and below each other sharing a wall color in the catalog grid | The design asks for a confirmed category before launch, and the neighbour rule is about neighbours in a row. They are settled with the launch states in the next stage | Small changes then |
| 19 | When products are confirmed for the public site, the build stops if two confirmed neighbours share a wall color. Example: with only Kuromi Goth and Sanrio Cups confirmed, both violet, they would stand side by side on Products | That is the neighbour rule doing its work. The build names both and the place. The remedy is in `site/README.md`: give one of the two another wall, or confirm something that stands between them | One of the two gets another wall color at that moment |

## 2. Small findings set aside

**Fixed after the review of the whole rebuild**

- With exactly two series pages, the foot of a series page showed the same series twice, as "Previous" and as "Next". It now shows one wall, "Next".
- The rule that neighbours never share a wall color was checked on the full list of records only. It is now checked in every place where walls stand side by side, in the preview and in the public site.
- A test now fails if gray text or a thin gray line ever stands on a colored wall.
- A test now checks the color of the keyboard outline on the footer and the preview strip.
- A test now fails if a new group photo does not suit the equal columns that the series pages cut it into.
- Leftovers of the old label box in the code and in test names were removed, and color values written twice now come from the one table.
- Noted early and gone by the end: at 960 px wide in a tall window the can on Home was a little smaller than aimed for (54.8% of the height against 56%). The reviewer of the whole rebuild found it put right by the later tasks.

**Still open, on purpose**

| Finding | Where it stands |
|---|---|
| On phones with very sharp screens, pictures in lists are drawn from files with about half the dots the screen could show. They look slightly soft at a close look | The price of the phone weight limit as it is counted today (decision 17). First job of the next stage |
| Narrow windows that are not phones (a small tablet, a narrow desktop window) get the small phone picture files | Same job |
| Home's first screen on a phone is about 8,000 bytes under its limit | Anything added there needs a saving elsewhere. Same job |
| Products on a phone is about 30,000 bytes under its limit | Two or three more products reach it. The catalog needs its own plan before products are added: same job |
| Series pages cut a group photo into equal columns; the tiles use measured positions | Today's photos suit equal columns, and a test now guards that. When new group photos arrive, the series pages move to the measured way |
| The inquiry list panel is 460 px wide; the mock-up has 480 | Kept. A test pins 460 |
| The darker black of a button under the pointer is written in one place, not in the table of colors | Kept. It has one use |
| The type check prints two notes about two older files | Notes, not errors. Kept |
| In a low window (1200 x 610) the first screen shows two of the four facts | Nothing false. The others follow one scroll below |
| If "Hello Kitty 50th Anniversary" became one of the six series on Home's first screen, its long name would make the can too small on a phone | It cannot be one today, because it has no single-can pictures |
| At 320 px wide the can is small and "Browse the range" wraps below the first screen | 320 px is narrower than the smallest width the design names (360 px) |
| The test file for Home has grown to about 1,000 lines | Kept. Its shared helpers were moved out, so a later split is simple |
| A name goes onto two lines slightly more readily than before | A tuning value. The tests with long names cover it |
| The two group photos of the Marvel series look soft | They are about 600 px wide. Needs larger pictures from the owner |
| The check treats the last and the first series as neighbours even in a public site where the series have no page yet and so never meet | It can only stop a build too early, never let a fault through. Narrowed when the launch states are settled in the next stage |
| The round color buttons on Home's first screen are not among the lists the neighbour check looks at | Today's six differ. Another set of six could put two buttons of one color side by side. Added to the check in the next stage |
| Two tests still write out a small piece of code that the others share | Tidying only |
| A group photo with no measured can positions and an unknown number of designs would show only its middle in the small swatch of the buyer list | No record is like that today |

## 3. For the owner

- **Better pictures would help most:** clean pictures of the KitKat packs (the ones we have are advertising squares, and the Cookies & Cream one is blurred), larger pictures of the cans, and larger group photos of the two Marvel series (ours are about 600 px wide and look soft).
- **A look on a real phone.** Everything was tested in one browser engine on this machine. Safari, Firefox, a real phone, a screen reader and a real graphics card have not been tried.
- Everything else that is open is in [[Open questions for the owner]].
