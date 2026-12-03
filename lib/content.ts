import fs from "node:fs";
import { tagShopLinksInHtml } from "./shop";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { DEFAULT_LANG, localizeInternalLinks, type Lang } from "./i18n";

export type Frontmatter = {
  title: string;
  slug: string;
  section: string;
  section_title?: string;
  summary?: string;
  segment?: string | string[];
  deflection_target?: number;
  /** Date of the last meaningful content edit (YYYY-MM-DD). Drives the
   *  90-day hypothesis-log review and CI staleness checks. */
  last_edited?: string;
  /** Priority next-step links from this page — slugs like `/devices/compare/`
   *  that the reader is most likely to want after they finish this page.
   *  Used by the audit to flag orphan pages and by future UI to render a
   *  "you might also need" card. */
  links_out?: string[];
  order?: number;
  /** Free-form publication status. Common values: "edited-YYYY-MM", "new-YYYY-MM",
   *  "draft", "ready-for-build", "live". Pair with last_edited for exact dates. */
  status?: string;
  emoji?: string;
  /** Hide from main sidebar. Page is still routable + searchable + linkable. */
  hide_from_nav?: boolean;
  /** Optional parent page slug — used to nest "advanced" or deep-dive pages under a parent device page. */
  parent?: string;
  /** i18n metadata — present only on translated (non-English) files. See docs/I18N.md. */
  translated_from?: string;
  source_sha?: string;
  translated_at?: string;
  mt?: boolean;
  /** Education-specific fields (lesson pages). Used to emit Course + HowTo JSON-LD. */
  grade_band?: string;
  duration_min?: number;
  device?: string;
  standards?: string[];
  /** Case-study fields. Used to emit Review JSON-LD. */
  case_study_subject?: string;
  case_study_location?: string;
  case_study_sector?: string;
};

export type Page = Frontmatter & {
  filePath: string;
  html: string;
  /** The language this page was rendered in. */
  lang: Lang;
  /** True when this language had no translation and English was served instead. */
  isFallback: boolean;
};

/** Absolute path to the content root for a language. */
function contentRoot(lang: Lang): string {
  return path.join(process.cwd(), "content", lang);
}

function readMarkdownFile(filePath: string, lang: Lang, isFallback: boolean): Page {
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const rawHtml = remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .processSync(content)
    .toString();
  let html = postProcessHtml(rawHtml);
  if (lang !== DEFAULT_LANG) {
    html = localizeInternalLinks(html, lang, (p) => hasTranslatedRoute(p, lang));
  }
  const fm = data as Frontmatter;
  // Every Help → shop link carries utm_source=help and the page it came from.
  const taggedHtml = tagShopLinksInHtml(html, `/${fm.section}/${fm.slug}/`);
  return { ...fm, filePath, html: taggedHtml, lang, isFallback };
}

/**
 * Does `/<lang><path>` exist? Every content page does (untranslated ones fall
 * back to English), and so does every hand-written route that has a twin under
 * `app/<lang>/`. A hand-written route that exists only at the root — today the
 * education portal: `/education/quote/`, `/education/curriculum/`,
 * `/education/standards/` — has no translated twin, so a link to it must stay
 * unprefixed or it 404s.
 */
const translatedRouteCache = new Map<string, boolean>();
function hasTranslatedRoute(routePath: string, lang: Lang): boolean {
  const segments = routePath.split("/").filter(Boolean);
  if (segments.length === 0) return true;
  const key = `${lang}:${segments.join("/")}`;
  const cached = translatedRouteCache.get(key);
  if (cached !== undefined) return cached;

  const appDir = path.join(process.cwd(), "app");
  const hasPage = (...parts: string[]) => fs.existsSync(path.join(appDir, ...parts, "page.tsx"));
  let result = true;
  if (hasPage(...segments) && !hasPage(lang, ...segments)) {
    // Root-only hand-written route — translated only if content also provides it.
    const enRoot = contentRoot(DEFAULT_LANG);
    result =
      segments.length === 1
        ? fs.existsSync(path.join(enRoot, segments[0]))
        : segments.length === 2 && fs.existsSync(path.join(enRoot, segments[0], `${segments[1]}.md`));
  }
  translatedRouteCache.set(key, result);
  return result;
}

