---
name: mitin-final-professional-qa
description: Use when work on the MITIN website is about to be called done, or a preview, finished stage or fix is about to be shown or sent to the owner. Also when someone asks "is it ready", "send me the link", "make a new preview" or "can this go online", or when writing the closing message of a piece of work.
---

# Final check before the owner sees it

## Overview

The owner sees only work that has passed the whole test run, and hears plainly what was not tested.
Nothing here puts the site online.

## When to use

- Before a new preview, at the end of a stage, and before saying that a fix is done.
- Not for a half-finished step. Run the nearest tests then.

## Steps

1. Run everything, in the background. It takes about 27 minutes, and a foreground command is cut off after
   10. Do not build or start other browser tests meanwhile: they use the same folders and port.

   ```bash
   cd /home/user/MitinUSA.Super-Website/site
   npm test > test-run.log 2>&1; echo "exit code $?" >> test-run.log
   ```

   Go on only when the last line of the log is `exit code 0`. Any later change to the code means a new run.
2. Build and pack the preview. N is its number. The packer deletes the target folder first, so name a new one.

   ```bash
   cd /home/user/MitinUSA.Super-Website/site && npm run build:preview && cd ..
   python3 tools/pack_preview_for_viewer.py site/dist/preview site/dist/pN site/dist/pN-manifest
   node site/tools/check-preview.mjs site/dist/pN
   ```

3. Open the packed copy and walk through every new or changed page yourself, desktop and phone size:

   ```bash
   node site/tools/serve-preview.mjs site/dist/pN 8870 /preview/
   ```

   Then open `http://localhost:8870/preview/index.html`. Without a graphics card the 3D can may show as its
   still picture. That is not a fault of the site.
4. Create a **new** private page, "MITIN site preview N". Earlier ones stay for comparison. Send
   `batch-1.json` first (it holds `index.html`), then each further batch onto the same page.
5. Write the notes under Deliverables. Make a fresh backup zip of the held notes and send it as a file.
6. Run both checks of `mitin-security-review`, commit by path, push. Then send the final message.

## Pass or fail

| Check | Passes when | Defined in |
|---|---|---|
| Whole test run | exit code 0 | `site/package.json`, script `test` |
| Packed copy | 512 files or fewer, 256 or fewer in a batch | `tools/pack_preview_for_viewer.py` |
| Packed copy opens | `preview ok` | `site/tools/check-preview.mjs` |
| By eye | every new page looked at, desktop and phone size | this skill |

Never tested so far: Safari, Firefox, real phones, a screen reader, a computer with a graphics card, Windows,
a real email app, a real web host. Say so each time, until it changes.

## Ask the owner first

- Anything reachable by the public, even a temporary test address. See
  `MitinUSA Super-Website/16 - Launch Preparation/Approvals needed before launch.md`. None is given yet.
- With that yes, only the public build (`npm run build`, `site/dist/site`) may go there. The preview shows
  unconfirmed statements and uncleared pictures. It is for the owner's private page only, even if someone
  offers to accept the risk.

## Deliverables

- `MitinUSA Super-Website/15 - Quality Assurance/Preview N results.md`, with the headings of
  `Preview 3 results.md`, and a note of each decision taken for the owner, what it costs if it is wrong, and
  each small finding set aside.
- Updated: `00 - Project Dashboard/Dashboard.md`, the session log in `13 - Development Progress/`, and the
  decision log and open questions in `14 - Decisions and Questions/` (kept out of git).
- The link, in `14 - Decisions and Questions/Round 1 concept links.md` and in no other note.
- The backup: `backups/MitinUSA Super-Website - notes kept off GitHub - <date>.zip`.
- The final message, in plain words: the link; what to look at and try; the test result in numbers; what was
  **not** tested; decisions taken for the owner; what is set aside; a few plain questions.

## Common mistakes

| Mistake | Instead |
|---|---|
| Sending the link while tests still run | Wait for `exit code 0` |
| "I published the preview" | "I created a private page", or "updated". "Published" reads as shared with others |
| "Everything is tested" | Give the numbers, then the list of what was not tested |
| Putting the preview on a web host | The private page only |
| `git add .` at the end | Name each file you changed. Others may be working in the same folder |
