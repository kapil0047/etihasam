"""Generates the layered Kumbhalgarh illustration used by the home story.

    python scripts/dev/paint-kumbhalgarh.py

Writes public/media/art/kumbhalgarh/{sky,far,wall,arches}.svg (separate depth
layers for parallax, 1600x1000) and composite.svg. This is art direction, not a
photograph: replace with real Kumbhalgarh photography when it is supplied.
"""
import math
import os
import random

W, H = 1600, 1000
OUT = os.path.join("public", "media", "art", "kumbhalgarh")
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(7)

NAVY = "#08141F"
NAVY2 = "#102638"
DEEP = "#050D14"
GOLD = "#D4B477"
ANTIQUE = "#B48B45"
IVORY = "#F7F4ED"
BURG = "#582B35"


def ridge(y0, amp, rough, seed, step=12):
    r = random.Random(seed)
    waves = [(r.uniform(150, 420), r.uniform(0, 6.28), r.uniform(0.3, 1.0)) for _ in range(4)]
    pts = []
    for x in range(-40, W + 60, step):
        y = y0 + sum(amp * a * math.sin(x / L + ph) for L, ph, a in waves) / 2.2
        pts.append((x, y))
    return pts


def poly_below(pts, fill, extra=""):
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + f" L{W + 60},{H} L-40,{H} Z"
    return f'<path d="{d}" fill="{fill}" {extra}/>'


def svg(body, defs=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
        f"<defs>{defs}</defs>{body}</svg>"
    )


# --- Sky: midnight to a low champagne sun, a hint of burgundy at the horizon.
sky_defs = f"""
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="{DEEP}"/><stop offset=".45" stop-color="{NAVY2}"/>
  <stop offset=".72" stop-color="#3a3340"/><stop offset=".86" stop-color="#8a6a4a"/>
  <stop offset="1" stop-color="{GOLD}"/>
</linearGradient>
<radialGradient id="sun" cx=".68" cy=".72" r=".45">
  <stop offset="0" stop-color="{IVORY}" stop-opacity=".95"/><stop offset=".08" stop-color="{GOLD}" stop-opacity=".8"/>
  <stop offset=".35" stop-color="{ANTIQUE}" stop-opacity=".25"/><stop offset="1" stop-color="{ANTIQUE}" stop-opacity="0"/>
</radialGradient>"""
stars = "".join(
    f'<circle cx="{rnd.uniform(0, W):.0f}" cy="{rnd.uniform(0, H * 0.4):.0f}" r="{rnd.uniform(0.6, 1.6):.1f}" fill="{IVORY}" opacity="{rnd.uniform(0.15, 0.6):.2f}"/>'
    for _ in range(90)
)
sky = svg(f'<rect width="{W}" height="{H}" fill="url(#sky)"/><rect width="{W}" height="{H}" fill="url(#sun)"/>{stars}', sky_defs)

# --- Far hills: three hazy Aravalli ridges.
far_body = ""
for i, (y0, amp, col, op) in enumerate([(600, 50, "#2b3a4a", 0.5), (650, 60, "#1d2d3d", 0.8), (700, 50, NAVY2, 1)]):
    far_body += poly_below(ridge(y0, amp, 0.6, 11 + i * 3), col, f'opacity="{op}"')
far = svg(far_body)

# --- The wall: a crenellated rampart snaking up the hillside towards the
# summit palace, larger in the foreground for depth, lit along its top edge.
def wall_path(t):
    x = -60 + t * 1220
    y = 930 - t * 330 + 46 * math.sin(t * 9.5) * (1 - t * 0.6)
    s_ = 1.7 - t * 1.25  # perspective scale
    return x, y, s_

N = 240
pts = [wall_path(i / N) for i in range(N + 1)]
hill = poly_below(ridge(760, 60, 0, 21), "#0b1a28")
hill += poly_below([(x, y + 30 * sc) for x, y, sc in pts] + [(W + 60, 640)], "#0c1b29")
top = [(x, y - 34 * sc) for x, y, sc in pts]
bot = [(x, y + 6 * sc) for x, y, sc in reversed(pts)]
band = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in top + bot) + " Z"
merlons = ""
for i in range(0, N, 3):
    x, y, sc = pts[i]
    merlons += f'<rect x="{x:.1f}" y="{y - 34 * sc - 10 * sc:.1f}" width="{6 * sc:.1f}" height="{10 * sc:.1f}" fill="#22303c"/>'
edge = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in top)
bastions = ""
for t in (0.08, 0.27, 0.46, 0.63, 0.78):
    x, y, sc = wall_path(t)
    w, h = 34 * sc, 64 * sc
    bastions += (
        f'<path d="M{x - w},{y + 8 * sc} L{x - w},{y - h} Q{x},{y - h - 16 * sc} {x + w},{y - h} L{x + w},{y + 8 * sc} Z" fill="#1d2a36"/>'
        f'<path d="M{x - w},{y - h} Q{x},{y - h - 16 * sc} {x + w},{y - h}" stroke="{GOLD}" stroke-opacity=".6" stroke-width="{1.6 * sc:.1f}" fill="none"/>'
        f'<path d="M{x - w * 0.55},{y - h * 0.15} L{x - w * 0.55},{y + 8 * sc}" stroke="{GOLD}" stroke-opacity=".18" stroke-width="{2 * sc:.1f}"/>'
        + "".join(f'<rect x="{x - w + k * (2 * w / 5) + 2 * sc:.1f}" y="{y - h - 12 * sc:.1f}" width="{5 * sc:.1f}" height="{10 * sc:.1f}" fill="#1d2a36"/>' for k in range(5))
    )
