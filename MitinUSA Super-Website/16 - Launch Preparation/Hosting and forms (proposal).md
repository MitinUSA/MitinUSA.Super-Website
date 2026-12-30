---
type: proposal
status: awaiting-approval
updated: 2026-12-30
---

# Hosting and forms (proposal)

Director's proposal — awaiting owner approval. Source: [[Free Hosting and Form Delivery (research)]]. **Nothing is chosen, and no account exists.** Many provider pages could be read only through search summaries; reread the legal and pricing pages before signing up.

## Hosting

| Option | Place | Why |
|---|---|---|
| Cloudflare, free plan | Front-runner | Static pages are free and unlimited; when a limit is hit, it stops rather than bills. Its legal wording on commercial use still has to be read |
| Netlify, free plan | Second | States no restriction on commercial use; monthly limit, after which all sites on the account pause |
| GitHub Pages | Only with GitHub's written agreement | Its rules make a business catalog a gray area |
| Vercel, free plan | Rejected | Limited to personal, non-commercial use |

Limits that shape the build: no file over 25 MiB, no more than 20,000 files, and no self-hosted video on Cloudflare.

## Inquiry form

The decision waits for Q-F1 and Q-F2 in [[Open questions for the owner]].

| Path | How it works | Condition |
|---|---|---|
| A | Cloudflare checks the form and emails customerservice@mitinusa.com | The domain's nameservers must move to Cloudflare. The email service is in beta |
| B | Cloudflare checks the form; Resend sends the email | DNS can stay where it is, but verification records are needed; a second free account |
| C | Web3Forms receives and forwards the form | Simplest; stores submissions for a time |
| Fallback | Netlify with its own forms | If Cloudflare's terms prove unsuitable |

Whatever is chosen: ask only for what is needed, store as little as possible, show success only after the message is really sent, and always show the email address as an alternative.

## The domain

- It can probably stay registered where it is. We do not yet know where that is.
- **Main danger:** a careless DNS change can stop company email. Copy every mail record first.
- Keep the current Wix site online until the new one is verified.

## Never, under the $0.00 rule

Subscribe to Cloudflare R2, Workers Paid, Images Paid or Stream; add a card to any of these accounts; start a trial.

Approvals: [[Approvals needed before launch]].
