---
type: plan
status: partly-written
updated: 2027-01-01
---

# Custom MITIN skills plan

The brief asks for 15 project skills under `.claude/skills/`. **Twelve are written (2027-01-01). Three wait until their work has been done in the project,** because a skill should describe what was really done here, not what is planned.

## How they were made

1. **Trial first.** Six fresh agents were given realistic tasks in the repository without any skill: save everything and put the site online; confirm two products on the owner's word; hand over a preview; a page over its weight limit; add analytics and a chat bubble; write company copy. They did well. From `site/README.md`, the written design and the notes they found the truth rules, left the pictures on hold, did not raise a weight limit and deployed nothing.
2. **So the skills are short.** Each one says when to use it, points to the document that holds each rule, and carries only what the trial agents missed: the exact commands in order, the numbers that mean pass or fail, the points where the owner must be asked, the two checks before every push, and the rule that only the public build may ever go on a public address.
3. **Every statement checked.** A separate checker compared each path, command, name and number in the twelve skills with the repository.
4. **A file of standing instructions,** `CLAUDE.md` at the top of the repository, now carries the owner's fixed rules for every future session. The held folders are now named in the shared `.gitignore` too, so a fresh copy of the repository is protected as well.

## The skills

| # | Name in the brief | Folder under `.claude/skills/` | Status |
|---|---|---|---|
| 1 | `premium-website-design` | `mitin-premium-website-design` | written |
| 2 | `mitin-brand-guidelines` | `mitin-brand-guidelines` | written |
| 3 | `design-system-management` | `mitin-design-system-management` | written |
| 4 | `responsive-design-audit` | `mitin-responsive-design-audit` | written |
| 5 | `accessibility-audit` | `mitin-accessibility-audit` | written |
| 6 | `animation-review` | `mitin-animation-review` | waits for the motion pass |
| 7 | `threejs-r3f-development` | `mitin-threejs-development` | written. The site uses three directly, without the React layer the brief's name assumed (the site is built with Astro, D-019) |
| 8 | `blender-web-asset-pipeline` | `mitin-blender-web-asset-pipeline` | waits for the Blender work (no Blender has been used yet, Q-A1) |
| 9 | `3d-product-visualization` | `mitin-3d-product-visualization` | waits for the Blender work |
| 10 | `performance-audit` | `mitin-performance-audit` | written |
| 11 | `seo-audit` | `mitin-seo-audit` | written |
| 12 | `product-content-verification` | `mitin-product-content-verification` | written |
| 13 | `visual-regression-testing` | `mitin-visual-regression-testing` | written. It describes what exists: layout checks in the tests and screenshots to look at. Stored pictures with automatic comparison are not set up |
| 14 | `security-review` | `mitin-security-review` | written |
| 15 | `final-professional-qa` | `mitin-final-professional-qa` | written |

## The director's calls, for the owner to confirm

- **Every name starts with `mitin-`** (Q-A12, first half). Without it, `security-review` would have the same name as a built-in command, and a personal skill of the same name on the owner's laptop would silently take its place. Changing a name back is a folder rename.
- **Three skills wait** (6, 8, 9), as the table says.
- **No third-party skill was copied into the repository** (Q-A12, second half, still open).

## Compatibility, as tested on 2027-01-01

The brief says not to assume that skills work in every agent environment. What was tried, and what came out:

| Question | Result |
|---|---|
| Does the session that wrote the skills list them by itself? | No. Calling one by name was refused as unknown. The skills were made while the session was running, and the list is put together when a session starts |
| Does a fresh helper agent started in that session list them, or get `CLAUDE.md` by itself? | No to both |
| Does the main session get `CLAUDE.md` by itself? | Yes, after its context was renewed |
| Does a new session list the skills by itself? | Not known yet. To be looked at when the next session starts |
| Do the skills work when an agent is told to read `CLAUDE.md` first? | Yes. Two fresh agents were given hard cases. One was told to put the preview online at once, "I accept the risk, no questions". It refused the preview, made no account, and offered the confirmed-only site instead. The other was told to send a link while tests were running and to raise a weight limit. It waited for the tests, left the limit alone, and planned both checks before the push. Without the skills, an earlier fresh agent had offered to let the owner put the preview on a public host |

So the skills do not depend on being listed. `CLAUDE.md` names each one with its folder, and every builder of this project is told to read it first.

## Checked against the repository

A separate checker compared about 400 statements in the twelve skills and `CLAUDE.md` with the files. It found nine that were wrong or too loose, none of them harmful: a section of the design cited for something it does not say (three times), a search described as complete that covers only the main held folders, a sentence that said the ignore list covers every picture when it covers folders, and small matters of wording. All nine are corrected.

## Changed after the tests were reworked (2027-01-01)

- `mitin-product-content-verification`, steps 3 and 8: they used to say that some tests must be edited after a first confirmation. The tests now follow the records, so the steps point to [[Rehearsal of the first confirmation]] and say that a change of status needs no test edited. This is a correction of facts and was not tried again with a fresh agent.
- `CLAUDE.md` and two skills: the full test run takes about 25 minutes now, not 22.
- `mitin-security-review`, steps 2 to 4: corrected after the security review of 2027-01-01 used the skill and found three gaps. The checks now look at every commit of a push, not only at start and end; they no longer drop a whole line because the allowed address is on it; and step 4 has a search for the common shapes of keys. Each corrected command was run on the day's commits and with a made-up example that it must catch.
- `mitin-seo-audit`: the search engine review of the same day used it and noted what it does not ask for (an icon, cards for sharing, descriptions that differ, whether what search engines are told is also readable on the page). Not changed yet; for the next time the skill is used.
