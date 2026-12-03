# Changelog

All notable changes to the Playtronica Help Center.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates are ISO-8601.

## [Unreleased]

### Fixed / Added — language banner, file links in translations, old URLs, search and contact events (2026-12-03)
- **Fixed — language banner:** on `/devices/*` the "read this page in your language" banner linked to `/de/vices/…` (404) because the prefix regex also ate the "/de" of "/devices". The banner now uses `switchLanguagePath` (`lib/i18n.ts`), which removes a language prefix only as a whole path segment.
- **Fixed — files in translated pages:** links to files from `public/` (illustrations, the lesson PDF) got a language prefix in `/de|es|fr|ja/` pages (`/es/illustrations/biotron/biotron-top.svg` → 404). `localizeInternalLinks` (moved to `lib/i18n.ts`) leaves files alone. The same function no longer prefixes links to pages that exist in English only (`/education/quote/`, `/education/curriculum/`, `/education/standards/` → were `/de/education/quote/` 404). One dead link to a page that never existed (`/getting-started/browsers`) removed from `troubleshooting/touchme-not-recognized.md`. `scripts/check-built-help.py` now fails the build if any built page links to an internal page or file that is not in `out/` (and is not a `_redirects` source).
- **Added — redirects:** 8 old Super.so article URLs (`/ableton/*`, `/daws/*`, `/mobile/*`, `/software/connect`) → nearest live article, in `public/_redirects`.
- **Added — measurement, no visual change:** GA4 + Clarity events `search` (`search_term`, `results_count`) from the search box and `contact_click` (`method` = email / whatsapp, `page_path`) from one click listener in the layout (`components/ContactClickTracker.tsx`, `lib/analytics-events.ts`). Only the channel and the page are sent for a contact click — no address, number or message. A search term with an email or a long number is sent as `[redacted]`, and terms are cut to 60 characters. The language banner is hidden on English-only pages (schools portal forms); the build check fails if a redirect shadows a built page.
- **Tests:** `npm run test:unit` (`tests/unit/`, plain `node --test`).
- **Rollback:** `git revert` this commit, then push to `main`. Cloudflare Pages redeploys in 10–50 min.

### Removed — education portal prices and closed pilot (2026-11-12)
- **What:** Class Pack prices (Starter €390, Class Pack 10 €1,380, Class Pack 30 €3,690, District from €15,000) and the closed Fall 2026 pilot removed from education.playtronica.com. Sets are now "Quote on request"; the quote form is unchanged. Andrey's decision 12.11 (P22 "Убрать", P8 "Да, выложить"). B2B prices now follow the B2B canon: website price excl. VAT, education discount.
- **Where:** `app/education/*` (pilot and thanks-pilot pages deleted), `content/en/education/` (welcome, K-12 guide, 3 case studies), and 8 × 301 redirects for `/pilot`, `/thanks-pilot`, `/education/pilot`, `/education/thanks-pilot` → `/quote/` in `public/_redirects`.
- **Rollback:** `git revert` this commit, then push to `main`. Cloudflare Pages redeploys in 10–50 min.

### Added — self-improving system layer
- **`scripts/audit-help-system.py`** — reproducible 5-method system audit (GAP / Bottlenecks / Staleness / SO Patterns / Leverage Points). Outputs JSON or human-readable text. Runs in CI as an informational check, and from the monthly Cowork scheduled task.
- **`scripts/check-internal-consistency.py`** — blocking CI gate. Catches non-canonical service URLs, SLA-phrase drift in "Still stuck" footers, hard-coded calendar dates, broken internal links, and stale `status:` markers.
- **`scripts/rebuild-hypothesis-log.py`** + **`content/_data/hypotheses.json`** — every help-center page registered as a hypothesis with a `next_check_in` 90 days out. Failed hypotheses are the system's most valuable output.
- **`scripts/classify-feedback.py`** — takes a WhatsApp export or email digest, classifies each message via Claude API into `broken-link / missing-topic / unclear-writing / wrong-device / bug-report / question-not-feedback / praise / off-topic`, outputs ranked top-5 actionable categories. Closes the P5.1 Antifragility loop for the help center.
- **`scripts/check-deflection-vs-tickets.py`** — compares `deflection_target` from frontmatter with real Freshdesk ticket volume, labels each page GREEN / YELLOW / RED / UNKNOWN.
- **`docs/SELF-IMPROVING-SYSTEM.md`** — master architecture doc for the four loops.
- **`docs/HYPOTHESIS-LOG.md`** — how the 90-day review of each page works.
- **Cowork monthly scheduled task** `help-center-system-audit` runs the audit on the 1st of each month, generates a fresh HTML report, surfaces P0 items in chat.

### Added — content (2026-06-20)
- **"Works great with Biotron" section** on `/devices/biotron/` — upsell block with patches, Orbita+Biotron Duo, USB-C data cable, and Starter Kit. Biotron is the #1 traffic page and ships without a cable; the section serves both as sales enablement and practical help.
- **USB data-cable warning** at the top of `/software/connecting/` — most common reason a device isn't recognised. Also added `settings.playtronica.com` to Related pages.
- **"Next Lesson" navigation** on education lessons 1–4 and "Back to Education Hub" on lesson 5 — lessons were dead ends with no onward path after finishing.

