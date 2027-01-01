---
name: mitin-security-review
description: Use when about to commit or push in the MITIN repository, and for any change that touches scripts, security headers, links to other sites, forms, dependencies, cookies, trackers, embeds, keys or passwords. Also when a file might hold private notes, pictures, email addresses or other material that must not reach a public repository, or when a Content-Security-Policy error appears.
---

# Security and privacy review

## Overview

The repository is public and the site loads nothing from anyone else. A push cannot be taken back, so look first.

## When to use

- Before every push, also of notes only, and when a script, form, link, header or package changes.
- Not for whether a product or picture is confirmed: see `mitin-product-content-verification`.

## Steps

1. Stage by path, only files you changed yourself, and read what is staged:

   ```bash
   cd /home/user/MitinUSA.Super-Website
   git add path/to/your-file && git diff --cached --stat
   ```

2. After the commit, look for held files in git: in the files as they are now, and in every commit that is about to be pushed. Both must print nothing. They cover the main held folders and every picture; `.gitignore` is the full list:

   ```bash
   git fetch origin claude/sweet-bell-yaddwa
   HELD="^(research_notes/|reports/|MitinUSA Super-Website/(02 - |03 - |04 - |14 - )|design/source-originals/|design/concepts/round-1/assets/|backups/|spikes/)|Master Prompt \(verbatim\)|/screenshots/|site/src/pictures/|site/dist/|site/shots/|site/\.fixture/|node_modules/|\.(png|jpe?g|webp|avif|gif|zip|pem|key)$"
   git ls-files | sort -u | grep -E "$HELD"
   git log --name-only --format= origin/claude/sweet-bell-yaddwa..HEAD | sort -u | grep -E "$HELD"
   ```

3. Search every line added by every commit of the push, and every commit message, for any email address other than customerservice@mitinusa.com, any path under `/tmp`, and any name of an AI model or AI company. Put those names in place of the angle brackets. The first command takes the allowed address out of a line and still shows the rest of it:

   ```bash
   TERMS="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}|/tmp/|<names of AI models and AI companies>"
   git log -p --format= origin/claude/sweet-bell-yaddwa..HEAD | grep -E "^\+" | sed 's/customerservice@mitinusa\.com//g' | grep -inE "$TERMS"
   git log --format=%B origin/claude/sweet-bell-yaddwa..HEAD | grep -vE "^(Co-Authored-By|Claude-Session): " | grep -inE "$TERMS"
   ```

   Known harmless: the made-up address in `site/tests/unit/host-files.test.ts`, the viewer's meta tag name in
   `tools/pack_preview_for_viewer.py`, the lines of this skill, and the folder name `.claude/`, the file name
   `CLAUDE.md` and the branch name wherever they are written. Look at every other hit. A fault that one commit
   added and a later one took out is still pushed: these commands show it, a comparison of start and end would not.
4. Search the same lines for keys, tokens and passwords. It must print nothing, and a made-up word such as
   "password" in a test is the only excuse. Then read what is left with your own eyes: a password written as an
   ordinary word has no shape to search for.

   ```bash
   git log -p --format= origin/claude/sweet-bell-yaddwa..HEAD | grep -E "^\+" | grep -nE -e "-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-[A-Za-z0-9_-]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35}|://[^/ :@]+:[^/ @]+@|(password|passwd|secret|token|api[_-]?key)[\"' ]*[:=] *[\"'][^\"']{6,}"
   ```

   Once in a while, and after any change to `site/package.json`, list the known weak packages: `cd site && npm audit`.
   It only reads. Never run `npm audit fix`: today it would put an old building tool in place of the current one.
5. If the site changed, test the headers and that nothing comes from another website:

   ```bash
   cd site
   npx playwright test tests/e2e/host.spec.ts tests/e2e/matrix.spec.ts --project=desktop --project=phone
   ```

6. Take a hit out of the commit it is in, not only out of the newest. If it was pushed already, tell the owner.
7. `git push origin claude/sweet-bell-yaddwa`. Never force, and no pull request unless the owner asks.

**What is held back, and why.** Research, decisions and the owner's brief are private, and the
pictures are not cleared. `.gitignore` names the folders. They reach the owner as a backup zip. Never use
`git add -f` on them.

**How the headers are made.** `site/tools/write-host-files.mjs` reads the finished pages and writes
`_headers` in the words of `site/tools/host-files.mjs`. The policy allows the site's own files and each inline
script by its hash. To change it, edit `host-files.mjs` and build again, never `_headers` by hand. It refuses
files from other websites: they would show those sites who visits, and make the Privacy text untrue.

## Pass or fail

| Check | Passes when | Defined in |
|---|---|---|
| Other websites | no request leaves the site (`outside` is empty) | `site/tests/e2e/matrix.spec.ts` |
| Headers | no page does what its policy refuses; a foreign script does not run | `site/tests/e2e/host.spec.ts` |
| Header line | 2,000 characters or fewer | `LONGEST_LINE` in `site/tools/host-files.mjs` |
| Links out | only Faire and email, in the preview | `site/tools/check-preview.mjs` |

Automatic searches for secrets and for weak packages: Not set up in this project yet.

## Ask the owner first

- Any third-party script, cookie, tracker, embed, form service or new package. What a visitor's browser would load also
  changes the Privacy texts (`site/src/content/texts/privacy-*.json`), which the owner confirms.
- `Strict-Transport-Security`: left out on purpose, see `site/README.md`, "Open points".

## Deliverables

- In the hand-over: the result of both searches, every hit explained.
- A test in `site/tests/unit/host-files.test.ts` for any change to a header.

## Common mistakes

| Mistake | Instead |
|---|---|
| `git add -A` or `git add .` | Stage by path. Another worker's unfinished files may be there |
| Loosening the policy to silence an error | Find what the page does that it should not |
| Deleting a private file in a second commit | It is still in the history. Fix the first commit before the push |
