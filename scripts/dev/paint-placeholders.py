import sys, math, random, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

OUT = sys.argv[1]
W, H = 1600, 1000
os.makedirs(OUT, exist_ok=True)

def grad(c1, c2, w=W, h=H, vertical=True):
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    n = h if vertical else w
    for i in range(n):
        t = i / (n - 1)
        c = tuple(int(c1[k] + (c2[k] - c1[k]) * t) for k in range(3))
        if vertical: d.line([(0, i), (w, i)], fill=c)
        else: d.line([(i, 0), (i, h)], fill=c)
    return im

def glow(im, xy, r, color, strength=0.9):
    g = Image.new("RGB", im.size, (0, 0, 0))
    d = ImageDraw.Draw(g)
    x, y = xy
    d.ellipse([x - r, y - r, x + r, y + r], fill=color)
    g = g.filter(ImageFilter.GaussianBlur(r * 0.6))
    return ImageChops.add(im, Image.eval(g, lambda v: int(v * strength)))

def grain(im, amt=14, seed=1):
    random.seed(seed)
    n = Image.effect_noise(im.size, amt).convert("RGB")
    return Image.blend(im, ImageChops.overlay(im, n), 0.35)

def vignette(im, k=0.75):
    w, h = im.size
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    d.ellipse([-w * 0.25, -h * 0.3, w * 1.25, h * 1.3], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(220))
    dark = Image.eval(im, lambda v: int(v * (1 - k)))
    return Image.composite(im, dark, m)

def crenellations(d, y, x0, x1, color, merlon=26, gap=18, hgt=22):
    x = x0
    while x < x1:
        d.rectangle([x, y - hgt, x + merlon, y], fill=color)
        x += merlon + gap

def arch(d, cx, base, w, h, color):
    d.rectangle([cx - w / 2, base - h + w / 2, cx + w / 2, base], fill=color)
    d.pieslice([cx - w / 2, base - h, cx + w / 2, base - h + w], 180, 360, fill=color)

def label(im, ident, need):
    d = ImageDraw.Draw(im, "RGBA")
    try:
        f = ImageFont.truetype("arial.ttf", 22); f2 = ImageFont.truetype("arial.ttf", 17)
    except Exception:
        f = f2 = ImageFont.load_default()
    txt = f"DEVELOPMENT PLACEHOLDER · {ident}"
    d.rectangle([24, H - 86, 24 + max(d.textlength(txt, font=f), d.textlength(need, font=f2)) + 28, H - 22], fill=(10, 8, 6, 170))
    d.text((38, H - 78), txt, font=f, fill=(230, 200, 140, 255))
    d.text((38, H - 48), need, font=f2, fill=(225, 218, 205, 230))
    return im

def finish(im, ident, need, seed=1):
    im = grain(vignette(im), seed=seed)
    label(im, ident, need)
    im.save(os.path.join(OUT, f"{ident}.jpg"), quality=84, optimize=True, progressive=True)

SAND = (168, 120, 72); STONE = (92, 70, 52); DARK = (26, 20, 16)

# 1 Fort walls snaking over hills at dusk
def fort_walls():
    im = grad((58, 40, 52), (214, 140, 70))
    im = glow(im, (1150, 640), 260, (255, 170, 80))
    d = ImageDraw.Draw(im)
    for layer, (col, base, amp) in enumerate([((70, 52, 50), 640, 90), ((52, 38, 34), 720, 70), ((34, 25, 22), 820, 60)]):
        pts = [(0, H)]
        for x in range(0, W + 40, 40):
            pts.append((x, base - amp * math.sin(x / 260 + layer) - 30 * math.sin(x / 90)))
        pts.append((W, H)); d.polygon(pts, fill=col)
    # wall line on ridge
    wall = []
    for x in range(-20, W + 40, 20):
        wall.append((x, 700 - 80 * math.sin(x / 260 + 1) - 30 * math.sin(x / 90) - 10))
    for i in range(len(wall) - 1):
        (x0, y0), (x1, y1) = wall[i], wall[i + 1]
        d.polygon([(x0, y0), (x1, y1), (x1, y1 + 46), (x0, y0 + 46)], fill=(120, 86, 60))
        if i % 2 == 0: d.rectangle([x0, y0 - 14, x0 + 12, y0], fill=(120, 86, 60))
    for bx in (220, 610, 980, 1380):
        by = 700 - 80 * math.sin(bx / 260 + 1) - 30 * math.sin(bx / 90) - 10
        d.rectangle([bx - 34, by - 70, bx + 34, by + 46], fill=(132, 94, 64))
        crenellations(d, by - 70, bx - 34, bx + 34, (132, 94, 64), 12, 10, 14)
    finish(im, "fort-ramparts", "Needs: Kumbhalgarh Fort walls, wide landscape 16:10, dusk", 2)