### Added — content — side-by-side spec matrix, in-the-box comparison, software compatibility, decision tree, prices, and bundles. Pulled from live Shopify catalog data so prices and SKUs are real.
- **Accessories page rewrite** at `/getting-started/accessories/` — full catalog of cables, adapters, conductive materials, patches, clips, cases, wearables, bundles, and the IO-Lights third-party device. Each item is described by purpose and pairing, not just listed.
- **Selection-aware WhatsApp button** — when the reader highlights text on a page, the floating feedback button changes from "What's missing?" to "📍 Send selection" and becomes a direct `<a href>` to the wa.me deeplink carrying the highlighted text. Solves the iOS-Safari tap-on-tooltip-over-selection bug where the first tap was eaten by the OS selection-dismiss.
- **Legacy URL preservation in `public/_redirects`** — extended from 23 to 70+ rules so every old Super.so help center path (e.g. `/orbita`, `/playtron-faq`, `/returns`, `/community`) 301s to its new sectioned URL. Protects Google rankings and any external links pointing to old paths.

### Changed
- **Orbita main page** — moved the "handle only the parts" safety block from the top to the bottom of the page (the warning is most relevant after the reader has finished setting up, not before). Quick-start step 3 now mentions "touch the turntable" as a manual alternative to the motor. Replaced the YouTube quick-start video with `SC3FL1LeRVM`. Web settings link now points at `synth.playtronica.com/settings` (current home) with the older `playtronica.github.io/WebMidiOrbita` as a backup link. Firmware update step numbering merged from `1-5` + restarting `1-2` into a single continuous `1-7` list.
- **Track-your-order page** — email addresses normalised throughout: `support@playtronica.com` is shown as a bare address followed by the subject line on a separate clause, replacing inline `[email us](...)` patterns that visually merged the address with the surrounding sentence.
- **Returns and refunds page** — added an explicit warning not to ship returns to Estonia (or to any address found online) until the user has received our confirmation email with the routed return address. Packages sent before confirmation may be lost in transit.
- **B2B page** — rewrote the tone from formal/procedural ("for orders of 10 units we issue formal quotes and offer institutional pricing") to warm and human while keeping the same offer (bulk pricing, VAT-friendly invoicing, setup advice, consolidated shipping).
- **Pricing and discounts page** — removed the 7-day price-match clause entirely. Forgot-a-code path kept but reframed as case-by-case rather than a hard 7-day rule. Softened the B2B paragraph to match the new B2B-page tone.

## [1.0.0] — 2026-05-20

First public open-source release. Cloudflare Pages cutover at `help.playtronica.com`.

### Added
- Full content set of 42 articles across 8 sections (devices, software, troubleshooting, getting-started, sound, orders, professionals, site).
- Brutalist mobile-first design (F1 token system) — `docs/DESIGN-TOKENS.md`.
- Pagefind static search at production; JSON-index fallback for dev mode.
- WhatsApp feedback channel (env-var-gated, opt-in for forks).
- Returns-and-refunds policy page and pre-purchase contact category.
- Contributor-facing documentation in `docs/`: voice spec, review prompt, design tokens, AI-SEO posture, monthly-refresh runbook, post-push checklist.
- Cross-reference audit script (`scripts/audit-cross-references.py`).
- External link health checker (`scripts/check-external-links.py`).
- llms.txt, llms-full.txt, robots.txt, sitemap.xml, JSON-LD structured data on every page.
- OpenGraph + Twitter card metadata, with a generated `og-default.png` social image.
- Favicon and Apple touch icon (`app/icon.png`, `app/apple-icon.png`).
- Custom 404 page (`app/not-found.tsx`) that routes lost readers to the most-asked pages.
- "Edit this page on GitHub" link in every article footer; `content/README.md` editor guide.
- Issue templates, pull request template, CI workflow, `package-lock.json` for reproducible installs.
- Four-pass review system (mechanical, user journeys, ecommerce friction, trust signals).
- Multilingual support — German, Spanish, French, Japanese. Language-prefixed routes, language switcher, hreflang alternates, multilingual sitemap, English fallback for untranslated pages. `source_sha` staleness tracking (`npm run i18n:status`). Claude-API translation pipeline — `scripts/translate-pages.mjs` + a GitHub Action that opens a translation PR. Architecture in `docs/I18N.md`.
- `security.txt` (RFC 9116) at `/.well-known/security.txt`.
- Dual license: MIT (code) + CC-BY-4.0 (content).

### Changed
- Migrated from the old single-page `help.playtronica.com` (Super.so) to a Next.js + Markdown architecture hosted on Cloudflare Pages.
- Every device page rewritten around its real-life use case (TouchMe — two-people demo; Biotron — plants as instruments; Playtron — grounding-first; Orbita — magnetic-tracks; Scales — weight-to-pitch).
- Troubleshooting hub rebuilt from clustered support-corpus topics.
- Community page reframed: "looking for a new home" — pointing toward this repository's GitHub Discussions and the existing Facebook group.

### Security
- Personal WhatsApp number moved out of source into `NEXT_PUBLIC_WHATSAPP_FEEDBACK_NUMBER` env var; removed the last hardcoded copy from `content/site/contact.md`.
- Next.js `14.2.5 → 14.2.35` and postcss `8.4.41 → 8.5.10` — `npm audit` critical advisory plus two highs resolved. Remaining advisories affect server-side code paths a static export does not expose; documented in `SECURITY.md`.
- `.env*` files in `.gitignore` (except `.env.example`).
- Generated artefacts (`out/`, `.next/`, `public/_pagefind/`, `public/search-index.json`, `public/llms*.txt`, `public/sitemap.xml`) gitignored.

[Unreleased]: https://github.com/Playtronica/help/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Playtronica/help/releases/tag/v1.0.0
