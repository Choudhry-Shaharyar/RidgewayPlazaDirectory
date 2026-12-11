#!/usr/bin/env python3
"""Convert restaurant card images to resized WebP variants.

For every image referenced in public/data/restaurants.json this writes:
  public/images/<name>.webp       max 800px wide, quality 75
  public/images/<name>-400.webp   max 400px wide, quality 75

then points restaurants.json at the .webp version and deletes the
replaced original. Unreferenced files in public/images are left alone.

Run from ridgeway-plaza-app/:  python3 scripts/optimize-images.py
Requires Pillow (pip install Pillow). Safe to re-run: images already
ending in .webp are still resized if oversized, and their -400 variant
is (re)generated.
"""

import json
import os
import sys

from PIL import Image, ImageOps

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(APP_DIR, "public")
DATA_PATH = os.path.join(PUBLIC_DIR, "data", "restaurants.json")
VARIANTS = [(800, ""), (400, "-400")]
QUALITY = 75


def convert(src_path, stem_path):
    """Write the 800px and 400px WebP variants for one source image."""
    with Image.open(src_path) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA" if "transparency" in img.info else "RGB")
        for max_width, suffix in VARIANTS:
            out = img
            if img.width > max_width:
                height = round(img.height * max_width / img.width)
                out = img.resize((max_width, height), Image.LANCZOS)
            out.save(f"{stem_path}{suffix}.webp", "WEBP", quality=QUALITY, method=6)


def main():
    with open(DATA_PATH) as f:
        restaurants = json.load(f)

    before = after = 0
    converted = 0
    for entry in restaurants:
        rel = entry.get("image", "")
        if not rel:
            continue
        src_path = os.path.join(PUBLIC_DIR, rel)
        if not os.path.exists(src_path):
            print(f"WARNING: missing file, skipped: {rel}", file=sys.stderr)
            continue

        stem_rel = os.path.splitext(rel)[0]
        stem_path = os.path.join(PUBLIC_DIR, stem_rel)
        before += os.path.getsize(src_path)
        convert(src_path, stem_path)
        after += os.path.getsize(f"{stem_path}.webp")
        after += os.path.getsize(f"{stem_path}-400.webp")
        converted += 1

        entry["image"] = f"{stem_rel}.webp"
        if os.path.abspath(src_path) != os.path.abspath(f"{stem_path}.webp"):
            os.remove(src_path)

    with open(DATA_PATH, "w") as f:
        json.dump(restaurants, f, indent=2)
        f.write("\n")

    print(f"Converted {converted} images")
    print(f"Referenced image weight: {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB "
          f"(800px + 400px variants combined)")


if __name__ == "__main__":
    main()