def fort_gate():
    im = grad((40, 28, 26), (120, 84, 56))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, H], fill=(96, 70, 50))
    for y in range(0, H, 46):
        off = 0 if (y // 46) % 2 else 60
        for x in range(-60 + off, W, 120):
            d.rectangle([x + 2, y + 2, x + 118, y + 44], fill=(104 + random.randint(-8, 8), 76 + random.randint(-6, 6), 54))
    arch(d, W / 2, H, 520, 820, (18, 13, 10))
    im = glow(im, (W // 2, 560), 300, (230, 150, 70), 0.55)
    d = ImageDraw.Draw(im)
    arch(d, W / 2, H, 440, 720, (30, 20, 14))
    for x in range(W // 2 - 200, W // 2 + 200, 50):
        for y in range(420, H, 60):
            d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(150, 110, 60))
    crenellations(d, 60, 0, W, (70, 50, 38), 60, 40, 60)
    finish(im, "fort-gateway", "Needs: fort gateway / Hanuman Pol, portrait or 16:10", 3)

def passage():
    im = Image.new("RGB", (W, H), (14, 10, 8))
    d = ImageDraw.Draw(im)
    for i in range(9):
        s = 1 - i * 0.1
        w, h = 1200 * s, 900 * s
        c = int(150 * (0.35 + i * 0.08))
        col = (min(255, c + 40), min(255, int(c * 0.78) + 20), int(c * 0.5))
        arch(d, W / 2, H / 2 + h / 2, w, h, col)
        arch(d, W / 2, H / 2 + h / 2, w * 0.86, h * 0.93, (int(col[0] * 0.25), int(col[1] * 0.22), int(col[2] * 0.2)))
    im = glow(im, (W // 2, 560), 160, (255, 200, 120), 1)
    finish(im, "stone-passage", "Needs: stone corridor inside the fort, 16:10", 4)

def jharokha():
    im = grad((60, 40, 30), (30, 20, 16))
    d = ImageDraw.Draw(im)
    d.rectangle([380, 120, 1220, 900], fill=(140, 100, 66))
    for k, (w, h) in enumerate([(700, 720), (600, 640)]):
        arch(d, 800, 860, w, h, (120 - k * 30, 84 - k * 25, 56 - k * 20))
    arch(d, 800, 840, 520, 600, (24, 16, 12))
    im = glow(im, (800, 600), 240, (255, 170, 80), 0.8)
    d = ImageDraw.Draw(im)
    for x in range(560, 1050, 44):
        d.line([(x, 320), (x, 840)], fill=(70, 46, 30), width=6)
    for y in range(360, 840, 44):
        d.line([(545, y), (1055, y)], fill=(70, 46, 30), width=4)
    for cx in (440, 1160):
        d.rectangle([cx - 26, 140, cx + 26, 900], fill=(160, 118, 76))
    d.polygon([(330, 120), (1270, 120), (1200, 40), (400, 40)], fill=(120, 86, 56))
    finish(im, "jharokha", "Needs: carved jharokha / window detail at Kumbhalgarh", 5)

def birth_room():
    im = Image.new("RGB", (W, H), (20, 14, 10))
    d = ImageDraw.Draw(im)
    d.polygon([(0, 760), (W, 760), (W, H), (0, H)], fill=(44, 30, 22))
    arch(d, 800, 760, 360, 560, (34, 24, 18))
    im = glow(im, (800, 640), 300, (255, 150, 60), 0.75)
    d = ImageDraw.Draw(im)
    d.ellipse([770, 690, 830, 720], fill=(140, 90, 40))
    d.polygon([(800, 610), (788, 690), (812, 690)], fill=(255, 220, 150))
    for x in (180, 1420):
        d.rectangle([x - 40, 120, x + 40, 760], fill=(58, 40, 28))
    finish(im, "birth-chamber", "Needs: room associated with Maharana Pratap's birth (with ASI permission)", 6)

def costume():
    im = grad((90, 14, 24), (40, 6, 14))
    d = ImageDraw.Draw(im)
    for y in range(-40, H + 80, 80):
        for x in range(-40 + (y // 80 % 2) * 40, W + 80, 80):
            d.ellipse([x - 18, y - 18, x + 18, y + 18], outline=(212, 160, 70), width=3)
            d.polygon([(x, y - 30), (x + 8, y), (x, y + 30), (x - 8, y)], fill=(200, 150, 64))
    for k in range(5):
        y = 200 + k * 170
        d.rectangle([0, y, W, y + 22], fill=(190, 140, 60))
        for x in range(0, W, 30): d.ellipse([x + 8, y + 5, x + 20, y + 17], fill=(120, 20, 30))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    im = glow(im, (520, 360), 380, (120, 80, 30), 0.5)
    finish(im, "costume-detail", "Needs: costume close-up (Jodhpur master tailor), 16:10", 7)

def weapons():
    im = grad((30, 26, 24), (12, 10, 9))
    im = glow(im, (800, 480), 420, (150, 100, 50), 0.6)
    d = ImageDraw.Draw(im)
    d.ellipse([560, 220, 1040, 700], fill=(70, 50, 34)); d.ellipse([600, 260, 1000, 660], fill=(96, 70, 44))
    for a in range(0, 360, 90):
        x = 800 + 110 * math.cos(math.radians(a + 45)); y = 460 + 110 * math.sin(math.radians(a + 45))
        d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(200, 160, 90))
    d.polygon([(300, 860), (1320, 140), (1340, 160), (330, 885)], fill=(200, 196, 190))
    d.polygon([(280, 840), (360, 900), (330, 930), (250, 870)], fill=(180, 130, 60))
    d.ellipse([230, 880, 290, 940], fill=(170, 120, 50))
    finish(im, "weapons", "Needs: weapons crafted by Udaipur artisans, 16:10", 8)

def music():
    im = Image.new("RGB", (W, H), (12, 10, 12))
    im = glow(im, (800, 500), 360, (120, 70, 40), 0.7)
    d = ImageDraw.Draw(im)
    for x in range(100, W - 100, 12):
        h = 40 + 260 * abs(math.sin(x / 70)) * abs(math.cos(x / 230)) + random.randint(0, 40)
        d.rectangle([x, 500 - h / 2, x + 6, 500 + h / 2], fill=(214, 168, 90))
    d.rounded_rectangle([740, 180, 860, 420], 60, fill=(50, 46, 44), outline=(160, 150, 140), width=4)
    d.line([(800, 420), (800, 620)], fill=(80, 76, 72), width=10)
    finish(im, "music-recording", "Needs: music recording / narration session, 16:10", 9)

def stage():
    im = Image.new("RGB", (W, H), (8, 6, 6))
    beam = Image.new("L", (W, H), 0); bd = ImageDraw.Draw(beam)
    bd.polygon([(760, 0), (840, 0), (1100, 880), (500, 880)], fill=150)
    beam = beam.filter(ImageFilter.GaussianBlur(40))
    im = Image.composite(Image.new("RGB", (W, H), (255, 190, 110)), im, beam)
    d = ImageDraw.Draw(im)
    d.ellipse([500, 820, 1100, 940], fill=(120, 80, 40))
    # warrior silhouette
    d.ellipse([770, 420, 830, 485], fill=(16, 12, 10))
    d.polygon([(745, 490), (855, 490), (880, 700), (720, 700)], fill=(16, 12, 10))
    d.polygon([(735, 700), (865, 700), (900, 880), (700, 880)], fill=(20, 14, 12))
    d.polygon([(760, 420), (840, 420), (800, 380)], fill=(16, 12, 10))
    d.line([(860, 520), (1010, 360)], fill=(210, 205, 200), width=7)
    finish(im, "stage-figure", "Needs: Maharana Pratap performer in the experience, 16:10", 10)

def tailor():
    im = grad((70, 52, 36), (30, 22, 16))
    im = glow(im, (1100, 300), 380, (255, 190, 110), 0.55)
    d = ImageDraw.Draw(im)
    for k in range(7):
        y = 520 + k * 50
        d.polygon([(0, y), (W, y - 140), (W, y - 100), (0, y + 40)], fill=(150 - k * 10, 40 + k * 6, 40))
    for x in (380, 560, 740):
        d.rectangle([x - 50, 220, x + 50, 360], fill=(230, 220, 200)); d.rectangle([x - 60, 200, x + 60, 222], fill=(120, 90, 60)); d.rectangle([x - 60, 358, x + 60, 380], fill=(120, 90, 60))
    d.line([(980, 200), (1220, 640)], fill=(220, 220, 220), width=4)
    finish(im, "craft-tailor", "Needs: the 80-year-old master tailor at work (with consent)", 11)

def resort():
    im = grad((26, 24, 44), (150, 90, 70))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 520, W, H], fill=(40, 30, 28))
    for i, x in enumerate(range(120, W, 240)):
        arch(d, x, 620, 150, 260, (205, 150, 92))
        arch(d, x, 620, 110, 210, (60, 36, 26))
        im2 = im
    im = glow(im, (800, 560), 300, (255, 170, 90), 0.4)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 620, W, 680], fill=(160, 116, 76))
    d.rectangle([160, 720, W - 160, 920], fill=(28, 70, 86))
    for x in range(200, W - 160, 120):
        d.ellipse([x - 6, 690, x + 6, 702], fill=(255, 210, 140))
        d.line([(x, 740), (x, 900)], fill=(220, 170, 90), width=2)
    finish(im, "resort-courtyard", "Needs: Club Mahindra Udaipur venue (with permission), 16:10", 12)

def suite():
    im = grad((60, 44, 34), (24, 18, 14))
    d = ImageDraw.Draw(im)
    arch(d, 800, 720, 900, 640, (110, 82, 58))
    arch(d, 800, 720, 760, 560, (36, 28, 24))
    im = glow(im, (800, 420), 260, (255, 180, 100), 0.5)
    d = ImageDraw.Draw(im)
    d.rectangle([380, 640, 1220, 820], fill=(200, 184, 160))
    d.rectangle([380, 600, 1220, 650], fill=(140, 30, 40))
    d.rectangle([300, 520, 380, 860], fill=(90, 60, 40)); d.rectangle([1220, 520, 1300, 860], fill=(90, 60, 40))
    for x in (200, 1400):
        d.ellipse([x - 30, 420, x + 30, 480], fill=(255, 200, 120))
    finish(im, "heritage-suite", "Needs: partner hotel suite photograph, 16:10", 13)

def dining():
    im = Image.new("RGB", (W, H), (16, 12, 14))
    d = ImageDraw.Draw(im)
    for x in range(140, W, 220):
        for y in (160, 300):
            im = glow(im, (x + (y // 10 % 3) * 30, y), 60, (255, 170, 80), 0.9)
    d = ImageDraw.Draw(im)
    d.rectangle([200, 620, 1400, 660], fill=(200, 160, 110))
    for x in range(260, 1400, 160):
        d.ellipse([x, 600, x + 60, 625], fill=(230, 220, 200))
        d.rectangle([x + 26, 560, x + 34, 605], fill=(255, 200, 120))
    d.rectangle([0, 760, W, H], fill=(36, 26, 22))
    finish(im, "lantern-dining", "Needs: hospitality dining / evening setting, 16:10", 14)

def wildlife():
    im = grad((240, 170, 100), (90, 70, 60))
    im = glow(im, (1150, 380), 140, (255, 230, 170), 1)
    d = ImageDraw.Draw(im)
    for layer, (col, base) in enumerate([((120, 100, 80), 520), ((80, 76, 56), 600), ((44, 48, 34), 700)]):
        pts = [(0, H)]
        for x in range(0, W + 30, 30):
            pts.append((x, base - 40 * math.sin(x / (200 + layer * 50)) - random.randint(0, 8 + layer * 8)))
        pts.append((W, H)); d.polygon(pts, fill=col)
    for x in range(40, W, 90):
        h = random.randint(80, 220)
        d.line([(x, 760), (x, 760 - h)], fill=(30, 30, 20), width=8)
        d.ellipse([x - 70, 760 - h - 50, x + 70, 760 - h + 30], fill=(36, 42, 26))
    d.rectangle([0, 820, W, H], fill=(70, 80, 80))
    for x in range(0, W, 7):
        d.line([(x, 820), (x + 3, 822)], fill=(200, 160, 110))
    finish(im, "wildlife-dawn", "Needs: wildlife destination landscape, wide 16:10", 15)

def jungle():
    im = grad((40, 50, 30), (16, 20, 12))
    im = glow(im, (900, 300), 300, (240, 200, 120), 0.7)
    d = ImageDraw.Draw(im)
    d.polygon([(640, H), (960, H), (840, 420), (780, 420)], fill=(150, 120, 80))
    for x in range(0, W, 60):
        if 560 < x < 1040: continue
        d.line([(x, H), (x + random.randint(-30, 30), 0)], fill=(20 + random.randint(0, 20), 28, 16), width=random.randint(10, 26))
    for _ in range(140):
        x, y = random.randint(0, W), random.randint(0, 700)
        d.ellipse([x - 40, y - 20, x + 40, y + 20], fill=(30, 50 + random.randint(0, 30), 24))
    finish(im, "jungle-track", "Needs: safari track / reserve photograph, 16:10", 16)

def lake_palace():
    im = grad((30, 30, 60), (220, 130, 90))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 600, W, H], fill=(50, 40, 60))
    pal = [(300, 520, 1300, 600)]
    d.rectangle([300, 500, 1300, 600], fill=(210, 190, 170))
    for x in range(330, 1290, 70):
        arch(d, x + 20, 590, 36, 60, (120, 90, 80))
    for cx in (420, 800, 1180):
        d.pieslice([cx - 60, 420, cx + 60, 540], 180, 360, fill=(220, 200, 180))
        d.rectangle([cx - 60, 480, cx + 60, 505], fill=(220, 200, 180))
    refl = im.crop((0, 300, W, 600)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(6))
    refl = Image.eval(refl, lambda v: int(v * 0.5))
    im.paste(refl, (0, 600)); d = ImageDraw.Draw(im)
    for y in range(610, H, 14): d.line([(0, y), (W, y)], fill=(70, 60, 80), width=1)
    finish(im, "udaipur-lake", "Needs: Udaipur lakes / city context photograph, 16:10", 17)

def chhatri():
    im = grad((20, 18, 30), (180, 110, 70))
    d = ImageDraw.Draw(im)
    for i, (cx, s) in enumerate([(300, .7), (700, 1), (1120, .85), (1440, .6)]):
        base = 820
        w = 260 * s
        d.rectangle([cx - w / 2, base - 40, cx + w / 2, base], fill=(60, 40, 32))
        for k in (-1, 1):
            d.rectangle([cx + k * w * 0.4 - 8, base - 220 * s, cx + k * w * 0.4 + 8, base - 40], fill=(60, 40, 32))
        d.rectangle([cx - w / 2 - 20, base - 240 * s, cx + w / 2 + 20, base - 215 * s], fill=(60, 40, 32))
        d.pieslice([cx - w / 2, base - 400 * s, cx + w / 2, base - 120 * s], 180, 360, fill=(60, 40, 32))
        d.line([(cx, base - 260 * s - 40 * s), (cx, base - 300 * s)], fill=(60, 40, 32), width=6)
    d.rectangle([0, 820, W, H], fill=(36, 26, 22))
    finish(im, "chhatri-dusk", "Needs: Rajasthan heritage architecture photograph, 16:10", 18)

def premiere():
    im = Image.new("RGB", (W, H), (10, 8, 8))
    for x in range(160, W, 260):
        im = glow(im, (x, 120), 90, (255, 190, 110), 0.7)
    d = ImageDraw.Draw(im)
    for row in range(4):
        y = 560 + row * 110
        for x in range(60 + row * 30, W, 120):
            d.ellipse([x, y, x + 50, y + 56], fill=(30 + row * 4, 24, 22))
            d.rectangle([x - 6, y + 50, x + 56, y + 130], fill=(26, 20, 18))
    d.rectangle([380, 140, 1220, 480], outline=(200, 150, 80), width=6)
    im = glow(im, (800, 310), 260, (160, 110, 60), 0.6)
    finish(im, "audience-generations", "Needs: guests experiencing the production (with consent)", 19)

def making():
    im = grad((26, 22, 20), (60, 46, 36))
    d = ImageDraw.Draw(im)
    d.polygon([(200, 900), (360, 300), (380, 300), (260, 900)], fill=(30, 28, 26))
    d.rectangle([340, 260, 560, 360], fill=(36, 34, 32)); d.ellipse([520, 280, 600, 340], fill=(80, 90, 100))
    im = glow(im, (1100, 500), 300, (255, 200, 130), 0.6)
    d = ImageDraw.Draw(im)
    d.rectangle([900, 300, 1400, 640], fill=(20, 18, 16)); d.rectangle([920, 320, 1380, 620], fill=(70, 100, 120))
    d.line([(0, 860), (W, 860)], fill=(90, 70, 50), width=4)
    finish(im, "making-of", "Needs: development phase / behind-the-scenes photographs", 20)

for fn in [fort_walls, fort_gate, passage, jharokha, birth_room, costume, weapons, music, stage, tailor, resort, suite, dining, wildlife, jungle, lake_palace, chhatri, premiere, making]:
    random.seed(fn.__name__)
    fn()
print("done", len(os.listdir(OUT)))
