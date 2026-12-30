---
type: research
phase: 2
date: 2026-12-30
updated: 2026-12-30
status: source copy, do not edit
evidence: see note
source_file: mcp_servers_design_reference_and_research.md
---

# MCP servers for design reference and documentation research ($0.00 audit, 30 December 2026)

**How to read this.** Evidence grades used below:

- **[src]**: read directly in the vendor's own repository, npm package metadata or official docs on 30 Dec 2026.
- **[search]**: only seen through web-search summaries. The vendor page was not opened, because this session's network settings blocked designtaste.wtf, regards.design, motionsites.co, details.so, context7.com and exa.ai.
- **Unverified: treat as not free**: the pricing could not be confirmed from a primary source.

No MCP endpoint was called, nothing was installed or run, and no account was created. So limits are documented or source-code limits, not observed ones. GitHub star counts were not obtainable (API blocked).

## Which servers pass the $0 policy, and what is the minimal set?

### Takeaway
Adopt three, none needing an account, key or card: **Sqrap (keyless)** for design references, **Context7 (keyless)** for library docs, **Playwright MCP** for looking at live sites and testing our own build. Keep **Inspo MCP** and **DeepWiki** as keyless extras. Everything else is redundant, needs an account the owner must approve, or is paid.

### Cited Findings

