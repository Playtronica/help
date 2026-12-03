#!/usr/bin/env python3
"""Fail a static Help build when customer-critical assets are missing."""

from pathlib import Path
from urllib.parse import unquote
import json
import re


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"


def require(path: Path, errors: list[str]) -> str:
    if not path.is_file():
        errors.append(f"missing build artifact: {path.relative_to(ROOT)}")
        return ""
    return path.read_text(encoding="utf-8", errors="replace")


def article(html: str, label: str, errors: list[str]) -> str:
    match = re.search(r"<article[^>]*data-pagefind-body[^>]*>(.*?)</article>", html, re.DOTALL)
    if not match:
        errors.append(f"missing article body in {label}")
        return html
    return match.group(1)


def main() -> int:
    errors: list[str] = []
    require(OUT / "_pagefind/pagefind.js", errors)
    fallback_index = json.loads(require(ROOT / "public/search-index.json", errors) or "[]")
    searchable_sources = 0
    searchable_urls: list[str] = []
    for source in (ROOT / "content/en").rglob("*.md"):
        raw = source.read_text(encoding="utf-8", errors="replace")
        if re.search(r"^hide_from_search:\s*true\s*$", raw, re.MULTILINE):
            continue
        slug = re.search(r"^slug:\s*([^\s]+)\s*$", raw, re.MULTILINE)
        section = re.search(r"^section:\s*([^\s]+)\s*$", raw, re.MULTILINE)
        if slug and section:
            searchable_sources += 1
            searchable_urls.append(
                f"https://help.playtronica.com/{section.group(1)}/{slug.group(1)}/"
            )
    if len(fallback_index) != searchable_sources:
        errors.append(
            f"fallback search covers {len(fallback_index)} of {searchable_sources} searchable EN articles"
        )
    llms = require(OUT / "llms.txt", errors)
    sitemap = require(OUT / "sitemap.xml", errors)
    for url in searchable_urls:
        if url not in llms:
            errors.append(f"llms.txt omits searchable article: {url}")
        if url not in sitemap:
            errors.append(f"sitemap.xml omits searchable article: {url}")
    biotron = article(require(OUT / "devices/biotron/index.html", errors), "Biotron", errors)
    offline = article(require(OUT / "software/biotron-offline-settings/index.html", errors), "offline Settings", errors)
    midi = article(require(OUT / "software/biotron-midi-cc/index.html", errors), "Biotron MIDI", errors)
    reset = article(require(OUT / "troubleshooting/firmware-reset/index.html", errors), "firmware reset", errors)

    for label, body in {
        "Biotron": biotron,
        "offline Settings": offline,
        "Biotron MIDI": midi,
        "firmware reset": reset,
    }.items():
        if len(re.findall(r"<h1\b", body)) != 1:
            errors.append(f"{label} must render exactly one H1")
        if len(re.findall(r'class="task-card"', body)) != 4:
            errors.append(f"{label} must start with four task-first navigation cards")
        ids = set(re.findall(r'\bid="([^"]+)"', body))
        for anchor in re.findall(r'<a[^>]+href="#([^"]+)"', body):
            if anchor not in ids:
                errors.append(f"{label} task link #{anchor} has no built heading target")

    required_biotron = [
        "task-grid",
        "not permission to bridge contacts",
        "/software/biotron-offline-settings/",
    ]
    for marker in required_biotron:
        if marker not in biotron:
            errors.append(f"Biotron build is missing safety marker: {marker}")

    if "MIDI Clock is not required for CC" not in offline:
        errors.append("offline/DAW build is missing the MIDI Clock/CC boundary")
    if "Wait for revision confirmation" not in reset or "biotron-boot-area.svg" not in reset:
        errors.append("firmware reset build is missing the Biotron revision gate")
    if "facebook.com/groups/playtronica" in biotron or "facebook.com/groups/playtronica" in reset:
        errors.append("Biotron recovery still routes support through Facebook")

    css = "\n".join(
        path.read_text(encoding="utf-8", errors="replace")
        for path in (OUT / "_next/static/css").glob("*.css")
    )
    for font_url in re.findall(r'url\(["\']?(/fonts/[^)"\']+)', css):
        if not (OUT / font_url.lstrip("/")).is_file():
            errors.append(f"built CSS requests missing font: {font_url}")

    # Every internal link and file reference in every built page must resolve:
    # a file in out/, a page (dir with index.html, or <path>.html), or a source
    # in _redirects. This is what catches a language prefix on a file
    # (/es/illustrations/…), on an English-only page (/de/education/quote/),
    # and a link to a page that does not exist.
    redirect_sources = set()
    redirect_targets: dict[str, str] = {}
    for line in (ROOT / "public/_redirects").read_text(encoding="utf-8").splitlines():
        parts = line.split()
        if len(parts) >= 2 and parts[0].startswith("/"):
            redirect_sources.add(parts[0].rstrip("/") or "/")
            redirect_targets[parts[0].rstrip("/") or "/"] = parts[1]

    def resolves(url_path: str) -> bool:
        rel = unquote(url_path).lstrip("/")
        target = OUT / rel
        if target.is_file() or (target / "index.html").is_file():
            return True
        if rel and (OUT / f"{rel.rstrip('/')}.html").is_file():
            return True
        return (url_path.rstrip("/") or "/") in redirect_sources

    link_ref = re.compile(r'(?:href|src)="((?:https://help\.playtronica\.com)?/[^"]*)"')
    broken_links: dict[str, str] = {}
    for page in OUT.rglob("*.html"):
        html = page.read_text(encoding="utf-8", errors="replace")
        for raw in set(link_ref.findall(html)):
            ref = raw.replace("https://help.playtronica.com", "", 1).replace("&amp;", "&")
            ref = re.split(r"[?#]", ref)[0]
            if not ref.startswith("/") or ref.startswith("//"):
                continue
            if ref.startswith(("/cdn-cgi/", "/api/")):
                continue  # served by Cloudflare / Pages Functions, not by the export
            if not resolves(ref):
                broken_links.setdefault(ref, str(page.relative_to(OUT)))
    for ref, first_page in sorted(broken_links.items()):
        errors.append(f"built page links to a missing page or file: {ref} (first seen in {first_page})")

    # A redirect must never take over an address where a real page is built.
    for src in sorted(redirect_sources):
        if "*" in src or ":" in src or src == "/":
            continue
        if redirect_targets[src].startswith(src + "/"):
            continue  # a section address sent on to its own landing page — intended
        built = OUT / src.lstrip("/")
        if built.is_file() or (built / "index.html").is_file():
            errors.append(f"_redirects rule shadows a built page: {src}")

    # The language banner must never cut "/de" out of "/devices".
    for bad in OUT.rglob("vices"):
        errors.append(f"broken language path in build output: {bad.relative_to(OUT)}")

    if errors:
        print("Built Help checks failed:\n- " + "\n- ".join(errors))
        return 1
    print("Built Help checks OK: Pagefind, Biotron recovery, DAW clock, local font assets and internal links")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
