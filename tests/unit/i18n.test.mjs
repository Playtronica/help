import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const i18n = await loadTs("lib/i18n.ts");
const { switchLanguagePath, localizeInternalLinks, isStaticAssetPath, canonicalPath, langFromPath } = i18n;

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