# Palace on the summit (Badal Mahal crowns the fort).
px, py = 1080, 470
palace = f'<path d="M{px - 60},{py + 200} L{px - 20},{py + 120} H{px + 280} L{px + 330},{py + 200} Z" fill="#0f1e2b"/>'
palace += f'<rect x="{px}" y="{py}" width="260" height="130" fill="#1a2733"/>'
palace += f'<rect x="{px + 50}" y="{py - 64}" width="150" height="66" fill="#1d2a36"/>'
for k in range(7):
    palace += f'<path d="M{px + 14 + k * 35},{py + 112} v-34 q9,-15 18,0 v34 z" fill="{GOLD}" opacity=".5"/>'
for k in range(4):
    palace += f'<path d="M{px + 66 + k * 32},{py - 10} v-24 q7,-12 14,0 v24 z" fill="{GOLD}" opacity=".72"/>'
for cx in (px + 22, px + 128, px + 238):
    palace += f'<path d="M{cx - 18},{py - 2} q18,-38 36,0 z" fill="#24323e"/><rect x="{cx - 1}" y="{py - 50}" width="2" height="12" fill="{GOLD}"/>'
palace += f'<path d="M{px},{py} H{px + 260}" stroke="{GOLD}" stroke-opacity=".6" stroke-width="2"/>'
wall = svg(
    hill + palace
    + f'<path d="{band}" fill="#1b2834"/>{merlons}{bastions}'
    + f'<path d="{edge}" stroke="{GOLD}" stroke-opacity=".75" stroke-width="2.2" fill="none"/>'
)

# --- Foreground: a carved arcade framing the view, as if standing inside the palace.
arch_defs = f"""
<linearGradient id="stone" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="{DEEP}"/><stop offset=".5" stop-color="#0c1824"/><stop offset="1" stop-color="{DEEP}"/>
</linearGradient>"""
cut = f'M0,0 H{W} V{H} H0 Z '
for cx, w, top in ((800, 620, 210),):
    cut += f"M{cx - w / 2},{H} V{top + w * 0.42} C{cx - w / 2},{top + 40} {cx - w * 0.18},{top - 30} {cx},{top - 60} C{cx + w * 0.18},{top - 30} {cx + w / 2},{top + 40} {cx + w / 2},{top + w * 0.42} V{H} Z "
arch_outline = f'M{800 - 310},{H} V{210 + 620 * 0.42} C{800 - 310},{250} {800 - 112},{180} 800,150 C{800 + 112},{180} {800 + 310},{250} {800 + 310},{210 + 620 * 0.42} V{H}'
pillars = "".join(
    f'<rect x="{x}" y="{H - 40}" width="{w}" height="40" fill="#0a1520"/>' for x, w in ((440, 60), (1100, 60))
)
arches = svg(
    f'<path d="{cut}" fill="url(#stone)" fill-rule="evenodd"/>'
    f'<path d="{arch_outline}" stroke="{GOLD}" stroke-opacity=".75" stroke-width="3" fill="none"/>'
    f'<path d="{arch_outline}" stroke="{GOLD}" stroke-opacity=".18" stroke-width="18" fill="none"/>{pillars}',
    arch_defs,
)

# A centred variant for the home-page story: the summit palace sits in the
# middle of the frame (inside the arch), with the hills continued on the right.
wall_centred = svg(
    poly_below(ridge(640, 34, 0, 31), "#13263a")
    + f'<g transform="translate(-390 -30)">'
    + f'<path d="M{W - 20},632 C{W + 200},640 {W + 330},700 {W + 460},720 V{H + 60} H{W - 20} Z" fill="#0c1b29"/>'
    + hill + palace
    + f'<path d="{band}" fill="#1b2834"/>{merlons}{bastions}'
    + f'<path d="{edge}" stroke="{GOLD}" stroke-opacity=".75" stroke-width="2.2" fill="none"/>'
    + "</g>"
    + f'<rect x="0" y="{H - 2}" width="{W}" height="2" fill="#0b1a28"/>'
)

for name, content in (("sky", sky), ("far", far), ("wall", wall), ("wall-centred", wall_centred), ("arches", arches)):
    with open(os.path.join(OUT, f"{name}.svg"), "w", encoding="utf8") as f:
        f.write(content)


def inner(s):
    return s[s.index(">", s.index("<svg")) + 1 : s.rindex("</svg>")]


composite = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">'
    + "".join(f"<g>{inner(s)}</g>" for s in (sky, far, wall))
    + "</svg>"
)
with open(os.path.join(OUT, "composite.svg"), "w", encoding="utf8") as f:
    f.write(composite)
print("wrote", OUT)
