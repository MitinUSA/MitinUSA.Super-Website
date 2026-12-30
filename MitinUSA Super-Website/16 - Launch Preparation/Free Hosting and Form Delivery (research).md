---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: free_hosting_and_form_delivery.md
---

# Free hosting and free inquiry-form delivery for MITIN USA ($0.00, commercial use)

Access date for every source: 2026-12-30.

**How sources were read (applies throughout)**
- `[DOC]` = official text read in full. Cloudflare and GitHub docs were read from the providers' public documentation repositories (cloudflare/cloudflare-docs commit a4608d87, 2026-12-30; github/docs commit 4810584f, 2026-12-23). URLs given are the matching published pages.
- `[WIX]` = Wix Help Center article returned by the Wix connector; some articles were truncated.
- `[SEARCH]` = **unverified at source**: seen only as a web-search summary of the cited page. The session's network policy blocked every provider website, so vercel.com, netlify.com, cloudflare.com (legal pages), web3forms.com, formspree.io, resend.com and others could not be opened. Re-read these pages before anyone signs up.

## Which free hosts permit a commercial site, and which can bill?

### Takeaway
Cloudflare (Free) is the best fit, with Netlify Free second. Vercel Hobby is excluded by its terms. GitHub Pages is a grey area for a company catalog. The legal wording that permits commercial use on Cloudflare was not read directly and must be checked before launch.

### Cited Findings

**Comparison**

| Host | Commercial use on free tier | Main free limits | At the limit | Verdict |
|---|---|---|---|---|
| Cloudflare Pages / Workers static assets | No prohibition reported; legal text not read [SEARCH] | Static requests free and unlimited; 25 MiB/file; 20,000 files [DOC] | Function requests fail; static assets still serve [DOC] | **1st** |
| Netlify Free | Vendor says no restriction [SEARCH] | 300 credits/month; 20 credits/GB; 15 per deploy [SEARCH] | All sites pause until next cycle [SEARCH] | **2nd** |
| GitHub Pages | Not to "run your online business"; brochure catalog ambiguous [DOC] | 1 GB site; 100 GB/month soft; 100 MiB/file [DOC] | May stop serving, or a "polite email" [DOC] | **3rd, only with GitHub's written OK** |
| Surge | No terms found | 450 MB, 10,100 files [SEARCH] | No overage charge [SEARCH] | Reserve |
| Firebase Spark | Not found | 10 GB storage; 10 GB/month transfer (another page says 360 MB/day) [SEARCH] | Site disabled until next month [SEARCH] | Reserve, too small |
| Azure Static Web Apps Free | Aimed at personal projects [SEARCH] | 250 MB per app; 100 GB/month [SEARCH] | Overage unavailable [SEARCH] | Reject |
| Render | Hobby aimed at personal projects [SEARCH] | 5 GB/month [SEARCH] | **Bills $0.15/GB if a card is on file** [SEARCH] | Reject |
| Deno Deploy | Aimed at personal/smaller projects [SEARCH] | 20 GiB egress [SEARCH] | Not checked | Reject: sunset April 2027 |
| Vercel Hobby | **Personal/non-commercial only** [SEARCH] | 100 GB transfer [SEARCH] | Pauses [SEARCH] | **Reject on terms** |