| # | Candidate | Free? | Account / key | Limits | Card / auto-bill risk | Verdict |
|---|---|---|---|---|---|---|
| 2 | Sqrap | Yes, MIT | None (key optional) | Code defaults: 50 calls/day per IP, 5,000/day across all keyless users; 1,000/day with free key | None found | **Adopt, keyless** |
| 11 | Context7 | Yes for public docs | None (key optional) | Keyless: "low", unpublished. Free account: 1,000 calls/month | Free plan stops at quota; no overage | **Adopt, keyless** |
| 13a | Playwright MCP | Yes, Apache-2.0 | None | None (local) | None | **Adopt** |
| 10a | Inspo MCP (Together AI) | Yes, MIT | None | None published | None if `TOGETHER_API_KEY` is never set | **Optional** (backup) |
| 13d | DeepWiki | Yes, public repos | None | None published | None found | **Optional** |
| 1 | Awwwards MCP | Yes, MIT | None | Self-limited to 1 request/s | None | **Optional**, local only, owner to review Awwwards terms |
| 13b | Chrome DevTools MCP | Yes | None | None (local) | None | **Optional**, for performance phase |
| 5 | One Page Love `opl-mcp` | Yes, MIT | None | None published | None | **Optional**, low priority |
| 12 | Exa MCP | Keyless tier free | None keyless; account for more | Code defaults: 2/s, 50/day | Keyless none; with a card on file, risk exists | **Optional, keyless only**; redundant |
| 6 | A1 Gallery | Free tier | **Account (OAuth)** | 30 tool calls/**week** | Paid Pro exists; upgrade terms not read | **Owner decision** |
| 3 | DesignTaste | Free tier | **GitHub sign-in + token** | 60/min, 1,000/day; token lasts 90 days | No paid tier seen | **Owner decision** |
| 10b | Muzli MCP | Limited [search] | **Account** | About "a page or two a week" | Pro upsell | Reject (too small) |
| 13e | Firecrawl | Keyless tier | None keyless | Per-IP daily caps, unpublished | Free plan has no pay-as-you-go [search] | Reject as redundant |
| 13c | Fetch reference server | Yes | None | None | None | Reject as redundant |
| 13f | GitHub MCP | Server is MIT | **GitHub token** | GitHub limits | None from server | Reject as redundant |
| 4 | Regards Design | **Unverified** | Unknown | Unknown | "Freemium (subscription)" [search] | **Reject: treat as not free** |
| 7 | Details | MCP is paid [search] | Account | Uses credits | Paid | **Reject** |
| 8 | Lapa Ninja | Gallery free [search] | None to browse | n/a | Paid extras | No MCP found; **manual browsing only** |
| 9 | MotionSites | Mostly paid [search] | Account | 3 free prompts | Paid | **Reject** |
| 10c | Mobbin, Refero | No [search] | Account | n/a | Paid | **Reject** |

Sources for each row are in the sections below.

### Inferences
- Sqrap is the best fit for "award-winning references" without running a scraper ourselves: it already draws on Awwwards Sites of the Day, Honorable Mentions and Nominees, the CSS Design Awards gallery, One Page Love, Httpster and A1 Gallery ([README](https://github.com/jaequery/sqrap/blob/main/README.md)) [src].
- Keyless use is the strongest protection for a $0 policy: with no account there is nothing to attach a charge to.
- Every extra server costs context and adds untrusted third-party text, so a small set is better.

### Gaps
- Live behaviour, latency and result quality of every server are untested.

## What is the exact configuration for the recommended set?

### Takeaway
Commit one `.mcp.json` at the repository root using plain `npx`. It works for the laptop and for single-repository cloud sessions; hosted servers also need their hosts reachable from the cloud environment.

### Cited Findings

Proposed `.mcp.json` (written for this project from the vendors' documented endpoints; not tested):

```json
{
  "mcpServers": {
    "sqrap":    { "type": "http", "url": "https://sqrap.com/mcp" },
    "context7": { "type": "http", "url": "https://mcp.context7.com/mcp" },
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@playwright/mcp@0.0.88", "--headless", "--isolated"]
    }
  }
}
```

Equivalent commands:

```
claude mcp add --scope project --transport http sqrap https://sqrap.com/mcp
claude mcp add --scope project --transport http context7 https://mcp.context7.com/mcp
claude mcp add --scope project playwright -- npx -y @playwright/mcp@0.0.88 --headless --isolated
```

Optional extras:

```
claude mcp add --transport http inspo https://inspomcp.dev/api/mcp
claude mcp add --transport http deepwiki https://mcp.deepwiki.com/mcp
claude mcp add chrome-devtools -- npx -y chrome-devtools-mcp@1.17.0 --no-usage-statistics --no-performance-crux
claude mcp add awwwards -- npx -y awwwards-mcp@1.25.0
```

- **Scopes.** Default is `local`; `--scope project` writes the shared `.mcp.json` — [Claude Code MCP docs](https://code.claude.com/docs/en/mcp) [src].
- **Windows.** The current quickstart says `claude mcp add` "works the same in every shell, including PowerShell and Command Prompt" and uses plain `npx` with no `cmd /c` — [MCP quickstart](https://code.claude.com/docs/en/mcp-quickstart) [src]. Issue reports from March and April 2026 did need `cmd /c`, and reported the CLI turning `/c` into `C:/` — [issue 36808](https://claudeissues.com/issue/36808-bug-mcp-server-connection-fails-on-windows-cmd-c-wrapper-corrupted-by-cli-parser), [issue 51749](https://claudeissues.com/issue/51749-bug-mcp-server-configuration-windows-requires-cmd-c-wrapper-for-npx-execution) [search].
- **Slow first start.** Startup timeout is 30 s and the first `npx` download can exceed it; in PowerShell use `$env:MCP_TIMEOUT = "60000"; claude` — [MCP quickstart](https://code.claude.com/docs/en/mcp-quickstart) [src].
- **Cloud: what loads.** A repo's `.mcp.json` loads if the session started with one repository and none was added; servers added at local or user scope do not carry over; cloud threads in a Project skip `.mcp.json` — [cloud environments docs](https://code.claude.com/docs/en/cloud-environments) [src].
- **Cloud: no approval prompt.** Cloud sessions load project-scoped servers without asking — [MCP docs](https://code.claude.com/docs/en/mcp) [src]. Anything committed there therefore runs automatically.
- **Cloud: network.** The default "Limited" level allows package registries, GitHub and cloud SDKs plus domains you list. claude.ai connectors in your own environments work without allowlisting, because that traffic goes through Anthropic's servers — [cloud environments docs](https://code.claude.com/docs/en/cloud-environments) [src]. The page's default list does not mention sqrap, inspomcp, context7, deepwiki, exa or awwwards [src].
- **Cloud: browser.** Chrome for Testing is preinstalled at `/usr/bin/google-chrome` — [cloud environments docs](https://code.claude.com/docs/en/cloud-environments) [src].

Hosts to allow for cloud use:

| Server | Hosts |
|---|---|
| Sqrap | `sqrap.com` (image hosts not established) |
| Context7 | `mcp.context7.com` |
| Playwright | `registry.npmjs.org` (default), plus each site visited; `localhost` needs none |
| Inspo | `inspomcp.dev`, plus its Vercel Blob host for images |
| DeepWiki | `mcp.deepwiki.com` |
| Awwwards | `registry.npmjs.org`, `www.awwwards.com`, `assets.awwwards.com` |
| Exa | `mcp.exa.ai` |

### Inferences
- Do not put `cmd /c` in the shared `.mcp.json`: it would break the Linux cloud sessions. If plain `npx` fails on the laptop, add a local-scope override there with `"command": "cmd", "args": ["/c", "npx", "-y", ...]`, written in JSON to avoid the reported `/c` bug.
- Simplest cloud route for Sqrap and Context7 may be adding them once as claude.ai custom connectors, which avoids allowlisting. Whether these keyless servers are accepted as custom connectors was not tested.
- Pinned versions avoid silently running a new release; `@latest` does not.

### Gaps
- Whether Playwright MCP needs `--no-sandbox` or `--executable-path` in the cloud container is untested.
- Whether the environment's "MCP servers" network option covers hosts declared in `.mcp.json` is not confirmed.

## 1. Awwwards MCP

### Takeaway
Free, capable and active, but it is an unofficial scraper, and the link supplied is an outdated copy. Optional, on the laptop only.

### Cited Findings
- **The supplied repository is a stale copy.** Its last commit is 5 Nov 2026 at v1.18.0, and its own `package.json` points to `INSANE0777/Awwwards-mcp` — [supplied repo](https://github.com/dmitrysyzonenko/awwwards-mcp) [src]. The upstream was last updated 24 Dec 2026 — [upstream](https://github.com/INSANE0777/Awwwards-mcp) [src]. npm serves v1.25.0, published by a single maintainer — [npm](https://www.npmjs.com/package/awwwards-mcp) [src]. `npx awwwards-mcp` therefore runs upstream code, not the supplied repository.
- **Data.** Live scraping of public awwwards.com pages at up to 1 request/s on robots-permitted paths, cached 7 days in SQLite at `~/.awwwards-mcp/`; screenshots come from the Awwwards CDN — [README at v1.18.0](https://github.com/dmitrysyzonenko/awwwards-mcp/blob/main/README.md) [src]. The annual awards tools use an Awwwards public API, per the same README.
- **Tools.** 41 by default at v1.18.0: `search_sites`, `get_site_details`, `compare_sites`, `create_design_brief`, `get_collections`, plus page, motion, 3D and accessibility analysis. `AWWWARDS_MCP_PROFILE=core` cuts this to 13 — same README [src].
- **Requirements.** Node 22.13+, no API key, no account, and no LLM or vision key found in the source. Core search works through `npx`; browser tools need a global install with Playwright and ffmpeg-static — same README [src]. The README records a browser smoke test on Windows.
- **Terms.** Described as for "personal design-inspiration use"; the README says commercial users should review Awwwards' terms themselves, and it is not affiliated with Awwwards — same README [src].
- **Security.** MIT. No install script seen in npm metadata. Auto-update is off unless `AWWWARDS_AUTO_UPDATE=1`. The author lists prompt injection through scraped markup as an in-scope risk — [SECURITY.md](https://github.com/dmitrysyzonenko/awwwards-mcp/blob/main/SECURITY.md) [src].

### Inferences
- MITIN is commercial use, so the owner should read Awwwards' terms first. Sqrap covers much of the same ground without us scraping.
- Its motion and scroll analysis is the real differentiator for a 3D site, but copying another site's section code is an originality and copyright risk. Use it to learn timing and structure only.

### Gaps
- Awwwards' terms could not be read. Upstream v1.25.0 was only skimmed (README and changelog), not audited.

## 2. Sqrap

### Takeaway
The best free design-reference server found: hosted, keyless, broad sources, updated the day before this audit. Adopt the hosted service; do not self-host.

### Cited Findings
- **What it is.** An MIT-licensed library of real websites captured at desktop and mobile widths, filterable by page pattern, industry, colour, theme, style and country; last commit 29 Dec 2026 — [repo](https://github.com/jaequery/sqrap) [src].
- **Keyless tools.** `find_designs`, `search_screens`, `search_sections`, `get_site`, `list_filters`. `find_similar` and `design_brief` need a free key. Keyless results carry smaller images only — [README, MCP server](https://github.com/jaequery/sqrap/blob/main/README.md) [src].
- **Limits.** 50 keyless calls/day per address, 5,000/day across all keyless users, 1,000/day per key. Over the limit, calls are refused — [agent-quota.js](https://github.com/jaequery/sqrap/blob/main/lib/agent-quota.js) [src]. These are code defaults that the live service can override.
- **Terms.** Credit and link the source site, do not present captured designs as your own, do not train models on images — [terms source](https://github.com/jaequery/sqrap/tree/main/app/terms) [src].
- **Privacy.** States that it does not sell data or use it for ads or training; IP addresses are hashed for quota — [privacy source](https://github.com/jaequery/sqrap/tree/main/app/privacy) and agent-quota.js [src].
- **Self-hosting** needs Postgres, blob storage, a Playwright capture pipeline and an AI judge, for example an Anthropic key — README [src].

### Inferences
- Self-hosting could incur AI and hosting charges, so it fails the policy in practice.
- It looks like a small project run by one person: it could change limits or disappear. Briefs sent to it leave our control, so do not include confidential MITIN information.

### Gaps
- Live library size, and whether production uses the default quotas.

## 3. DesignTaste

### Takeaway
Free, but the MCP needs a GitHub sign-in and a token. Search summaries claiming "no account, no key" are out of date.

### Cited Findings
- The library has 274+ hand-picked sites, free to browse without an account; the MCP is "members-only" — [README](https://github.com/ethanplusai/designtaste) (last commit 16 Dec 2026, MIT) [src].
- Setup: sign in with GitHub, create a token, and send it as a Bearer header. One token per account, expiring after 90 days. Limits are 60 messages/minute and 1,000/day. "Existing anonymous connections need reconfiguration" — same README [src].
- A web-search summary said no account or key was needed; the current README contradicts it [search].
- If approved: `claude mcp add --transport http designtaste https://designtaste.wtf/api/mcp/ --header "Authorization: Bearer <token>"`, built from the README's endpoint and header.

### Inferences
- Smaller and less award-focused than Sqrap. Browse the site by hand rather than creating an account.

### Gaps
- The live site and any pricing page were not readable. No payment tier appears in the README.

## 4. Regards Design

### Takeaway
**Unverified: treat as not free.** Reject for now.

### Cited Findings
- A visual search engine over hand-picked website sections (heroes, navigation, pricing, footers), filterable by style, layout, colour, type and motion — [ChatGPT plugin listing](https://chatgpt.com/plugins/plugin_asdk_app_6ad0249252908191b7c3d3e6899959e1) [search].
- Listed as freemium with a subscription — [AlternativeTo](https://alternativeto.net/software/regards-design/about/) [search].

### Inferences
- The ChatGPT plugin suggests some machine access exists, but no Claude Code setup was found.

### Gaps
- MCP endpoint, authentication, free limits and prices are all unknown.

## 5. One Page Love

### Takeaway
There is an MCP package published under the founder's name. It is free and simple, but narrow and not updated since March 2026.

### Cited Findings
- `opl-mcp` v1.1.0 lists maintainer `robhope <[email address removed from vault copy]>`, is MIT, and was last modified 23 Mar 2026 — [npm](https://www.npmjs.com/package/opl-mcp) [src].
- Four tools (inspiration, templates, sections, typefaces) over 9,000+ curated entries. The code calls one public endpoint on onepagelove.com, with no key — package source [src].
- The official page still describes the server as in development with an email sign-up — [onepagelove.com/claude](https://onepagelove.com/claude) [search].
- Config: `claude mcp add onepagelove -- npx -y opl-mcp@1.1.0`. Cloud host: `onepagelove.com`.

### Inferences
- The maintainer email supports it being official, despite the "in development" page. The endpoint may change without notice.

### Gaps
- Whether the endpoint still works. The free resources on the main site were not reviewed.

## 6. A1 Gallery

### Takeaway
Excellent measured design data, but it requires an account and allows only 30 calls a week.

### Cited Findings
- 1,500+ sites and 9,500+ sections with measured type, spacing, radius and palette; 23 tools, two of which change your own boards — [official repo](https://github.com/a1-gallery/a1-mcp) (last commit 15 Dec 2026) [src].
- "Access is free with an A1 account — 30 tool calls a week"; Pro raises it to 2,000 a day — same README [src].
- OAuth sign-in; the server is closed-source and hosted — same README [src].
- If approved: `claude mcp add --transport http a1 --scope user https://www.a1.gallery/api/mcp`, then `/mcp` to sign in. Cloud host: `www.a1.gallery`.

### Inferences
- The best candidate if the owner allows one free account: `analyze_design_tokens` gives real type and spacing ranges that the others lack.

### Gaps
- The pricing page was not read: card requirement and what happens at the limit are unconfirmed.

## 7. Details

### Takeaway
The MCP is paid. Reject.

### Cited Findings
- The toolkit needs a paid Details subscription and each call uses credits, including calls with no match — [Composio docs](https://docs.composio.dev/toolkits/details_mcp.md) [search].
- Reported prices: $9/month billed annually, $890 lifetime [search, original source not confirmed].

### Inferences
- Any free browsing could still be used by hand.

### Gaps
- What the free account includes. details.so was not readable.

## 8. Lapa Ninja

### Takeaway
Useful to browse by hand. No MCP or API was found.

### Cited Findings
- 7,300+ landing pages and 15,000+ screenshots, curated since 2015 — [About page](https://www.lapa.ninja/about/) [search]. The newer About page says filters are free with no account — [next.lapa.ninja](https://next.lapa.ninja/about/) [search].
- Toolradar conflicts, listing paid entry from $29 — [Toolradar](https://toolradar.com/tools/lapa-ninja) [search].
- It returned 403 behind a bot challenge to Sqrap's importer — [Sqrap README](https://github.com/jaequery/sqrap/blob/main/README.md) [src].

### Inferences
- Do not automate access to it; the bot challenge signals that this is unwelcome.

### Gaps
- Absence of an MCP is based on two searches, not on the site itself.

## 9. MotionSites

### Takeaway
A paid prompt and template library, not a reference search. Reject on price and on originality.

### Cited Findings
- Free accounts open 3 prompts; paid plans unlock 500+ and include the MCP. Reported at $129 per 3 months, $279/year or $399 lifetime — [Stork review](https://www.stork.ai/blog/motionsites-review-2026.md), an affiliate-linked source [search].
- A directory listing describes an "open" MCP with 1,600+ prompts, which conflicts — [MCP Market](https://mcpmarket.com/server/motionsites) [search].

### Inferences
- Ready-made prompts work against the brief's "no generic templates" rule.

### Gaps
- The reviews describe motionsites.**ai**. Nothing was found confirming that motionsites.**co**/mcp is the same business.