// Static export renders hundreds of routes in the same worker. Components such
// as the sidebar and Related section ask for the full catalogue on every route;
// without an export-only cache that re-reads and re-renders every Markdown file
// hundreds of times. Keep development uncached so content edits remain visible.
const staticPagesCache = new Map<Lang, Page[]>();

// Lightweight HTML post-processor:
//  1) Wrap every <table> in <div class="table-wrap"> so horizontal scroll lives
//     inside the table only, not the whole page.
//  2) Tag <blockquote> with a callout class based on the first emoji.
function postProcessHtml(html: string): string {
  // 1) Table wrap
  html = html.replace(
    /<table\b([\s\S]*?)<\/table>/g,
    (match) => `<div class="table-wrap">${match}</div>`,
  );

  // 2) Blockquote callout class from leading emoji
  html = html.replace(
    /<blockquote>([\s\S]*?)<\/blockquote>/g,
    (match, inner: string) => {
      const trimmed = inner.replace(/^[\s\n]*<p>/, "");
      const firstChar = (trimmed.match(/^([^\s<]+)/) || [, ""])[1];
      let cls = "";
      if (/[⚠️🛑🔴❌]/.test(firstChar)) cls = "callout-warn";
      else if (/[💡ℹ️📘🌀]/.test(firstChar)) cls = "callout-info";
      else if (/[🛠️🧬⭐✨🎁🎵🤝]/.test(firstChar)) cls = "callout-tip";
      else if (/[✅🟢]/.test(firstChar)) cls = "callout-success";
      return cls ? `<blockquote class="${cls}">${inner}</blockquote>` : match;
    },
  );

  // 3) remark-html does not add heading IDs. Task-first cards use same-page
  // anchors, so a visually correct card would otherwise change the URL but
  // never move the reader. Keep this slugger aligned with
  // scripts/audit-cross-references.py.
  html = html.replace(
    /<(h2|h3)([^>]*)>([\s\S]*?)<\/\1>/g,
    (match, tag: string, attributes: string, inner: string) => {
      if (/\sid=["'][^"']+["']/.test(attributes)) return match;
      const text = inner.replace(/<[^>]+>/g, "").toLowerCase();
      const id = text
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/[\s-]+/g, "-")
        .replace(/^-|-$/g, "");
      return id ? `<${tag}${attributes} id="${id}">${inner}</${tag}>` : match;
    },
  );

  // 4) YouTube shortcode: {{ youtube: VIDEOID title="optional" }}
  //    becomes a marker the article page replaces with the <LiteYoutube /> component.
  html = html.replace(
    /\{\{\s*youtube:\s*([\w\-]+)(?:\s+title="([^"]+)")?\s*\}\}/g,
    (_m, id: string, title?: string) =>
      `<div data-lite-youtube="${id}" data-lite-youtube-title="${(title || "").replace(/"/g, "&quot;")}"></div>`,
  );

  return html;
}

/**
 * Load every page in a language. The canonical page list always comes from the
 * English tree — so a half-translated language still exposes every page, with
 * untranslated ones falling back to English. This guarantees the site never
 * 404s on a missing translation.
 */
export function getAllPages(lang: Lang = DEFAULT_LANG): Page[] {
  if (process.env.NEXT_OUTPUT_MODE === "export") {
    const cached = staticPagesCache.get(lang);
    if (cached) return cached;
  }

  const out: Page[] = [];
  const enRoot = contentRoot(DEFAULT_LANG);

  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".md") && !entry.name.startsWith("_")) {
        const rel = path.relative(enRoot, full);
        try {
          out.push(loadByRelPath(rel, lang));
        } catch (e) {
          console.warn("skip", full, e);
        }
      }
    }
  }
  walk(enRoot);
  const pages = out.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  if (process.env.NEXT_OUTPUT_MODE === "export") staticPagesCache.set(lang, pages);
  return pages;
}

