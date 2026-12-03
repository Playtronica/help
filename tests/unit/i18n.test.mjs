import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const i18n = await loadTs("lib/i18n.ts");
const { switchLanguagePath, localizeInternalLinks, isStaticAssetPath, canonicalPath, langFromPath, isEnglishOnlyRoute, ENGLISH_ONLY_ROUTES } = i18n;

test("language banner: /devices keeps its \"de\" (was /de/vices/touchme → 404)", () => {
  for (const lang of ["de", "es", "fr", "ja"]) {
    assert.equal(switchLanguagePath("/devices/touchme", lang), `/${lang}/devices/touchme`);
    assert.equal(switchLanguagePath("/devices/touchme/", lang), `/${lang}/devices/touchme/`);
  }
});

test("language banner: sections that start with a language code are not cut", () => {
  // de-vices, es-…, fr-…, ja-… — any path whose first segment merely starts
  // with a language code must survive untouched.
  assert.equal(switchLanguagePath("/devices/", "fr"), "/fr/devices/");
  assert.equal(switchLanguagePath("/essentials/x/", "de"), "/de/essentials/x/");
  assert.equal(switchLanguagePath("/france/", "ja"), "/ja/france/");
  assert.equal(switchLanguagePath("/jazz/", "es"), "/es/jazz/");
  assert.equal(canonicalPath("/devices/touchme"), "/devices/touchme");
  assert.equal(langFromPath("/devices/touchme"), "en");
});

test("language banner: switching between languages and back to English", () => {
  assert.equal(switchLanguagePath("/es/devices/touchme/", "de"), "/de/devices/touchme/");
  assert.equal(switchLanguagePath("/de/devices/touchme/", "en"), "/devices/touchme/");
  assert.equal(switchLanguagePath("/de", "en"), "/");
  assert.equal(switchLanguagePath("/de/", "fr"), "/fr/");
  assert.equal(switchLanguagePath("/", "ja"), "/ja/");
  assert.equal(switchLanguagePath("", "ja"), "/ja/");
});

test("translated articles: page links get the language prefix", () => {
  assert.equal(
    localizeInternalLinks('<a href="/devices/biotron/">x</a>', "es"),
    '<a href="/es/devices/biotron/">x</a>',
  );
  assert.equal(
    localizeInternalLinks('<a href="/devices/biotron/#contacts">x</a>', "ja"),
    '<a href="/ja/devices/biotron/#contacts">x</a>',
  );
});

test("translated articles: files from public/ never get a language prefix", () => {
  const svg = '<a href="/illustrations/biotron/biotron-top.svg?v=contacts-2026-09-29">x</a>';
  const pdf = '<a href="/education/playtronica-lesson-1.pdf">x</a>';
  for (const lang of ["de", "es", "fr", "ja"]) {
    assert.equal(localizeInternalLinks(svg, lang), svg);
    assert.equal(localizeInternalLinks(pdf, lang), pdf);
  }
  assert.equal(isStaticAssetPath("/illustrations/biotron/biotron-top.svg?v=1"), true);
  assert.equal(isStaticAssetPath("/og-default.png"), true);
  assert.equal(isStaticAssetPath("/devices/biotron/"), false);
  assert.equal(isStaticAssetPath("/devices/biotron"), false);
});

test("translated articles: external, anchor and already-prefixed links are left alone", () => {
  for (const html of [
    '<a href="https://playtronica.com/a.b/">x</a>',
    '<a href="//cdn.example.com/x">x</a>',
    '<a href="#top">x</a>',
    '<a href="mailto:support@playtronica.com">x</a>',
    '<a href="/de/devices/biotron/">x</a>',
  ]) {
    assert.equal(localizeInternalLinks(html, "es"), html);
  }
  // English is never rewritten.
  assert.equal(localizeInternalLinks('<a href="/devices/">x</a>', "en"), '<a href="/devices/">x</a>');
  // "/devices" is not "already prefixed with de".
  assert.equal(localizeInternalLinks('<a href="/devices/">x</a>', "fr"), '<a href="/fr/devices/">x</a>');
});

test("translated articles: links to English-only pages stay unprefixed", () => {
  const englishOnly = new Set(["/education/quote/", "/education/curriculum/", "/education/standards/"]);
  const has = (p) => !englishOnly.has(p);
  for (const lang of ["de", "es", "fr", "ja"]) {
    assert.equal(
      localizeInternalLinks('<a href="/education/quote/?from=guide#form">x</a>', lang, has),
      '<a href="/education/quote/?from=guide#form">x</a>',
    );
    assert.equal(
      localizeInternalLinks('<a href="/education/welcome/">x</a>', lang, has),
      `<a href="/${lang}/education/welcome/">x</a>`,
    );
  }
});

test("files are recognised by a known extension; dotted slugs stay pages", () => {
  for (const f of ["/a/b.svg", "/a/b.PDF?v=1", "/a/b.png#x", "/a/lesson-1.pdf"]) assert.equal(isStaticAssetPath(f), true, f);
  for (const p of ["/firmware/v1.20", "/x/v1.2.10/", "/x/file.name", "/devices/touchme/", "/"]) assert.equal(isStaticAssetPath(p), false, p);
  assert.equal(localizeInternalLinks('<a href="/firmware/v1.20">x</a>', "de"), '<a href="/de/firmware/v1.20">x</a>');
});

test("a link that already has a language prefix is not prefixed again, with ? or # too", () => {
  assert.equal(localizeInternalLinks('<a href="/fr#a">x</a>', "es"), '<a href="/fr#a">x</a>');
  assert.equal(localizeInternalLinks('<a href="/de?x=1">x</a>', "es"), '<a href="/de?x=1">x</a>');
});

test("language banner is not offered on English-only pages; the list matches app/", async () => {
  assert.equal(isEnglishOnlyRoute("/education/quote/"), true);
  assert.equal(isEnglishOnlyRoute("/education/quote"), true);
  assert.equal(isEnglishOnlyRoute("/education/"), false);
  assert.equal(isEnglishOnlyRoute("/devices/touchme/"), false);
  const fs = await import("node:fs");
  const path = await import("node:path");
  const app = path.join(process.cwd(), "app");
  const langs = ["de", "es", "fr", "ja"];
  const found = [];
  (function walk(dir, rel) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (!rel && langs.includes(e.name)) continue;
        if (e.name.startsWith("[")) continue;
        walk(path.join(dir, e.name), rel + "/" + e.name);
      } else if (e.name === "page.tsx" && rel) {
        const twin = langs.every((l) => fs.existsSync(path.join(app, l, rel, "page.tsx")));
        const seg = rel.split("/").filter(Boolean);
        const en = path.join(process.cwd(), "content", "en");
        const fromContent = seg.length === 1 ? fs.existsSync(path.join(en, seg[0])) : fs.existsSync(path.join(en, seg[0], seg[1] + ".md"));
        if (!twin && !fromContent) found.push(rel);
      }
    }
  })(app, "");
  assert.deepEqual(found.sort(), [...ENGLISH_ONLY_ROUTES].sort());
});
