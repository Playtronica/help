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

    # Static files from public/ exist once, at the root. A language prefix on
    # them (/es/illustrations/…, /de/education/….pdf) is a 404 on the live site.
    # Check every built page: any root-relative href/src that looks like a file
    # must exist in the build output.
    asset_ref = re.compile(r'(?:href|src)="(/[^"?#]*\.[A-Za-z0-9]{2,5})(?:[?#][^"]*)?"')
    missing_assets: dict[str, str] = {}
    for page in OUT.rglob("*.html"):
        html = page.read_text(encoding="utf-8", errors="replace")
        for ref in set(asset_ref.findall(html)):
            if ref.startswith("//") or ref.startswith("/cdn-cgi/"):
                continue
            if not (OUT / unquote(ref).lstrip("/")).is_file():
                missing_assets.setdefault(ref, str(page.relative_to(OUT)))
    for ref, first_page in sorted(missing_assets.items()):
        errors.append(f"built page links to a missing file: {ref} (first seen in {first_page})")

    # The language banner must never cut "/de" out of "/devices".
    for bad in OUT.rglob("vices"):
        errors.append(f"broken language path in build output: {bad.relative_to(OUT)}")

    if errors:
        print("Built Help checks failed:\n- " + "\n- ".join(errors))
        return 1
    print("Built Help checks OK: Pagefind, Biotron recovery, DAW clock, local font assets and file links")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