/** Load one page by its path relative to the content root, with English fallback. */
function loadByRelPath(rel: string, lang: Lang): Page {
  if (lang !== DEFAULT_LANG) {
    const translated = path.join(contentRoot(lang), rel);
    if (fs.existsSync(translated)) {
      return readMarkdownFile(translated, lang, false);
    }
  }
  // English, or fallback for an untranslated page.
  const en = path.join(contentRoot(DEFAULT_LANG), rel);
  return readMarkdownFile(en, lang, lang !== DEFAULT_LANG);
}

/** Load a single page by section + slug, in the requested language (English fallback). */
export function getPage(
  section: string,
  slug: string,
  lang: Lang = DEFAULT_LANG,
): Page | null {
  const rel = path.join(section, `${slug}.md`);
  const enFile = path.join(contentRoot(DEFAULT_LANG), rel);
  if (!fs.existsSync(enFile)) return null;
  return loadByRelPath(rel, lang);
}

export type SectionGroup = {
  section: string;
  section_title: string;
  emoji?: string;
  pages: Page[];
};

export const SECTION_TITLES: Record<
  string,
  { title: string; emoji?: string; order: number; mergeInto?: string }
> = {
  "getting-started": { title: "Getting Started", emoji: "🚀", order: 1 },
  devices: { title: "Your Device", emoji: "🎛️", order: 2 },
  software: { title: "Sound & Software", emoji: "🎵", order: 3 },
  troubleshooting: { title: "Not Working?", emoji: "🔧", order: 4 },
  orders: { title: "Orders & Support", emoji: "📦", order: 5 },
  professionals: { title: "For Pros & Educators", emoji: "🎨", order: 6 },
  // education merges into professionals for sidebar display; URLs stay /education/*
  education: { title: "For Educators", emoji: "🎓", order: 7, mergeInto: "professionals" },
  sound: { title: "Sound & Materials", emoji: "🌿", order: 8 },
  site: { title: "Contact & Info", emoji: "💬", order: 9 },
};

export function groupedNav(lang: Lang = DEFAULT_LANG): SectionGroup[] {
  const pages = getAllPages(lang);
  const groups: Record<string, SectionGroup> = {};
  for (const p of pages) {
    if (p.hide_from_nav) continue;
    const sec = SECTION_TITLES[p.section] || { title: p.section, order: 99 };
    // If this section is configured to merge into another, route its pages there.
    const displaySection = sec.mergeInto ?? p.section;
    const displaySec = SECTION_TITLES[displaySection] || sec;
    if (!groups[displaySection]) {
      groups[displaySection] = {
        section: displaySection,
        section_title: displaySec.title,
        emoji: displaySec.emoji,
        pages: [],
      };
    }
    groups[displaySection].pages.push(p);
  }
  return Object.values(groups).sort(
    (a, b) => (SECTION_TITLES[a.section]?.order ?? 99) - (SECTION_TITLES[b.section]?.order ?? 99),
  );
}

/** Pages that belong to a given parent slug (e.g. all "advanced" pages of /devices/biotron). */
export function getChildren(parentSlug: string, lang: Lang = DEFAULT_LANG): Page[] {
  return getAllPages(lang).filter((p) => p.parent === parentSlug);
}

// ─── Slim navigation ─────────────────────────────────────────────────────────
// The sidebar and mobile drawer are client components. They must NOT receive
// the full Page objects — those carry each page's entire rendered `html`, which
// would serialise the whole site's content into every page's payload, five
// times over (once per language). SlimNav carries only what the nav renders.

export type SlimNavItem = {
  section: string;
  slug: string;
  title: string;
  emoji?: string;
};

export type SlimNavGroup = {
  section: string;
  section_title: string;
  emoji?: string;
  pages: SlimNavItem[];
};

/** Navigation stripped to the fields the sidebar/drawer actually render. */
export function slimNav(lang: Lang = DEFAULT_LANG): SlimNavGroup[] {
  return groupedNav(lang).map((g) => ({
    section: g.section,
    section_title: g.section_title,
    emoji: g.emoji,
    pages: g.pages.map((p) => ({
      section: p.section,
      slug: p.slug,
      title: p.title,
      emoji: p.emoji,
    })),
  }));
}
