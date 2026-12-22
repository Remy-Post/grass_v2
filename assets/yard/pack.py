"""Packs the photoreal frames and Blender depth maps into the files the web tour loads.

Run: python3 assets/yard/pack.py PHOTO_DIR RENDER_DIR [SHOT,SHOT]
PHOTO_DIR holds {shot}-{before|after}.png, RENDER_DIR is the output of blockout.py.
Needs Pillow 11.3 or newer (AVIF) and numpy.
"""
import gzip
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

PHOTOS, RENDERS = Path(sys.argv[1]), Path(sys.argv[2])
WEB = Path(__file__).resolve().parents[2] / "apps/web"
OUT = WEB / "public/tour"
STOPS = ["arrive", "mow", "edge", "leaves", "garden", "home"]
# Width, format, quality. The widths must match TIERS in scene.ts, except 720, which only the page itself uses.
SIZES = {
    "wide": [(2560, "avif", 54), (1600, "avif", 55), (1600, "webp", 70), (480, "avif", 45), (480, "webp", 50)],
    "tall": [(1080, "avif", 55), (720, "avif", 52), (1080, "webp", 68), (270, "avif", 45), (270, "webp", 50)],
}
GRID = (256, 144)  # vertices along the long and short side; must match GRID in scene.ts


def encode(job):
    src, name, width, fmt, quality = job
    im = Image.open(src).convert("RGB")
    im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
    path = OUT / f"{name}-{width}.{fmt}"
    im.save(path, quality=quality, **({"speed": 3} if fmt == "avif" else {"method": 6}))
    return path.name, path.stat().st_size


def depth_grid(path, tall):
    cols, rows = GRID[::-1] if tall else GRID
    px = np.asarray(Image.open(path)).astype(np.uint16)
    y = np.round(np.linspace(0, px.shape[0] - 1, rows)).astype(int)
    x = np.round(np.linspace(0, px.shape[1] - 1, cols)).astype(int)
    return px[np.ix_(y, x)]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = []
    for src in sorted(PHOTOS.glob("*-before.png")) + sorted(PHOTOS.glob("*-after.png")):
        shot, state = src.stem.rsplit("-", 1)
        tall = shot.endswith("-tall")
        jobs += [(src, f"{shot}-{state}", *size) for size in SIZES["tall" if tall else "wide"]]
    if len(sys.argv) > 3:
        jobs = [job for job in jobs if any(job[1].startswith(shot) for shot in sys.argv[3].split(","))]
    with ProcessPoolExecutor(6) as pool:
        for name, size in pool.map(encode, jobs):
            print(f"{size // 1024:5d} KB  {name}")

    cameras = json.loads((RENDERS / "cameras.json").read_text())
    for suffix, tall in (("", False), ("-tall", True)):
        # Row-to-row differences compress far better than the raw values.
        grids = [depth_grid(RENDERS / f"{stop}{suffix}-depth.png", tall) for stop in STOPS]
        delta = np.concatenate([np.diff(g, axis=0, prepend=np.uint16(0)) for g in grids])
        data = gzip.compress(delta.astype("<u2").tobytes(), 9, mtime=0)
        (OUT / f"depth{suffix or '-wide'}.dat").write_bytes(data)
        print(f"{len(data) // 1024:5d} KB  depth{suffix or '-wide'}.dat")
    out = {
        "wide": [{"stop": s, **cameras[s]} for s in STOPS],
        "tall": [{"stop": s, **cameras[f"{s}-tall"]} for s in STOPS],
    }
    (WEB / "src/components/tour/cameras.json").write_text(json.dumps(out, indent=1) + "\n")


if __name__ == "__main__":
    main()
