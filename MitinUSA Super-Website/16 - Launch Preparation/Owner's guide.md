---
type: guide
status: first version, to be finished when the site goes online
updated: 2027-01-02
---

# Owner's guide

This guide is for the owner of MITIN. It says in plain words how the new website is kept true and up to date, and what to ask for when something should change. It needs no technical knowledge. The technical manual for whoever builds the site is a different file: `site/README.md`.

The part about the web host is not written yet, because no host is chosen. It will be added when the site goes online.

## The site exists in two versions

| Version | Who sees it | What it shows |
|---|---|---|
| **The public version** | Everyone, once it is online. Today it is nowhere online | Only what you have confirmed |
| **The preview** | Only you, on your private page | Everything, including what you have not confirmed yet. Those things carry a small tag: "to confirm" |

The rule behind this: the site says nothing about MITIN or a product that you have not confirmed. A name, a flavor, a size, a picture and a sentence about the company each wait until you say they are right. Until then the public version leaves them out. It shows an empty place rather than a guess.

**Today nothing is confirmed yet.** The public version therefore has a Home page without products, and no About and no Privacy page. This is intended. It changes as soon as you confirm things.

## How to confirm something

1. Open the confirmation sheet you were sent ("Confirmation sheet"). It lists every brand, product, picture and sentence that waits, in groups, exactly as the site has it on record.
2. For each line there are three separate questions, and a yes to one is not a yes to the others:
   - **Do you sell it today?**
   - **Are the facts right** as written? Correct any that are not. A fact you do not know is left out of the site.
   - **May its pictures be shown in public?**
3. Answer in a message, in your own words. You can answer for a whole group at once or line by line. Anything you do not mention stays on hold.

A product can only be shown when its brand is confirmed too. In a rehearsal, eight High Up series with their brand were enough for the public version to have fourteen pages.

What happens next, each time:

- Your exact words go into the decision log.
- The record is marked as confirmed, and only then does the public version show it.
- All tests run again (about 27 minutes), and you get a new preview to look at. Nothing goes public by itself.

A picture needs one more thing than a fact: it must be **yours to use**. A picture made by MITIN, or given to MITIN by the maker for this purpose, is fine. A picture found on the internet is not, even when it shows your own product. If you are not sure about a picture, say so, and it stays out.

## How to ask for a change

Say what should change, in your own words. It helps to add:

| You want | Please include |
|---|---|
| A new product or series | The name exactly as printed on the package, the brand, the flavor, the size, and a picture that is yours to use |
| A corrected fact | Which product, what is wrong, what is right |
| Different wording | The page and the sentence, and your wording or what it should express |
| A product removed | Which one. It is taken off the site, not deleted from the records |
| A new picture | The picture file, and which product it shows |

Unusual spellings on a package are kept exactly as printed. Nothing is "tidied up" without asking you.

The site never shows a price, a stock level, a cart or a checkout. If you want one of these one day, that is a new decision and a new piece of work, not a small change.

## How a buyer's inquiry reaches you

- A buyer collects products on an inquiry list and fills in the short form on the Wholesale or Contact page.
- The site then opens **the buyer's own email program** with a finished email to **customerservice@mitinusa.com**. The buyer presses send there. There is also a button that copies the text, for buyers without an email program.
- **The website itself sends nothing and stores nothing.** It never says "sent", because it cannot know whether the buyer pressed send.

What this means for you: inquiries arrive in the mailbox customerservice@mitinusa.com like any other email. Please make sure someone reads that mailbox. If the address ever changes, say so before it changes: it is written on the site in several places and is changed in one go.

A form that sends directly from the website is possible later. It needs a service and an account, so it needs your approval first.

## What never happens without your yes

- Spending money. The budget is $0.00.
- Creating an account anywhere.
- Putting the site online, or changing anything about a domain.
- Installing anything on your computer.
- Changing the look you approved.
- Opening a pull request or changing settings on GitHub.

If you are asked for one of these, the question says exactly what would be done. "No" and "not yet" are always fine.

## Your backups, and why they matter

Some things are kept off GitHub on purpose, because that repository can be read by anyone: your original brief, the research about the company, the decisions and questions, and every picture. They reach you as backup files in the conversation. Please keep the newest of each somewhere safe.

| File | What is in it |
|---|---|
| "notes kept off GitHub" (zip) | Your brief, the research, the decision log, the open questions, the confirmation sheet, and the records of every building step |
| "pictures the site needs" (zip) | The pictures from which the site is built |
| "original images" (zip) | Every picture that was collected, as found |

Without the pictures backup a fresh copy of the project cannot build the site. With it, everything can be rebuilt from GitHub and the backup on any computer.

## Before the site goes online

These are your decisions. Each is asked when its time comes; the full list is in [[Approvals needed before launch]].

1. Which web host, and your word to create an account there.
2. The address of the site.
3. The sentences on the About page and the Privacy page, and MITIN's legal name for the Privacy page. Whether the Privacy page is complete by law needs someone qualified; the site's builder cannot judge that.
4. Enough confirmed products and pictures for the site to be worth visiting.

Only the public version is ever put online. The preview never is.

## After the site is online

A short routine, once a month or when something changes:

- Read the inquiry mailbox. Send a test inquiry from the site to yourself now and then.
- Open the site on your phone and on a computer. Look at Home, one product and the Wholesale page.
- Press the link to Faire. It must open MITIN's page there.
- Check that every product shown is still one you sell, and that no fact has changed.
- Tell the builder about anything that looks wrong. A picture of the screen helps.

## What has not been tested yet

The site is tested by more than two thousand automatic checks, in one browser on one machine. Not tested so far: Safari, Firefox, real phones and tablets, a screen reader, a computer with a strong graphics card, Windows, a real email program, and a real web host. Testing other browsers needs them installed first, which needs your approval.

## Where things are

| You look for | It is in |
|---|---|
| Where the project stands | [[Dashboard]] |
| What you decided, in your words | Decision log (in the notes backup) |
| What is still asked of you | Open questions for the owner (in the notes backup) |
| What waits for your confirmation | Confirmation sheet (sent to you, and in the notes backup) |
| What every deliverable of your brief is up to | [[Deliverables status]] |
| The look and its rules | [[Design system]] |
| Test results | [[Preview 3 results]], [[Text spacing - results]], [[Security review 2027-01-01]], [[SEO review 2027-01-01]] |
