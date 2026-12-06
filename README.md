# Playtronica Help Center

[![CI](https://github.com/Playtronica/help/actions/workflows/ci.yml/badge.svg)](https://github.com/Playtronica/help/actions/workflows/ci.yml)
[![License: MIT (code) + CC-BY-4.0 (content)](https://img.shields.io/badge/license-MIT_%2B_CC--BY--4.0-black.svg)](LICENSE)
[![Live site](https://img.shields.io/badge/live-help.playtronica.com-orange.svg)](https://help.playtronica.com)
[![Built with Next.js](https://img.shields.io/badge/built_with-Next.js_14-black.svg)](https://nextjs.org/)
[![Hosted on Cloudflare Pages](https://img.shields.io/badge/hosted_on-Cloudflare_Pages-f38020.svg)](https://pages.cloudflare.com/)

The complete documentation, manuals, and troubleshooting library for [Playtronica](https://playtronica.com) — the small Berlin/Lisbon studio that builds MIDI devices for turning plants, bodies, fruit, and everyday objects into musical instruments.

This is the **source code and the source of truth** for [help.playtronica.com](https://help.playtronica.com). Every page on the live help center is one Markdown file in this repository.

## Start any help task here

```bash
./help
./help status
./help find "the customer's question"
./help gap import-drafter
./help gap next
```

The command finds the closest live article and tracks any missing reusable answer from the original ticket through verification, publication, and later observation. Private evidence stays in `~/ProjectData/Playtronica/help-loop`; it is never committed to this public repository. See **[docs/HELP-LOOP.md](docs/HELP-LOOP.md)** for the complete workflow.

> **Why open-source?** Because the help center is more useful when AI tools, search engines, makers, educators, and integrators can read it, link it, fork it, and translate it. The content is licensed CC-BY-4.0 so anyone can quote, remix, and republish it with attribution.

---

## What you will find here

- **40+ Markdown articles** covering Playtronica devices — TouchMe, Playtron, Biotron, Orbita, Scales, and the MIDI Marshmellow USB MIDI host — plus connecting to DAWs, online synths, mobile apps, and grounding physics.
- **A brutalist, mobile-first Next.js site** with sub-50 ms search via [Pagefind](https://pagefind.app/), no client-side JavaScript bloat, and a documented design system (`docs/DESIGN-TOKENS.md`).
- **A documented writing process**: voice specification, quality-review rubric, and a monthly refresh loop — see `docs/`.
- **Optional AI-search surfaces**: `llms.txt`, JSON-LD structured data, OpenGraph metadata, sitemap, robots.txt — built for ChatGPT, Claude, Perplexity, and Google.

---

## Quick start

```bash
git clone https://github.com/Playtronica/help.git
cd help
npm install
npm run dev          # http://localhost:3001
```

That is the whole setup. No database, no CMS, no API keys required.

To build the production bundle (static HTML + Pagefind index + AI-search files):

```bash
npm run build           # writes everything to out/
npx serve out
```

Cloudflare Pages runs this command on every push to `main` and deploys the `out/` directory.

---

## Project structure

```
.
├── app/                    Next.js App Router pages
│   ├── layout.tsx          Header + sidebar shell, JSON-LD injection
│   ├── page.tsx            Homepage (bento grid)
│   └── [section]/[slug]/   Dynamic article route
├── components/             SearchBar, Sidebar, FeedbackWidget, Analytics, …
├── content/en/             Source of truth — every public page as Markdown
│   ├── getting-started/
│   ├── devices/
│   ├── software/
│   ├── troubleshooting/
│   ├── orders/
│   ├── sound/
│   ├── professionals/
│   └── site/
├── lib/                    content loader, whatsapp-feedback helper, …
├── public/                 _headers, _redirects, illustrations, llms.txt
├── scripts/                build-search-index.mjs, audit-cross-references.py
├── docs/                   Voice spec, design tokens, AI-SEO, process
└── .github/                Issue + PR templates, CI workflow
```

---

## Add or edit a page

Every page is plain Markdown with YAML frontmatter:

```markdown
---
title: "Track your order"
slug: track-your-order
section: orders
summary: "One-line description used for SEO meta and search snippets."
order: 1
status: edited-2026-05
emoji: 🔍
---

Real content starts here. Use H2 (`##`) for sections, blockquotes for callouts.
```

Drop the file into `content/en/<section>/<slug>.md`, run `npm run dev`, the sidebar picks it up. Run `npm run audit` before committing to validate every internal link and anchor.

Conventions and the voice we write in: see **[docs/VOICE.md](docs/VOICE.md)**. Style scoring rubric: **[docs/REVIEW-PROMPT.md](docs/REVIEW-PROMPT.md)**.

---

## Search

[Pagefind](https://pagefind.app/) indexes the built HTML at deploy time. `data-pagefind-body` wraps article content; `data-pagefind-meta="title"` marks each title. The `SearchBar` component fetches `/_pagefind/pagefind.js` lazily on first input.

In dev mode (`npm run dev`) we use a lightweight JSON index generated by `scripts/build-search-index.mjs` so search-in-body works without running a production build.

---

## AI-search & SEO

We treat AI search (ChatGPT, Claude, Perplexity, You.com, Brave Leo, Arc Max…) as a first-class traffic source equal to Google. Every page ships with:

- A short `summary` in frontmatter that becomes `<meta name="description">` and Open Graph description.
- JSON-LD structured data — `Article` schema on articles, `FAQPage` on pages with collapsible FAQ blocks.
- OpenGraph + Twitter card metadata.
- A site-wide `llms.txt` ([emerging standard](https://llmstxt.org/)) and `llms-full.txt` for LLM crawlers.
- A `robots.txt` that explicitly allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended, Bytespider, and other major AI crawlers.

Full rationale and configuration: **[docs/AI-SEO.md](docs/AI-SEO.md)**.

---

## Analytics

Every tracker is optional. Set the env var, the tracker activates. Leave it unset, it is a no-op.

| Tracker | Env var | What for |
|---|---|---|
| Google Analytics 4 | `NEXT_PUBLIC_GA4_ID` | Funnel, source/medium, Shopify cross-domain attribution |
| Microsoft Clarity | `NEXT_PUBLIC_CLARITY_ID` | Heatmaps and session recordings |
| Cloudflare Web Analytics | `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN` | Cookieless real-user performance |
| WhatsApp feedback | `NEXT_PUBLIC_WHATSAPP_FEEDBACK_NUMBER` | Direct-to-team feedback channel (optional) |

Copy `.env.example` to `.env.local` for local dev. Set the same vars in **Cloudflare Pages → Settings → Environment Variables** for production.

---

## Contributing

Spotted a typo, a broken link, a wrong instruction? Open an issue or send a pull request — we read every one.

- **Quick fixes** (typos, broken links, factual errors): use the [GitHub web editor](https://github.com/Playtronica/help/edit/main/content/en/) to edit a Markdown file directly. Submit as a pull request.
- **New pages or larger changes**: read [CONTRIBUTING.md](CONTRIBUTING.md) first. The voice we write in is unusual on purpose and worth a look before you write.
- **Community discussion**: open a thread in [GitHub Discussions](https://github.com/Playtronica/help/discussions).
- **Security issues**: see [SECURITY.md](SECURITY.md).

All contributors agree to our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## License

- **Code** (everything in `app/`, `components/`, `lib/`, `scripts/`, `public/_*`, config files) — [MIT License](LICENSE).
- **Content** (everything in `content/`, `docs/`, illustrations and screenshots authored by Playtronica) — [Creative Commons Attribution 4.0 International (CC-BY-4.0)](https://creativecommons.org/licenses/by/4.0/).

Quote, fork, translate, redistribute. Just attribute "Playtronica Help Center" with a link back to [help.playtronica.com](https://help.playtronica.com).

Some third-party assets — product photos, YouTube embeds, app icons — are owned by their respective creators and used under fair-use for documentation purposes.

---

## Acknowledgements

Built with [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), [Pagefind](https://pagefind.app/), [remark](https://github.com/remarkjs/remark), and a lot of feedback from [the Playtronica Friends community on Facebook](https://www.facebook.com/groups/playtronica). The voice and structure were shaped over a hundred sessions of [Claude](https://claude.ai) reading every support thread we ever sent.

The hardware itself is dreamed up and assembled by [Andrey Manirko](https://playtronica.com/about) and the Playtronica team in Berlin and Lisbon.

---

*Last meaningful update: 2026-05-20. See [CHANGELOG.md](CHANGELOG.md) for the version history.*

## Amplitude candidate (not deployed)

`NEXT_PUBLIC_AMPLITUDE_KEY` enables the optional consent control for the existing Playtronica EU project. Reuse its public browser key, not a server credential. Missing/invalid key leaves the adapter and its UI off. `CF_PAGES_COMMIT_SHA` (or `NEXT_PUBLIC_ANALYTICS_BUILD`) supplies the revision; unknown stays explicit.

No SDK loads and no Amplitude event is recorded until the visitor chooses Allow. The browser-local `playtronica:analytics-consent:v1` choice uses the apps' `yes`/`no` contract. Revocation opts the isolated instance out, resets its identity, and clears only this project's `AMP_` local storage; a later opt-in creates a fresh isolated instance. Blocked storage keeps the current page choice in memory only. Existing GA4/Clarity configuration is unchanged; this control is explicitly Amplitude-only.

Help and Education use the same code. `functions/_middleware.ts` internally rewrites the Education hostname to `/education/*`; analytics records the actual browser hostname/path and `site=education` for that hostname. Metadata: `site`, `host`, `environment`, `build`, `schema_version=1`, `event_origin=browser_sdk`.

The adapter records explicit Page Viewed and selected Shop/App/Contact Link Clicked events. No raw text, search terms, form inputs, mailto address, or click autocapture. URLs use the shared app sanitizer and omit hashes, identity handoff, auth/checkout identifiers and unapproved query fields. Incoming identity overrides are removed before SDK initialization; this adapter does not create Help→shop ID handoffs. Clicks/thanks-page visits are not successful forms, downloads, resolved support cases, or paid B2B orders. Integrate such outcomes only at a verified successful API response.

Browser SDK2.52.0 is pinned, EU only, remote config/diagnostics/autocapture/replay disabled, identity local to the hostname. The SDK is a named instance, independent from any pre-existing global default instance. The normalizer is copied from the apps' `core/analytics.mjs` as one contract, not independently redesigned.

Run `node --test tests/amplitude-client.test.mjs`, then the normal build/Help checks in an isolated checkout with dependencies. Local adapter tests are not a production ingestion or full browser verification. Deploy/main/master and existing form handlers are untouched.


Amplitude search metadata (candidate): the existing SearchBar debounce/dedupe/stale-result guard calls trackSearch after its returned results. The Amplitude-only bridge passes no search term: only query_length_bucket (2-5/6-15/16-60/61+) and displayed_results (0..8), result_limit=8, safe page_path and the common context. The count is capped displayed hits, not the engine total or proof that an article solved the task. Before Allow, during SDK startup, after revoke or dispose it is dropped rather than queued. Existing GA4/Clarity behavior is unchanged. Education form submit/thank-you visits are not labelled as delivered/qualified leads.
