"""Re-grades the development placeholders to the Royal Midnight palette.
    python scripts/dev/grade-placeholders.py
Maps luminance onto deep navy -> imperial navy -> antique gold -> ivory, keeping
each placeholder's burned-in label legible. Safe to run more than once only on
freshly painted placeholders (see paint-placeholders.py)."""
import os
from PIL import Image, ImageOps

STOPS = [(0, (5, 13, 20)), (90, (16, 38, 56)), (170, (110, 96, 80)), (215, (180, 139, 69)), (255, (247, 244, 237))]


def lut(ch):
    out = []
    for v in range(256):
        for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
            if a <= v <= b:
                t = (v - a) / (b - a)
                out.append(int(ca[ch] + (cb[ch] - ca[ch]) * t))
                break
    return out


LUT = lut(0) + lut(1) + lut(2)
root = os.path.join("public", "images", "placeholders")
for d in (root, os.path.join(root, "sm"), os.path.join(root, "md")):
    for f in os.listdir(d):
        if not f.endswith(".jpg"):
            continue
        p = os.path.join(d, f)
        im = Image.open(p).convert("RGB")
        g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
        graded = Image.merge("RGB", (g, g, g)).point(LUT)
        Image.blend(graded, im, 0.12).save(p, quality=84, optimize=True)
print("graded")
