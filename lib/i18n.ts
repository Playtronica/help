/**
 * Language registry for the multilingual help center.
 *
 * English is the source of truth and is served at the root (`/devices/...`).
 * Every other language is served under a prefix (`/de/devices/...`).
 *
 * See docs/I18N.md for the full architecture.
 */

export const DEFAULT_LANG = "en" as const;

/** Every language code the site can render, English first. */
export const LANG_CODES = ["en", "de", "es", "fr", "ja"] as const;

export type Lang = (typeof LANG_CODES)[number];

/** Language codes other than English — the ones served under a URL prefix. */
export const TARGET_LANGS: Lang[] = ["de", "es", "fr", "ja"];

/** Display metadata for each language. `native` is what the switcher shows. */
export const LANGUAGES: Record<Lang, { native: string; english: string; htmlLang: string }> = {
  en: { native: "English", english: "English", htmlLang: "en" },
  de: { native: "Deutsch", english: "German", htmlLang: "de" },
  es: { native: "Español", english: "Spanish", htmlLang: "es" },
  fr: { native: "Français", english: "French", htmlLang: "fr" },
  ja: { native: "日本語", english: "Japanese", htmlLang: "ja" },
};

export function isLang(value: string): value is Lang {
  return (LANG_CODES as readonly string[]).includes(value);
}

/**
 * Build an in-site path for a given language.
 *   localizedPath("en", "/devices/biotron/")  → "/devices/biotron/"
 *   localizedPath("de", "/devices/biotron/")  → "/de/devices/biotron/"
 *   localizedPath("de", "/")                  → "/de/"
 *
 * The input path is always the canonical English path (no language prefix).
 */
export function localizedPath(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === DEFAULT_LANG) return clean;
  if (clean === "/") return `/${lang}/`;
  return `/${lang}${clean}`;
}

/**
 * Strip a language prefix off a path, returning the canonical English path.
 *   canonicalPath("/de/devices/biotron/")  → "/devices/biotron/"
 *   canonicalPath("/devices/biotron/")     → "/devices/biotron/"
 */
export function canonicalPath(path: string): string {
  const m = path.match(/^\/([a-z]{2})(\/.*)?$/);
  if (m && isLang(m[1]) && m[1] !== DEFAULT_LANG) {
    return m[2] || "/";
  }
  return path;
}

/**
 * Detect the current language from a pathname.
 *   langFromPath("/de/devices/biotron/")  → "de"
 *   langFromPath("/devices/biotron/")     → "en"
 */
export function langFromPath(path: string): Lang {
  const m = path.match(/^\/([a-z]{2})(\/|$)/);
  if (m && isLang(m[1]) && m[1] !== DEFAULT_LANG) return m[1];
  return DEFAULT_LANG;
}

/**
 * The same page in another language, starting from any pathname (prefixed or
 * not). The prefix is only ever removed as a whole path segment — a naive
 * `replace(/^\/(de|es|fr|ja)/, "")` also eats the "/de" of "/devices" and
 * produced `/de/vices/touchme` (404) from the language banner.
 *   switchLanguagePath("/devices/touchme", "de")     → "/de/devices/touchme"
 *   switchLanguagePath("/es/devices/touchme", "de")  → "/de/devices/touchme"
 *   switchLanguagePath("/de/devices/touchme", "en")  → "/devices/touchme"
 */
export function switchLanguagePath(pathname: string, lang: Lang): string {
  return localizedPath(lang, canonicalPath(pathname || "/"));
}

/**
 * True for a root-relative URL that points at a static file from `public/`
 * (illustrations, PDFs, …) rather than at a page. Files exist once, at the
 * root — there is no `/es/illustrations/…` — so they must never get a
 * language prefix. Pages never have a file extension; files always do.
 */
export function isStaticAssetPath(href: string): boolean {
  const pathOnly = href.split(/[?#]/)[0];
  const last = pathOnly.split("/").pop() || "";
  return STATIC_FILE_EXT.test(last);
}

// An explicit list, so a dotted slug such as `/firmware/v1.20` stays a page.
const STATIC_FILE_EXT =
  /\.(svg|png|jpe?g|gif|webp|avif|ico|pdf|txt|xml|json|csv|css|js|mp3|wav|ogg|mp4|webm|zip|mid|midi|woff2?|html?)$/i;

/**
 * Hand-written pages that exist in English only — no `/de/…` twin. The language
 * banner must not offer a translation there, and links to them stay
 * unprefixed. tests/unit/i18n.test.mjs keeps this list equal to what is in app/.
 */
export const ENGLISH_ONLY_ROUTES: readonly string[] = [
  "/education/curriculum",
  "/education/quote",
  "/education/standards",
  "/education/thanks-download",
  "/education/thanks-quote",
];

export function isEnglishOnlyRoute(pathname: string): boolean {
  const p = canonicalPath((pathname || "/").split(/[?#]/)[0]).replace(/\/+$/, "");
  return ENGLISH_ONLY_ROUTES.includes(p);
}

/**
 * Rewrite internal links inside rendered article HTML so they keep the reader
 * in their language. `href="/devices/biotron/"` becomes `href="/de/devices/..."`.
 * External links (https:, mailto:), in-page anchors (#...), links that already
 * carry a language prefix, links to static files, and links to pages that
 * exist in English only are left alone.
 */
export function localizeInternalLinks(
  html: string,
  lang: Lang,
  /** Returns false for a page that exists in English only (no `/de/…` twin),
   *  e.g. `/education/quote/`. Receives the path without query or hash. */
  hasTranslation: (path: string) => boolean = () => true,
): string {
  if (lang === DEFAULT_LANG) return html;
  return html.replace(/href="(\/[^"]*)"/g, (match, href: string) => {
    if (href.startsWith("//")) return match; // protocol-relative — external
    const pathOnly = href.split(/[?#]/)[0];
    if (langFromPath(pathOnly) !== DEFAULT_LANG) return match; // already prefixed
    if (isStaticAssetPath(href)) return match; // public/ file — root only
    if (!hasTranslation(pathOnly)) return match; // English-only page
    return `href="/${lang}${href}"`;
  });
}