**Vercel Hobby**
- The Terms restrict Hobby to personal or non-commercial use. [SEARCH; exact wording not confirmed] — [Vercel Terms](https://vercel.com/legal/terms)
- Exceeding the allowance pauses the team; there is no overage charge. [SEARCH] — [Hobby plan](https://vercel.com/docs/plans/hobby)

**Cloudflare: limits and billing**
- "Requests to static assets are free and unlimited" and "There is no additional cost for storing Assets." [DOC] — [Workers static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
- Pages: 500 builds/month, one at a time, 20-minute timeout; 100 custom domains per project; up to 20,000 files; "The maximum file size for a single Cloudflare Pages site asset is 25 MiB." Unlimited dashboard users. [DOC] — [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- Workers has the same 20,000-file and 25 MiB limits. [DOC] — [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- Workers Builds: 3,000 build minutes/month free. [DOC] — [Workers Builds limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/)
- Workers and Pages Functions share 100,000 requests/day with 10 ms CPU each. Past that, Cloudflare returns Error 1027; it does not bill. "Fail open" keeps static assets serving. [DOC] — [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Pages Functions routing](https://developers.cloudflare.com/pages/functions/routing/)
- Accounts start on Workers Free. Workers Paid is a separate plan with a $5/month minimum. [DOC] — [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- Cloudflare now describes Pages as for existing projects: "For new static and full-stack applications, use Cloudflare Workers." [DOC] — [Pages overview](https://developers.cloudflare.com/pages/)

**Cloudflare: commercial use**
- Forum users report that section 2.2.1 of the Self-Serve Subscription Agreement has no commercial-use ban on Free. The one Free-plan limit they cite is collecting card data, 2.2.1(h). [SEARCH, community posts] — [thread](https://community.cloudflare.com/t/use-free-plan-for-commercial-project-follow-up/732438)
- The Plans page reportedly calls Free "for personal or hobby projects that aren't business-critical"; one poster reads this as positioning, not a contract term. [SEARCH] — [thread](https://community.cloudflare.com/t/free-plan-terms-in-2026-static-brochure-site-for-a-small-business-on-pages/973141)
- Turnstile's Free plan is officially listed as best for "Small to medium businesses" and "Most production applications". This covers Turnstile only. [DOC] — [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)

**Cloudflare: video and large files**
- "If you are on a Free, Pro, or Business Plan and your application appears to be serving videos or a disproportionate amount of large files without using the appropriate paid service as described below, Cloudflare may redirect your content or take other actions to protect quality of service." [DOC] — [Delivering Videos with Cloudflare](https://developers.cloudflare.com/fundamentals/reference/policies-compliances/delivering-videos-with-cloudflare/)
- The same page says "you could embed a video from another provider". [DOC]
- Old section 2.8 was replaced by a CDN-specific section. Video and large files are allowed when hosted on Stream, Images or R2. [SEARCH] — [Cloudflare blog](https://blog.cloudflare.com/updated-tos/)

**Netlify Free**
- "Netlify's Free plan has no restriction on commercial use." [SEARCH] — [Netlify web apps page](https://www.netlify.com/solutions/web-applications/)
- 300 credits/month hard limit, no add-on credits, no auto recharge, no rollover. [SEARCH] — [Netlify pricing](https://www.netlify.com/pricing/)
- 20 credits per GB; 15 credits per production deploy; form submissions free. [SEARCH] — [Credit-based plans](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)
- If one site exhausts credits, every site on the account pauses. [SEARCH] — [Billing FAQ](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/)
- Users reported in autumn 2026 that sites stayed paused after credits renewed. [SEARCH, user reports] — [forum](https://answers.netlify.com/t/sites-still-paused-after-credits-reset/170115)
- One free member; unlimited Git contributors on public repositories. [SEARCH] — [Netlify pricing](https://www.netlify.com/pricing/)

**GitHub Pages**
- "GitHub Pages is not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions or providing commercial software as a service (SaaS)." [DOC] — [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- It is intended "primarily as a showcase for personal and organizational projects"; donation buttons and crowdfunding links are allowed; GitHub invites questions through Support. [DOC] — [Additional Products terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features)
- Published sites up to 1 GB; soft 100 GB/month; soft 10 builds/hour (not with a custom Actions workflow); 10-minute deployment timeout. [DOC] — [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Available for public repositories on GitHub Free for organizations. Standard Actions runners are free in public repositories. [DOC] — [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

**Others**
- Render bills $0.15/GB overage; without a payment method, free services are suspended. [SEARCH] — [Render pricing](https://render.com/pricing)
- Firebase Spark needs no payment information. [SEARCH] — [Firebase plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), [Hosting quotas](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- Azure Free: 250 MB per app, 2 custom domains. [SEARCH] — [Azure quotas](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas), [plans](https://learn.microsoft.com/en-us/azure/static-web-apps/plans)
- Deno Deploy will be sunset in April 2027. [SEARCH] — [Deno pricing](https://deno.com/deploy/pricing)
- Surge includes custom domains and SSL free, with no bandwidth billing. [SEARCH] — [Surge pricing](https://surge.sh/pricing)

### Inferences
- MITIN's site is owned by a for-profit importer and exists to win wholesale business, so Vercel Hobby is out even without checkout.
- GitHub Pages: having no checkout helps, but "run your online business" and a catalog built to generate wholesale orders leave real doubt. Do not launch there without a written answer from GitHub Support.
- Netlify capacity: 300 credits less five deploys (75) leaves 225, or about 11 GB/month. At 10 MB per visit that is roughly 1,100 visits.
- **How each option could start charging**
  - Cloudflare: subscribing to R2, Workers Paid, Images Paid, Stream or a paid zone plan. Keep no card on file and never complete an R2 checkout.
  - Netlify: only by upgrading.
  - GitHub: Git LFS or larger runners, if a payment method exists and the budget is raised or deleted.
  - Render: automatically, once a card is on file.

### Gaps
- Current text of Cloudflare's Self-Serve Subscription Agreement 2.2.1 and Service-Specific Terms; Vercel's exact clause; Netlify's Terms.
- Whether each signup asks for a card was not confirmed for Cloudflare or Netlify.
- Vercel's rules on organization repositories were not confirmed; moot, since Vercel is rejected.
- No commercial-use terms were found for Surge or Firebase.

## What limits affect 3D models, video and images, and where should media live?

### Takeaway
Keep every file under 25 MiB and rely on compressed GLB and still images served from the main host. Do not self-host video on Cloudflare: its policy discourages it and Safari playback is likely to fail. Skip R2, because it needs a checkout and bills past its free tier.

### Cited Findings
- **No byte ranges on Workers:** "Workers returns `200 OK` with the full file instead of `206 Partial Content`... Some clients need range support, for example Safari when it plays video." A Worker script can add range support. [DOC] — [Workers static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
- Pages behaves the same way: "Pages returns `200` responses for HTTP range requests." [DOC] — [Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- **R2 free tier:** 10 GB-month storage, 1 million Class A and 10 million Class B operations/month, free egress. Beyond that it bills. [DOC] — [R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- **R2 requires a subscription:** "Complete the checkout flow to add an R2 subscription to your account... You are billed for your usage on a monthly basis." [DOC] — [R2 get started](https://developers.cloudflare.com/r2/get-started/)
- R2's `r2.dev` address is rate-limited and for development only; production needs a domain on Cloudflare. [DOC] — [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- The Workers spending limit does not cover R2 charges. [DOC] — [Spending limits](https://developers.cloudflare.com/workers/platform/spend-management/)
- **Git limits:** GitHub warns at 50 MiB, blocks files over 100 MiB, and recommends repositories under 1 GB. [DOC] — [Large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)
- **Git LFS:** 10 GiB storage and 10 GiB bandwidth/month free. A $0 budget blocks use; deleting the budget allows billing. With no payment method, LFS is disabled until next month once bandwidth is used up. [DOC] — [Git LFS billing](https://docs.github.com/en/billing/concepts/product-billing/git-lfs)
- Git LFS cannot be used with GitHub Pages sites. [DOC] — [About Git LFS](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage)
- **Cloudflare image transformations:** 5,000 unique/month free; past that new ones return an error and "You will not be charged". [DOC] — [Images pricing](https://developers.cloudflare.com/images/pricing/)

### Inferences
- Suggested project budgets (our judgment, not provider limits): GLB 5 MB or less each and never above 20 MB; about 10 MB total for the heaviest page; published site well under 1 GB so it stays portable.
- Pre-generate AVIF/WebP sizes at build time. This needs no paid service and works on any host.
- Prefer real-time 3D over video for hero moments. For real footage, use a click-to-load YouTube or Vimeo embed.
  - YouTube is free but adds third-party branding and tracking.
  - Vimeo's free limits were not checked.
- Image sequences also carry risk: many frames add requests and weight, and forum quotes of the terms mention a "disproportionate percentage of pictures".
- Do not use Git LFS. Keep Blender source files off the deployed site and watch repository size.

### Gaps
- Cloudflare does not define "disproportionate", so a short muted loop cannot be called safe.
- Range-request support on Netlify and GitHub Pages was not checked.

## Can it deploy from the GitHub organization and use the Wix domain?

### Takeaway
Yes. The domain can stay registered at Wix. Cloudflare Pages can serve `www` with one DNS record. Using the bare domain, Workers custom domains or Cloudflare email requires moving nameservers to Cloudflare.

### Cited Findings
- **GitHub connection:** the Cloudflare app must be installed by an organization owner or GitHub App manager. Cloudflare recommends "Only select repositories". [DOC] — [GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)
- Deploying without connecting GitHub is possible by direct upload with Wrangler or drag and drop. [DOC] — [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- **Pages subdomain:** "If you are deploying to a subdomain, it is not necessary for your site to be a Cloudflare zone"; add a CNAME to `<YOUR_SITE>.pages.dev` after registering the domain in the Pages dashboard. [DOC] — [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- **Pages bare domain:** needs the domain as a Cloudflare zone with nameservers moved. [DOC] — same page
- **Workers custom domains** need an active Cloudflare zone. [DOC] — [Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- Partial (CNAME) zones are not available on Free. [DOC] — [Partial setup](https://developers.cloudflare.com/dns/zone-setups/partial-setup/)
- **GitHub Pages** supports the bare domain with A records and `www` with a CNAME. [DOC] — [Custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- **Wix allows pointing** a Wix-purchased domain to any host by editing A and CNAME records. [WIX] — [Wix: external site](https://support.wix.com/en/article/connecting-a-wix-domain-to-an-external-site)
- **Wix allows custom nameservers** while the domain stays registered at Wix. It says to unassign the domain from the Wix site and export DNS records first, and warns the change may affect "your Wix site, SSL certificate, mailboxes and any DNS records". Changes can take up to 48 hours. [WIX, updated 2026-11-17] — [Wix: nameservers](https://support.wix.com/en/article/changing-nameserver-ns-records-for-a-wix-domain)
- If the domain was bought elsewhere and only connected to Wix, DNS is edited either at Wix (nameserver method) or at the outside host (pointing method). [WIX] — [Wix: pointing vs nameservers](https://support.wix.com/en/article/pointing-vs-name-servers-domain-connection-methods)

**Framework support**
- Cloudflare documents Next.js static export for Pages. For full Next.js on Workers it now recommends vinext, which is in beta; OpenNext remains an alternative path. [DOC] — [Next.js static](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/), [Next.js on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- Astro is documented for Workers static assets. [DOC] — [Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)

### Inferences
- Build fully static output (Astro static, or Next.js `output: 'export'`). It runs on every host here, so the owner can switch without a rewrite. Avoid server rendering; nothing in the brief needs it.
- With `www` only on Pages, visitors to the bare domain need a redirect that must be arranged at the DNS host. Whether Wix offers this for an external site was not checked.
- Keep the Wix site live until the new site is verified; it is the rollback. This work does not cancel any existing Wix plan or domain renewal.

### Gaps
- Where mitinusa.com is registered, who runs its DNS, and who hosts customerservice@mitinusa.com are unknown. **The owner must answer these before any DNS change.**

## Which free form service should deliver wholesale inquiries?

### Takeaway
Best: a small Cloudflare Worker that validates the form, checks Turnstile and emails customerservice@mitinusa.com through Cloudflare Email Service. It is free, needs no form vendor and stores the least data, but requires Cloudflare nameservers and is in beta. If DNS stays at Wix, use a Pages Function with Resend; Web3Forms is the simplest fallback.

### Cited Findings

**Comparison**

| Option | Free allowance | Stores submissions? | At the limit | Verdict |
|---|---|---|---|---|
| Worker + Cloudflare Email Service | Free to verified addresses, outside quota [DOC] | No submission database; email preview about 7 days unless off [DOC] | Function error; no bill [DOC] | **1st, if DNS moves** |
| Pages Function + Resend | 100/day, 3,000/month [SEARCH] | Email and logs 30 days [SEARCH] | Rejected with 429; no overage [SEARCH] | **2nd, if DNS stays** |
| Web3Forms | 250/month [SEARCH] | Up to 3 years by default; 7 days selectable [SEARCH] | Not found | **3rd** |
| Netlify Forms | Unlimited, free [SEARCH] | Yes; period not found | Stops if site pauses [SEARCH] | Use if on Netlify |
| Static Forms | 250 per 30 days, 1 form [SEARCH] | 1 year [SEARCH] | Not found | Reserve |
| Forminit (formerly Getform) | 100/month [SEARCH] | Yes [SEARCH] | Not found | Reserve |
| Formspree | 50/month [SEARCH] | Yes; dashboard shows 30 days [SEARCH] | Held, **no email sent** [SEARCH] | Reject: too small |
| Basin | 50/month [SEARCH] | 30 days [SEARCH] | **Extra submissions can be bought, billed monthly** [SEARCH] | Reject |
| Formspark | 250 total, one time [SEARCH] | Yes [SEARCH] | One-time paid bundle [SEARCH] | Reject |
| FormSubmit | Unlimited [SEARCH, third party] | Reportedly not [SEARCH, third party] | Reported aggressive rate limits | Reject: old docs, no SLA |
| MailChannels | 100/day [SEARCH] | Not found | Delivery pauses [SEARCH] | Reserve; free Workers service ended 2024 |
| Apps Script | 100 recipients/day, consumer account [SEARCH] | In a Google Sheet, if you build it that way | Not checked | Reserve |
| `mailto:` | No limit | No | None | **Always include** |

**Cloudflare Email Service**
- On Workers Free: "Free, to verified destination addresses only"; these sends do not count toward quota or daily limits. [DOC] — [Email pricing](https://developers.cloudflare.com/email-service/platform/pricing/)
- Free-plan Email Sending dates from 2026-11-24; the changelog frames free use as "during development and testing", with Paid "when going to production to send to arbitrary addresses". Email Sending is labelled Beta. [DOC] — [Overview](https://developers.cloudflare.com/email-service/); changelog entry "Email Sending is now available on the Workers Free plan" in the docs repository
- The recipient must click a verification email. [DOC] — [Destination addresses](https://developers.cloudflare.com/email-service/configuration/destination-addresses/)
- The binding can be locked to one destination address. [DOC] — [Send bindings](https://developers.cloudflare.com/email-service/configuration/send-bindings/)
- The email binding works in Workers but **not in Pages**. [DOC] — [Pages to Workers comparison](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
- **DMARC risk:** onboarding adds `v=DMARC1; p=reject;` if the domain has no DMARC record. Cloudflare advises `p=none` when other services also send mail for the domain, until they pass alignment. Its bounce records sit on `cf-bounce.` and are separate from the root MX. [DOC] — [Domain configuration](https://developers.cloudflare.com/email-service/configuration/domains/)
- Email preview is on by default for new sending domains and keeps messages about seven days. [DOC] — [Email logs](https://developers.cloudflare.com/email-service/observability/logs/)
- Messages up to 25 MiB including attachments. [DOC] — [Email limits](https://developers.cloudflare.com/email-service/platform/limits/)

**Hosted form services**
- Resend: 3 verified domains, overage "Not available", blocked emails are not queued. [SEARCH] — [Quotas](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [pricing](https://resend.com/pricing), [retention](https://resend.com/security/gdpr)
- Web3Forms: free plan includes hCaptcha and custom redirect; file uploads are paid; removing its branding from emails costs extra. [SEARCH] — [Pricing](https://web3forms.com/pricing)
- Web3Forms retention pages conflict: the privacy policy says up to three years, an old FAQ says nothing is stored. Processing may occur in India. [SEARCH] — [Privacy](https://web3forms.com/privacy), [DPA](https://web3forms.com/dpa), [FAQ](https://docs.web3forms.com/getting-started/faq)
- Netlify Forms: unlimited and free; every submission passes Akismet; honeypot and reCAPTCHA 2 supported. [SEARCH] — [Spam filters](https://docs.netlify.com/manage/forms/spam-filters/), [credits](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work)
- Formspree: over-limit submissions are saved without email notification; its pricing page positions Free for testing and development. [SEARCH] — [Over limit](https://help.formspree.io/articles/form-and-project-settings/over-limit-submissions), [plans](https://formspree.io/plans)
- Basin: at the limit you may upgrade or buy more submissions "billed monthly". [SEARCH] — [Basin pricing](https://usebasin.com/pricing)
- Forminit and Static Forms — [Forminit pricing](https://forminit.com/pricing/), [Static Forms pricing](https://www.staticforms.dev/pricing) [SEARCH]. Formspark's one-time allowance comes from a competitor — [comparison](https://www.staticforms.dev/blog/formspark-vs-static-forms-comparison) [SEARCH]
- FormSubmit figures come from a competitor's page; its own site describes email delivery without giving limits. [SEARCH] — [comparison](https://splitforms.com/blog/best-free-form-backend-services), [FormSubmit](https://formsubmit.co/)
- MailChannels — [end-of-life notice](https://support.mailchannels.com/hc/en-us/articles/26814255454093-End-of-Life-Notice-Cloudflare-Workers), [pricing](https://docs.mailchannels.com/email-api/billing/pricing.md) [SEARCH]
- Apps Script — [Google quotas](https://developers.google.com/apps-script/guides/services/quotas) [SEARCH]

**Spam protection**
- Turnstile Free: unlimited challenges, 20 widgets, 10 hostnames each; usable without other Cloudflare services. [DOC] — [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
- Turnstile accessibility: the overview says WCAG 2.2 AA; the plans page says AAA. [DOC, conflicting] — [Turnstile overview](https://developers.cloudflare.com/turnstile/)
- "You must call the Siteverify API... The client-side widget alone does not protect your forms." [DOC] — [Server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- hCaptcha Basic is free, but its own pages disagree: 100,000 or 10,000 requests/month. [SEARCH] — [Plans](https://www.hcaptcha.com/plans), [terms](https://www.hcaptcha.com/terms)

### Inferences
- **Sending pattern:** send From an authenticated address on the company domain, To customerservice@mitinusa.com, with Reply-To set to the buyer. Never put the buyer's address in From; it would fail SPF/DKIM alignment.
- **Spam layers, least intrusive first:** server-side validation, a honeypot hidden from keyboard and screen readers, a short time-trap that never blocks slow users, then Turnstile. A honeypot or time-trap adds no visible step. hCaptcha's visual challenges are likely the hardest for disabled users.
- **Data minimisation:** ask only for name, company, email, optional phone and message. Do not log form contents. Turn off email preview. Leave out file uploads, which add malware and privacy risk.
- The site needs a privacy notice naming its processors. Whether CCPA or GDPR applies to MITIN is a question for counsel.
- Because no database is kept, a failed send loses the inquiry. Show success only after the send succeeds; otherwise show the phone number and `mailto:` link.

### Gaps
- Commercial-use wording was not found for Web3Forms, Formspree, Static Forms, Forminit, Basin or FormSubmit.
- Payment-card requirements at signup were confirmed only for Static Forms (none) [SEARCH].
- Not checked: Resend's sandbox-sender restrictions, Netlify Forms uploads and retention, Google's commercial terms for Apps Script.

## What is the recommended setup, and what must the owner approve?

### Takeaway
Develop locally with no accounts. At launch use Cloudflare Free. The one real decision is whether to move nameservers from Wix to Cloudflare.

### Cited Findings
- The facts behind each step below are cited in the sections above. The deciding ones are the Pages `www` CNAME rule ([Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)), the Workers zone requirement ([Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)), and the email binding being Workers-only ([comparison](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)).

### Inferences

**During development (no accounts, no approvals)**
1. Build static output and preview it locally.
2. Put form delivery behind one small interface with a local mock that sends nothing.
3. Fail the build if any file exceeds 25 MiB or the site exceeds 20,000 files.

**Launch path A: recommended if the owner accepts a nameserver move**
- Workers static assets, a Worker for the form, Turnstile, and Cloudflare Email Service.
- Serves both the bare domain and `www`, with one vendor and no submission database.
- Main risk: breaking existing company email if MX, SPF, DKIM or DMARC records are not copied exactly.

**Launch path B: lowest DNS risk**
- Cloudflare Pages with a `www` CNAME at the current DNS host, a Pages Function, Turnstile, and Resend.
- Web3Forms replaces the Function and Resend if a second email account is unwanted.
- Resend still needs its own DNS verification records.
- The bare domain needs a separate redirect.

**Fallback:** Netlify Free with Netlify Forms, if Cloudflare's legal terms prove unsuitable.

**Each item needs the owner's explicit approval**
1. Creating a Cloudflare account, owned by a company email, with no card added.
2. Accepting Cloudflare's current terms after reading 2.2.1 and the CDN section.
3. Installing the Cloudflare app on the MitinUSA GitHub organization, limited to one repository (or choosing direct upload instead).
4. The first deployment, even to a temporary preview address, because it is publicly reachable.
5. Creating Turnstile keys.
6. Clicking the verification email sent to customerservice@mitinusa.com.
7. Creating a Resend, Web3Forms or Netlify account, if that path is chosen.
8. Any DNS change: the `www` CNAME, bare-domain records, email authentication records or DMARC.
9. Moving nameservers, and unassigning the domain from the Wix site.
10. Sending a real test inquiry.
11. Publishing the privacy notice and any YouTube or Vimeo embed.
12. Contacting GitHub Support, if GitHub Pages is considered.
13. Retiring the Wix site or changing any Wix plan.

**Never do under the $0 rule:** subscribe to R2, Workers Paid, Images Paid or Stream; add a card to any of these accounts; raise or delete a GitHub budget; start a trial.

### Gaps
- Questions for the owner: Where is the domain registered? Who hosts company email? Is moving nameservers acceptable? How many inquiries arrive each month?
- Before signup, someone must open the blocked legal and pricing pages marked [SEARCH] and confirm the wording.
