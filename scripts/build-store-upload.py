#!/usr/bin/env python3
"""
Lays the store listings out the way fastlane uploads them: one folder per store and language, one
file per field, the images in upload order.

    python3 scripts/build-store-upload.py            # writes dist/store-upload/ (gitignored)

Text comes from docs/STORE_DESCRIPTIONS.md, the seasonal keywords from the "Ramadan 2027" table in
docs/STORE_LISTINGS.md, images from docs/store-screens/. It uploads nothing. It stops if a field is
over its store's limit. `appstore/` is for `fastlane deliver`, `play/` for `fastlane supply`.
"""

import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "store-upload"
VERSION = re.search(r'"version": "([^"]+)"', (ROOT / "app.json").read_text()).group(1)

# language: (heading in the doc, App Store locale, Play locale)
LANGS = {
    "en": ("English", "en-US", "en-US"),
    "tr": ("Türkçe", "tr", "tr-TR"),
    "ar": ("العربية", "ar-SA", "ar"),
    "ur": ("اردو", "ur-PK", "ur"),
}
LIMITS = {
    "name": 30, "subtitle": 30, "keywords": 100, "promotional_text": 170, "description": 4000,
    "release_notes": 4000, "title": 30, "short_description": 80, "full_description": 4000,
}
PLAY_SKIPS = {"history", "qada"}  # Play takes eight phone images


def blocks(text: str) -> list[str]:
    return [b.strip() for b in re.findall(r"^```\n(.*?)^```", text, re.S | re.M)]


def write(folder: Path, field: str, value: str) -> None:
    if not value or len(value) > LIMITS[field]:
        sys.exit(f"{folder.name}/{field}: {len(value)} characters, the limit is {LIMITS[field]}")
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{field}.txt").write_text(value + "\n")
    print(f"  {folder.relative_to(OUT)}/{field}.txt  {len(value)}/{LIMITS[field]}")


def copy(src: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dest)


doc = (ROOT / "docs" / "STORE_DESCRIPTIONS.md").read_text()
listings = (ROOT / "docs" / "STORE_LISTINGS.md").read_text()
chapters = dict(re.findall(r"^## (\S+)\n(.*?)(?=^## |\Z)", doc, re.S | re.M))

# One section holds the notes of all four languages, in this order.
notes_section = re.search(
    rf"^### App Store — What's New \({re.escape(VERSION)}\)\n(.*?)(?=^### )", doc, re.S | re.M
)
if not notes_section:
    sys.exit(f"docs/STORE_DESCRIPTIONS.md has no App Store What's New for {VERSION}")
notes = dict(zip(("en", "ar", "tr", "ur"), blocks(notes_section.group(1)), strict=True))

shutil.rmtree(OUT, ignore_errors=True)
for lang, (heading, apple, play) in LANGS.items():
    sections = re.findall(r"^### (App Store|Google Play) — [^\n]*\n(.*?)(?=^### |\Z)", chapters[heading], re.S | re.M)
    # In every language the first two sections of a store are its short fields and its description.
    app = [blocks(body) for store, body in sections if store == "App Store"]
    goo = [blocks(body) for store, body in sections if store == "Google Play"]
    (name, subtitle, promo), (description,) = app[0], app[1]
    (title, short), (full,) = goo[0], goo[1]
    keywords = re.search(rf"^\| Keywords, {lang} \| `([^`]+)`", listings, re.M).group(1)

    a = OUT / "appstore" / "metadata" / apple
    for field, value in {
        "name": name, "subtitle": subtitle, "keywords": keywords, "promotional_text": promo,
        "description": description, "release_notes": notes[lang],
    }.items():
        write(a, field, value)
    p = OUT / "play" / play
    for field, value in {"title": title, "short_description": short, "full_description": full}.items():
        write(p, field, value)

    screens = ROOT / "docs" / "store-screens" / lang
    phone = [f for f in sorted(screens.glob("*.png")) if not f.stem.endswith("-play")]
    tablet = sorted((screens / "ipad").glob("*.png"))
    for f in phone:
        copy(f, OUT / "appstore" / "screenshots" / apple / f"iphone-{f.name}")
    for f in tablet:
        copy(f, OUT / "appstore" / "screenshots" / apple / f"ipad-{f.name}")
        for slot in ("sevenInchScreenshots", "tenInchScreenshots"):
            copy(f, p / "images" / slot / f.name)
    chosen = [f for f in phone if f.stem.split("-", 1)[1] not in PLAY_SKIPS]
    if len(phone) > 10 or len(chosen) > 8:
        sys.exit(f"{lang}: {len(phone)} App Store and {len(chosen)} Play images, the limits are 10 and 8")
    for f in chosen:
        wear = screens / f"{f.stem}-play.png"  # Play shows the Wear OS watch, not the Apple Watch
        copy(wear if wear.exists() else f, p / "images" / "phoneScreenshots" / f.name)

print(f"{VERSION}: {OUT.relative_to(ROOT)}")
