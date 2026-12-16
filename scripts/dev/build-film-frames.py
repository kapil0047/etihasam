"""Build the scroll-film image sequences from the hero video.

Usage:  python -I scripts/dev/build-film-frames.py <frames_dir> <out_dir>

<frames_dir> holds every source frame as 001.jpg … 360.jpg (1920×1080, 24 fps):
    ffmpeg -i film.mp4 -q:v 2 <frames_dir>/%03d.jpg

Writes:
  <out_dir>/d/000.webp …  desktop, 16:9, letterbox kept (it opens at the lens)
  <out_dir>/m/000.webp …  phone, every second frame, 9:16, panned per scene to follow the subject;
                           while the cinema bars are present it crops inside
                           them, and opens with them, so there is no zoom jump
  <out_dir>/poster-d.jpg, poster-m.jpg, and key stills for the static fallback
"""
import json
import os
import sys

import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
N = 360
D_SIZE = (1440, 810)
M_SIZE = (720, 1280)
D_Q, M_Q = 60, 56
M_STEP = 2  # phones get every second frame (12 fps)

# Horizontal centre of the phone crop (fraction of the 1920 width) at key frames,
# chosen by looking at the footage: boy → fort → lens → Mewar camp →
# silhouette → Maharana Pratap's face.
CX = [(0, 0.735), (48, 0.73), (84, 0.66), (112, 0.62), (135, 0.55), (150, 0.55),
      (175, 0.60), (205, 0.58), (228, 0.60), (238, 0.48), (248, 0.38), (262, 0.40),
      (285, 0.45), (305, 0.465), (359, 0.47)]


def smooth(a, b, t):
    t = t * t * (3 - 2 * t)
    return a + (b - a) * t


def cx_at(f):
    for (f0, v0), (f1, v1) in zip(CX, CX[1:]):
        if f0 <= f <= f1:
            return smooth(v0, v1, (f - f0) / (f1 - f0))
    return CX[-1][1]


def bar_height(img):
    a = np.asarray(img.convert("L"), dtype=np.float32)
    rows = a.mean(axis=1)
    top = next((y for y in range(540) if rows[y] > 12), 0)
    return min(top, 112)


os.makedirs(os.path.join(OUT, "d"), exist_ok=True)
os.makedirs(os.path.join(OUT, "m"), exist_ok=True)
meta = {"frames": N, "mobileFrames": N // M_STEP, "fps": 24, "desktop": list(D_SIZE), "mobile": list(M_SIZE)}

for f in range(N):
    im = Image.open(os.path.join(SRC, f"{f + 1:03d}.jpg")).convert("RGB")
    im.resize(D_SIZE, Image.LANCZOS).save(os.path.join(OUT, "d", f"{f:03d}.webp"), "WEBP", quality=D_Q, method=6)

    bar = bar_height(im)
    h = 1080 - 2 * bar
    w = h * 9 / 16
    cx = cx_at(f) * 1920
    left = min(max(cx - w / 2, 0), 1920 - w)
    crop = im.crop((round(left), bar, round(left + w), bar + h))
    if f % M_STEP == 0:
        crop.resize(M_SIZE, Image.LANCZOS).save(os.path.join(OUT, "m", f"{f // M_STEP:03d}.webp"), "WEBP", quality=M_Q, method=6)

    if f == 0:
        im.resize(D_SIZE, Image.LANCZOS).save(os.path.join(OUT, "poster-d.jpg"), quality=78, optimize=True, progressive=True)
        crop.resize(M_SIZE, Image.LANCZOS).save(os.path.join(OUT, "poster-m.jpg"), quality=76, optimize=True, progressive=True)
    # Stills for the static (reduced-motion / low-power) version, one per chapter.
    for name, at in (("still-present", 30), ("still-discovery", 92), ("still-mewar", 170), ("still-legend", 226), ("still-reveal", 300)):
        if f == at:
            im.resize(D_SIZE, Image.LANCZOS).save(os.path.join(OUT, f"{name}-d.jpg"), quality=78, optimize=True, progressive=True)
            crop.resize(M_SIZE, Image.LANCZOS).save(os.path.join(OUT, f"{name}-m.jpg"), quality=76, optimize=True, progressive=True)

with open(os.path.join(OUT, "meta.json"), "w") as fh:
    json.dump(meta, fh)
print("done")