## 10. Other design-reference options found

### Takeaway
Inspo MCP is the one worthwhile addition. Mobbin and Refero are paid.

### Cited Findings
- **Inspo MCP (Together AI).** 832 sites and 2,320 pages, desktop and mobile, with a DESIGN.md per site and 15 tools; hosted endpoint is "live and free (no auth)"; MIT; last commit 28 Oct 2026 — [repo](https://github.com/Nutlope/inspo) and [MCP README](https://github.com/Nutlope/inspo/blob/main/apps/mcp/README.md) [src]. The README says it logs tool name, success and duration, never IPs or query text.
- **Inspo cautions.** `TOGETHER_API_KEY` is optional and should never be set, since it would use a separate API account. `get_design_system` fetches the source site live by default; pass `live:false` to stop that. Avoid `npx inspo-mcp install`, which edits the config of every MCP client it finds — same README [src]. "Inspo by Context.dev" is a different product [search].
- **Muzli MCP.** Free account needed; enough for "a page or two a week" — [Muzli](https://muz.li/mcp/) [search].
- **Mobbin MCP.** Paid plans only — [Mobbin](https://mobbin.com/mcp) [search]. **Refero MCP.** Pro, Team or Lifetime plan required — [Refero docs](https://doc.refero.design/mcp/getting-started) [search].
- **Design Inspiration MCP (YonasValentin).** Needs a Serper API key — [Glama](https://glama.ai/mcp/servers/YonasValentin/design-inspiration-mcp-server) [search].
- **Land-book and SiteInspire.** Both refused Sqrap's automated requests, and SiteInspire's robots.txt bars AI crawlers — [Sqrap README](https://github.com/jaequery/sqrap/blob/main/README.md) [src]. Manual browsing only.

### Inferences
- Inspo leans toward product and SaaS sites, so it complements rather than replaces Sqrap.

### Gaps
- No MCP was found for Godly, but it was not searched in depth. Figma Community was not researched. Made Good Designs MCP was reported as free and keyless [search] but not audited.

## 11. Context7

### Takeaway
Adopt without a key. On the free plan it stops at the limit and cannot bill.

### Cited Findings
- Two tools: `resolve-library-id` and `query-docs`, over public library docs; MIT client, private backend; repo updated 30 Dec 2026 — [repo](https://github.com/upstash/context7) [src].
- Free account: 1,000 calls/month. At the limit "requests stop until the next month", with 20 bonus calls a day. Additional calls are "Not available" on Free. Pro is $10/seat/month with $5 per 1,000 extra calls — [plans doc](https://github.com/upstash/context7/blob/master/docs/plans-pricing.mdx) [src].
- Without a key: "Low rate limits", no number published; excess returns 429 — [API guide](https://github.com/upstash/context7/blob/master/docs/api-guide.mdx) [src].
- Plugin alternative: `/plugin marketplace add upstash/context7`, then `/plugin install context7@context7-marketplace`. It uses the same hosted server with browser sign-in — [Claude Code doc](https://github.com/upstash/context7/blob/master/docs/clients/claude-code.mdx) [src].
- Queries written by the assistant are sent to Context7, passed to LLM providers for ranking and stored anonymously; full prompts and code are not sent — [data privacy](https://github.com/upstash/context7/blob/master/docs/security/data-privacy.mdx) [src].
- Library content is community-contributed and not guaranteed accurate or safe — README [src].

### Inferences
- Avoid `npx ctx7 setup`: it signs in and creates a key. If keyless limits prove too low, a free account is low-risk as long as nobody moves it to Pro.

### Gaps
- The keyless limit, and whether sign-up asks for a card (the docs do not mention one).

## 12. Exa MCP

### Takeaway
Safe only without an account. Claude Code already has web search, so it is not needed.

### Cited Findings
- The hosted server "works anonymously with rate limits"; default tools are `web_search_exa` and `web_fetch_exa` — [README](https://github.com/exa-labs/exa-mcp-server) (v3.7.0, MIT, 19 Dec 2026) [src].
- Code defaults for keyless use: 2 queries/s and 50/day — [api/mcp.ts](https://github.com/exa-labs/exa-mcp-server/blob/main/api/mcp.ts) [src]. An article says 150/day [search]; the live value is unknown.
- At the keyless limit it returns a message to create a free account, "No payment method required" — [errorHandler.ts](https://github.com/exa-labs/exa-mcp-server/blob/main/src/utils/errorHandler.ts) [src].
- With an account, requests are blocked at zero credit "until you add more credits or enable auto recharge" — [Exa billing docs](https://exa.ai/docs/reference/billing) [search]. Auto recharge is therefore opt-in, but it is an automatic-charge mechanism.
- Free credit amounts conflict: $10 on onboarding plus $7/month with a card, versus $10/month without one [search].

### Inferences
- If used, keep it keyless: `claude mcp add --transport http exa https://mcp.exa.ai/mcp`. Never add a card.

### Gaps
- Current free-credit terms.

## 13. Other research MCPs

### Takeaway
Playwright is the one to adopt. DeepWiki helps with open-source 3D libraries. Fetch, GitHub and Firecrawl duplicate tools already available.

### Cited Findings
- **Playwright MCP (Microsoft).** Apache-2.0, Node 20+, npm 0.0.88; headed by default, with `--headless` and `--isolated` options — [repo](https://github.com/microsoft/playwright-mcp) [src]. Microsoft notes that its CLI plus skills is more token-efficient for coding agents [src]. It needs no account and drives the Chrome already installed — [MCP quickstart](https://code.claude.com/docs/en/mcp-quickstart) [src].
- **Chrome DevTools MCP (Google).** v1.17.0. Usage statistics are **on by default** (`--no-usage-statistics` turns them off), and performance tools may send URLs to Google's CrUX API (`--no-performance-crux` stops that) — [repo](https://github.com/ChromeDevTools/chrome-devtools-mcp) [src].
- **Fetch reference server.** Needs Python 3.11.5+ or `uvx`; its README warns that it can reach internal addresses — [repo](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch) [src].
- **DeepWiki (Cognition).** Hosted, no authentication, three tools for asking about public GitHub repositories — [repo](https://github.com/CognitionAI/deepwiki) [src]. Use `/mcp`; `/sse` is being deprecated — [Devin docs](https://docs.devin.ai/work-with-devin/deepwiki-mcp) [search].
- **GitHub MCP.** The documented Claude Code setups use a personal access token or an OAuth flow via Docker — [install guide](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-claude.md) [src].
- **Firecrawl.** Keyless `scrape`, `search` and `parse`, rate-limited — [repo](https://github.com/firecrawl/firecrawl-mcp-server) [src]. The free account plan gives 1,000 credits/month with no card and no pay-as-you-go — [pricing](https://www.firecrawl.dev/pricing) [search].

### Inferences
- DeepWiki answers are AI-generated: useful for finding your way around three.js or GSAP source, but confirm against official docs.
- `gh` or the session's built-in GitHub access already covers GitHub needs.

### Gaps
- DeepWiki's rate limits and Firecrawl's keyless caps are unpublished or were not found.

## What must the owner decide?

### Takeaway
Nothing is required to start. Four optional decisions follow.

### Cited Findings
- The account, limit and terms facts behind each decision are cited in sections 1, 3, 6 and 11.

### Inferences
1. **Cloud access:** allow `sqrap.com` and `mcp.context7.com` in the cloud environment, or add both as claude.ai connectors. Laptop use needs neither.
2. **A1 Gallery account:** worth it for 30 calls a week? Recommend only if type and spacing data is needed, and never with a card.
3. **Awwwards MCP:** read Awwwards' terms for commercial use before enabling it.
4. **Free keys:** Context7, Sqrap or DesignTaste, only if keyless limits get in the way. Store any key in an environment variable, never in the repository.

Working rules for all servers: treat returned text as untrusted data, keep confidential MITIN information out of queries, credit sources, and take principles rather than copying layouts, code or images.

### Gaps
- Regards Design, Details and MotionSites should be rechecked only if someone can open their pricing pages directly.
